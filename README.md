# ZhangZongWei — Personal Website

基于 **Astro + Tailwind CSS + Markdown/MDX** 构建的白底极简个人网站与技术博客。

- **线上地址**：https://zhangdazongwei.github.io/me/
- **仓库地址**：https://github.com/ZhangDaZongWei/me

## 本地开发

```bash
pnpm dev      # 启动本地开发服务器（http://localhost:4321/me/）
pnpm build    # 类型检查并构建静态产物到 dist/
pnpm preview  # 本地预览构建后的静态站点
```

## 快速维护

1. **修改个人简介、社交链接、城市插画与项目列表**  
   编辑 [`src/config/site.ts`](./src/config/site.ts) 中的 `SITE` 对象。新增城市插画只需把图片放入 `public/images/places/` 并在 `places` 数组里追加一项。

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

3. **自动部署**  
   已配置 GitHub Actions（[`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml)），推送到 `main` 分支后自动构建并发布到 GitHub Pages。
