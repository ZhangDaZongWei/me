import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const POSTS_SRC_DIR = path.join(ROOT, 'src', 'content', 'posts');
const POSTS_DIST_DIR = path.join(ROOT, 'dist', 'posts');
const COMPONENTS_DIR = path.join(ROOT, 'src', 'components');

const errors = [];
const warnings = [];

function walkFiles(dir, predicate) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, predicate));
    } else if (predicate(full)) {
      results.push(full);
    }
  }
  return results;
}

function rel(filePath) {
  return path.relative(ROOT, filePath);
}

/**
 * 1. 检查构建后 HTML 正文中是否残留未成功渲染的 Markdown 语法
 *    （典型如 CommonMark 中文全角标点紧贴 ** 导致字面量星号泄露）
 */
function checkRenderedHtml() {
  const htmlFiles = walkFiles(
    POSTS_DIST_DIR,
    (p) => p.endsWith(path.sep + 'index.html') && path.dirname(p) !== POSTS_DIST_DIR,
  );

  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    const articleMatch = html.match(/<article\b[\s\S]*?<\/article>/i);
    if (!articleMatch) continue;

    // 仅剥离代码块、行内代码、SVG 与脚本，检查读者真正看到的正文 HTML
    const prose = articleMatch[0]
      .replace(/<script\b[\s\S]*?<\/script>/gi, '')
      .replace(/<style\b[\s\S]*?<\/style>/gi, '')
      .replace(/<svg\b[\s\S]*?<\/svg>/gi, '')
      .replace(/<pre\b[\s\S]*?<\/pre>/gi, '')
      .replace(/<code\b[\s\S]*?<\/code>/gi, '');

    const textOnly = prose.replace(/<[^>]+>/g, '');

    if (/\*\*[^*\n]+\*\*/.test(textOnly)) {
      const sample = textOnly.match(/\*\*[^*\n]{1,40}\*\*/)?.[0] ?? '**...**';
      errors.push(
        `[未渲染加粗] ${rel(file)} 正文中残留字面量星号 ${sample}（中文全角标点紧贴 ** 且后接汉字时请改用 <strong>...</strong>）`,
      );
    }

    if (/~~[^~\n]+~~/.test(textOnly)) {
      const sample = textOnly.match(/~~[^~\n]{1,40}~~/)?.[0] ?? '~~...~~';
      errors.push(`[未渲染删除线] ${rel(file)} 正文中残留字面量 ${sample}`);
    }

    if (/```/.test(textOnly)) {
      errors.push(`[未闭合代码块] ${rel(file)} 正文中残留字面量 \`\`\``);
    }

    if (/\]\((https?:\/\/|\/)/.test(textOnly)) {
      errors.push(`[未渲染链接] ${rel(file)} 正文中残留原始 Markdown 链接语法 ](...)`);
    }
  }
}

/**
 * 2. 检查文章源码中的图表规范与宽表格风险
 */
function checkPostSources() {
  const sourceFiles = walkFiles(POSTS_SRC_DIR, (p) => /\.(md|mdx)$/.test(p));

  for (const file of sourceFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split(/\r?\n/);

    let inFence = false;
    let fenceLang = '';
    let fenceStartLine = 0;
    let fenceLines = [];

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const fenceMatch = line.match(/^```([a-zA-Z0-9_-]*)\s*$/);

      if (fenceMatch) {
        if (!inFence) {
          inFence = true;
          fenceLang = fenceMatch[1].toLowerCase();
          fenceStartLine = i + 1;
          fenceLines = [];
        } else {
          // 结束围栏：检查是否用纯文本代码块画流程图
          const isPlainFence = ['', 'text', 'txt', 'plaintext', 'ascii'].includes(fenceLang);
          if (isPlainFence) {
            const body = fenceLines.join('\n');
            const hasFlowSymbols =
              (/[▼▲┌┐└┘├┤│]/.test(body) && /(->|→|──)/.test(body)) ||
              (fenceLines.filter((l) => /[▼▲│]/.test(l)).length >= 2);
            if (hasFlowSymbols) {
              errors.push(
                `[流程图规范] ${rel(file)}:${fenceStartLine} 检测到纯文本/ASCII 流程图代码块，请改用 \`\`\`mermaid 或响应式 SVG 组件以适配窄栏与深浅色主题`,
              );
            }
          }
          inFence = false;
          fenceLang = '';
          fenceLines = [];
        }
        continue;
      }

      if (inFence) {
        fenceLines.push(line);
        continue;
      }

      // 窄栏表格列数提醒（>= 5 列在 640px 栏宽下极易拥挤）
      if (/^\|.*\|$/.test(line.trim()) && i + 1 < lines.length && /^\|[\s:-]+\|$/.test(lines[i + 1].trim())) {
        const colCount = line
          .trim()
          .slice(1, -1)
          .split('|').length;
        if (colCount >= 5) {
          warnings.push(
            `[表格过宽] ${rel(file)}:${i + 1} 表格包含 ${colCount} 列，在 640px 正文窄栏下容易挤压，建议精简至 3~4 列或拆分为列表`,
          );
        }
      }
    }
  }
}

/**
 * 3. 基础敏感信息与密钥泄露红线扫描（覆盖公开文章与组件）
 */
function checkSensitiveLeaks() {
  const publicFiles = [
    ...walkFiles(POSTS_SRC_DIR, (p) => /\.(md|mdx)$/.test(p)),
    ...walkFiles(COMPONENTS_DIR, (p) => /\.(astro|ts|tsx|js|mjs)$/.test(p)),
  ];

  const secretPatterns = [
    { name: '私钥块', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
    { name: 'GitHub Token', regex: /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/ },
    { name: 'API Key', regex: /\bsk-(proj-|ant-)?[A-Za-z0-9_-]{20,}\b/ },
    { name: 'AWS Access Key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
    { name: '内网 IPv4 地址', regex: /\b(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b/ },
  ];

  for (const file of publicFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      for (const { name, regex } of secretPatterns) {
        if (regex.test(lines[i])) {
          errors.push(`[敏感信息红线] ${rel(file)}:${i + 1} 疑似包含${name}，请脱敏后重试`);
        }
      }
    }
  }
}

checkRenderedHtml();
checkPostSources();
checkSensitiveLeaks();

if (warnings.length > 0) {
  console.warn('\n⚠ 文章质量检查提示：');
  for (const w of warnings) console.warn(`  - ${w}`);
}

if (errors.length > 0) {
  console.error('\n✖ 文章质量与发布门禁未通过：');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('✓ 文章格式、图表与基础敏感信息门禁检查通过');
