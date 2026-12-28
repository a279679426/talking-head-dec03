# 口播剪辑工程 · 三组镜头实验

**简体中文** · [English](README.en.md) · [项目详情](https://a279679426.github.io/talking-head-dec03.html)

## 同一段口播怎么对比三种剪法的停顿和节奏？

同一段口播如何剪得更连贯？把三组素材的剪辑清单、字幕和画面层拆开，逐段对照不同剪法。

## 快速开始

用 Node.js 安装 Remotion 并查看构图列表。仓库提供时间轴数据，原始媒体需要另配。

```sh
npm install
npm run studio
```

从 first 开始，与 `first-v1` 和 `first-continuity` 对照。用 `edit/first.tsv` 定位剪辑决策，再检查 `public/data/first.captions.json` 的字幕时间。

## 使用说明

用 esbuild 检查了 src/index.jsx 及本地导入，生成 JS 和 CSS。未加载原始视频，未验证最终成片。

构图按 1080 × 1920、30 fps 编排。替换素材时应同步检查时长、字幕和本地脚本路径。

## 相关文件

[edit/first.tsv](edit/first.tsv) · [public/data/episodes.json](public/data/episodes.json) · [src/index.jsx](src/index.jsx) · [src/continuity.jsx](src/continuity.jsx)
