/**
 * 将站内路径安全拼接 Astro 的 BASE_URL（例如部署到 /me 子路径时自动加上 /me 前缀），
 * 外链（http/https/mailto/tel/#）保持原样返回。
 */
export function withBase(path: string): string {
  if (/^(https?:|mailto:|tel:|#)/i.test(path)) {
    return path;
  }

  const rawBase = import.meta.env.BASE_URL || '/';
  const base = rawBase.endsWith('/') ? rawBase.slice(0, -1) : rawBase;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  if (!base) {
    return normalizedPath;
  }

  if (normalizedPath === '/') {
    return `${base}/`;
  }

  return `${base}${normalizedPath}`;
}
