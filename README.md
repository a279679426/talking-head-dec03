# 口播剪辑工程 / talking-head-dec03

简体中文 · [English](README.en.md)

**以 Remotion 组织口播片段、字幕和图层。**

Remotion-based editing project for a talking-head video.

用于复用口播视频的工程结构、预览和组合配置。

## 项目入口

[package.json](package.json)

## 当前范围

本地剪辑工程源码。

---

<!-- catalog-intro-end -->
## 12 月 3 日 · 三条真人口播

双击「打开剪辑工程.command」可以在 Remotion Studio 里播放 `first`、`sales` 和 `claims`。带 `-recut` 的三个构图是重剪版。带 `-v1` 的名称是最初一轮样片构图。可直接播放的各轮审片文件在上一级「审看片」。终版 MP4 在上一级「成片」。

- `edit/plan.json` 记录原片文件名、保留时间、卡片时间和画幅裁切。
- `edit/first.tsv`、`sales.tsv`、`claims.tsv` 是校对后字幕，每行从原片秒数开始。
- 动效逻辑在 `src/talk.jsx`，样式在 `src/talk.css`。
- `public/data/` 含剪后字幕和完整帧时间轴。`public/media/` 是同步音画底片。

工程复用旁边「AI剪辑实验室」已有的 Node 依赖。若移动到另一台机器，可在此目录安装依赖后启动 Studio。要改变保留区间，先跑 `python3 scripts/prepare.py`，再跑 `python3 scripts/compile-edit.py`。只改字幕或动效时点时，重新编译剪辑数据即可。

项目版技能见 [SKILL.md](skills/douyin-talking-head-iteration/SKILL.md)。

## 重剪版本

`edit/cutaways.json` 指定各段口播的全屏补充画面，时间为剪后秒数。`src/cut-v4.jsx` 和 `src/cut-v4.css` 包含动作、转场和新版人物构图。情境素材位于 `public/broll/`。重剪成片和独立字幕在上一级「重剪成片」，同句对照位于「审看片/重剪」。

重剪分镜、与参考片的对照以及素材来源见 [重剪镜头与改动记录](../制作记录/重剪镜头与改动记录.md)。

## 镜头衔接修订

Studio 里打开 `first-continuity`、`sales-continuity`、`claims-continuity`。三个构图使用同一套真人与工作区衔接。现场故事可以把信息留在画面下边，操作与流程可以缩进真人窗口，再从同一工作区更新步骤。片子、独立字幕和对照片分别位于「衔接修订成片」和「审看片/衔接修订」。

`edit/continuity.json` 记录解释段落的剪后秒数、下方信息或缩进布局、该段人物取景的垂直偏移。细节出现的原声锚点写在 `src/continuity.jsx` 的各组件里，调整段落时一起检查组件时间和 SRT。`src/continuity.css` 设置固定字幕位和窗口尺寸。渲染使用 `scripts/render-continuity.sh <first|sales|claims> <pilot|final>`。对照片使用 `scripts/compare-edits.py --continuity`。

制作证据见 [参考拆解](../制作记录/对标逐帧/画面笔记与提示词.md) 和 [衔接修订迭代记录](../制作记录/衔接修订迭代记录.md)。
