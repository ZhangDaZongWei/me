# Minimalist Personal Website

基于 **Astro + Tailwind CSS + Markdown/MDX** 构建的白底极简个人网站与技术博客。

## 本地开发

```bash
pnpm dev      # 启动本地开发服务器
pnpm build    # 类型检查并构建静态产物到 dist/
pnpm preview  # 本地预览构建后的静态站点
```

## 快速自定义

1. **修改个人简介、社交链接与项目列表**  
   编辑 [`src/config/site.ts`](./src/config/site.ts) 中的 `SITE` 对象（姓名、标语、简介、GitHub/X/Email 链接、项目清单及正式域名）。

2. **发布新的技术文章**  
   在 `src/content/posts/` 目录下新建 `.md` 或 `.mdx` 文件，例如 `my-post.md`：

   ```markdown
   ---
   title: '文章标题'
   description: '一句话摘要'
   pubDate: 2026-12-05
   tags: ['技术', '工程']
   draft: false
   ---

   正文内容...
   ```

   设置 `draft: true` 可将文章保持为草稿，不会出现在构建产物中。

3. **部署**  
   构建产物为纯静态文件（`dist/`），可直接托管到 Vercel、Cloudflare Pages、Netlify 或 GitHub Pages。
