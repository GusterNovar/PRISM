# PRISM

[Jinren Gu’s personal website](https://gusternovar.github.io/PRISM/?v=C7h95EdZ)

以透明三棱镜为主题的英文个人主页，使用 Vite、原生 JavaScript 和 Three.js 构建。拖动棱镜查看光路变化，点击五个面的标签浏览教育经历、项目、研究、荣誉和实习经历。

GitHub Pages 从本仓库的 `master` 分支发布 `/docs`。仓库根目录的 `index.html` 是开发入口。发布时请保留 `docs/.nojekyll` 和资源的相对路径。

## 本地开发与更新

需要 Node.js 22.12+ 或 24+。

```sh
npm ci
npm run dev
```

修改后运行：

```sh
npm test
npm run build
npm run preview
```

`npm run build` 会重新生成 `docs/`，`npm run preview` 预览该目录。将源码和更新后的 `docs/` 一起提交并推送，GitHub Pages 会重新部署。只修改源码不会更新已发布的网页。

## 修改内容

- `src/profile.js`：姓名、简介、动态、教育、作品、论文、奖项和联系信息。`news` 以 `YYYY-MM` 按月份倒序维护。同月动态共用月份标题，奖项可引用作品 ID 打开相应案例。
- `public/`：首页和 About me 弹窗共用 `public/portrait.webp`（4:5 竖图）。更换照片时可直接替换该文件，或在 `src/profile.js` 中更新 `portrait.src`。
- `src/style.css`：样式与响应式布局。
- `src/artwork.js`：项目封面绘图。
- `src/hashcat-case-study.js`：hashcat 项目案例与 PR 报告的性能数据；图标来源见 `public/asset-credits.txt`。
- `src/github-stars.js` 从 GitHub 读取仓库星数，在前台每分钟刷新。限流时等到配额重置，断网时沿用浏览器缓存或 `src/profile.js` 中的备用值。
- `src/prism.js`、`src/prism-shape.js`、`src/optics.js`：三棱镜渲染、几何与光学模型。

页面支持棱镜旋转、平移、缩放、面标签导航、项目详情、About me 和 Contact 弹窗。触屏、减少动态效果与 WebGL 静态回退均保留。可选 Google Fonts 加载失败时会使用本地字体。

页面依次展示 News、Education、Selected Work、Research & Publications、Awards & Recognition、Internship，生活兴趣位于页尾。`npm test` 验证折射率、Snell 定律、全内反射等光学约束。

发布设置参考 [GitHub Pages 官方文档](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。
