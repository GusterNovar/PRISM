# PRISM

以透明等边三棱镜为主题的英文个人主页，使用 Vite、原生 JavaScript 和 Three.js。

本仓库包含完整源码和已构建的 `docs/` 网站。可以直接通过 GitHub Pages 发布，无需在 GitHub 上安装依赖或配置 Actions。

## 发布到 GitHub Pages

1. 在 GitHub 创建仓库，例如 `PRISM`。
2. 将本目录中的全部内容上传到仓库根目录。上传后应能在仓库首页看到 `package.json`、`src/` 和 `docs/`，不要再套一层 `PRISM/` 或 `sync/`。
3. 打开仓库 **Settings → Pages**。
4. 在 **Build and deployment → Source** 选择 **Deploy from a branch**。
5. 选择上传文件所在的分支（通常为 `main`），目录选择 **`/docs`**，点击 **Save**。
6. 等待 Pages 部署完成，访问设置页面给出的站点地址。

若 GitHub 用户名为 `GusterNovar`、仓库名为 `PRISM`，通常访问地址为 `https://GusterNovar.github.io/PRISM/`。若仓库名为 `GusterNovar.github.io`，则发布在用户站点根目录。实际地址以 Pages 设置页面为准。

`docs/` 已使用相对资源路径，支持仓库子路径和用户站点根目录；保留 `docs/.nojekyll`。仓库根目录的 `index.html` 是开发入口，发布目录必须选择 `/docs`。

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

- `src/profile.js`：姓名、简介、作品、论文、奖项、实验和联系信息。空链接保持禁用。
- `public/`：头像等静态资源。例如放入 `public/portrait.jpg` 后，将 `portrait.src` 设为 `portrait.jpg`；也兼容 `/portrait.jpg`。
- `src/style.css`：样式与响应式布局。
- `src/artwork.js`：项目预览占位图。
- `src/prism.js`、`src/prism-shape.js`、`src/optics.js`：三棱镜渲染、几何与光学模型。

页面支持棱镜旋转、平移、缩放、面标签导航、项目详情、About me 和 Contact 弹窗。触屏、减少动态效果与 WebGL 静态回退均保留。可选 Google Fonts 加载失败时会使用本地字体。

作品、论文和奖项仍包含原有内容占位，发布前可自行替换。`npm test` 验证折射率、Snell 定律、全内反射等光学约束。

发布设置参考 [GitHub Pages 官方文档](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。
