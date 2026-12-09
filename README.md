# 丁广浩的个人主页

一个使用 Vue 3 + Vite + Vue Router 搭建的纯前端个人主页，部署后可以直接通过 GitHub Pages 访问。

**在线地址：** https://dgh-cs.github.io/ding-guanghao-homepage/

**源码仓库：** https://github.com/dgh-cs/ding-guanghao-homepage

## 技术栈

- Vue 3（全部使用 `<script setup>` 组合式 API）
- Vite
- Vue Router（hash 模式）
- 原生 CSS，无 UI 框架
- SVG 内联图标，无外部图标库
- localStorage 本地数据持久化

## 功能

- 毛玻璃固定导航、移动端汉堡菜单、当前路由高亮、暗色 / 浅色主题
- 首页 Hero、打字机自我介绍、Canvas 粒子背景
- 关于我、学习进度条（滚动触发）、大学时间轴与可编辑目标清单
- 本地图片上传、压缩、标签筛选、灯箱预览与删除
- A4 可编辑简历、打印 / 导出 PDF、恢复默认
- 心情日历打卡、连续打卡和月度统计
- 羽毛球接球游戏、4 × 4 记忆翻牌游戏
- 复制邮箱、GitHub 链接、滚动淡入、回到顶部

## 项目结构

```text
.
├── public/
│   ├── images/                 # 可长期展示的静态图片
│   └── favicon.svg
├── src/
│   ├── components/             # 公共组件与两个小游戏
│   ├── views/                  # 9 个页面
│   ├── router/index.js         # hash 路由
│   ├── App.vue
│   ├── main.js
│   └── style.css
├── index.html
├── package.json
└── vite.config.js
```

## 本地运行

需要先安装 [Node.js](https://nodejs.org/)（推荐 20 LTS 或更高版本）。

```bash
npm install
npm run dev
```

浏览器打开终端里显示的地址（通常是 `http://localhost:5173`）。

## 打包与预览

```bash
npm run build
npm run preview
```

打包结果在 `dist/` 目录。

## 部署到 GitHub Pages

当前仓库已通过 `gh-pages` 方式部署：

- 仓库：`dgh-cs/ding-guanghao-homepage`
- Pages 分支：`gh-pages`
- 访问地址：https://dgh-cs.github.io/ding-guanghao-homepage/

### 以后更新网站

修改代码并保存后，执行：

```bash
npm run deploy
```

它会自动重新打包，并把 `dist` 推送到 `gh-pages` 分支。等待 1～3 分钟，按 `Ctrl + F5` 强制刷新网页即可看到更新。

### 第一次手动部署时的设置

1. 安装依赖：

```bash
npm install
```

2. 打包并发布：

```bash
npm run build
npx gh-pages -d dist
```

3. 打开仓库 **Settings → Pages**。
4. **Source** 选择 **Deploy from a branch**。
5. 分支选 `gh-pages`，目录选 `/ (root)`，点击 **Save**。
6. 等待页面顶部出现部署成功的提示，再访问网址。

`vite.config.js` 中已设置：

```js
base: '/ding-guanghao-homepage/'
```

它必须和 GitHub 仓库名一致，否则 JS、CSS 和图片会 404，页面会空白。

## 需要自己替换的内容

- `src/views/Contact.vue` 顶部的 `EMAIL` 和 `GITHUB_URL`。
- `src/views/Resume.vue` 中的示例邮箱、电话和 GitHub 地址。
- 想长期展示的照片：放进 `public/images/`，再添加到 `src/views/Gallery.vue` 的 `staticImages` 数组。
- 技能进度、目标、时间轴等文字都可以直接在对应页面文件中修改。

## localStorage 键名

| 键名 | 内容 |
| --- | --- |
| `ding-theme` | 主题 |
| `ding-goals` | 目标清单 |
| `ding-gallery` | 本机相册图片 |
| `ding-checkin` | 心情打卡记录 |
| `ding-resume` | 简历文字 |
| `ding-badminton-best` | 羽毛球最高分 |
| `ding-memory-best` | 记忆翻牌最佳成绩 |

清理浏览器网站数据会同时清空以上内容。相册图片只保存在当前浏览器，不会上传到任何服务器。
