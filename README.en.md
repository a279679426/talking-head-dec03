# Talking-Head Edits · Three Timelines

[简体中文](README.md) · **English** · [Project details](https://a279679426.github.io/en/talking-head-dec03.html)

## How do I compare three edits of the same talking-head clip on a timeline?

Compare alternate cuts of three talking-head recordings. Separate edit decisions, captions and overlays to see where continuity changes.

## Quick start

Install Remotion with Node.js and inspect the composition list. The timeline data is included. Source footage must be supplied separately.

```sh
npm install
npm run studio
```

Start with first and compare `first-v1` and `first-continuity`. Locate each cut in `edit/first.tsv`, then inspect the corresponding times in `public/data/first.captions.json`.

## Usage notes

Bundled src/index.jsx and its local imports into JS and CSS with esbuild, keeping third-party packages external. Original footage and final renders were not tested.

The compositions use 1080 × 1920 at 30 fps. Check duration, caption alignment and machine-specific paths when replacing footage.

## Files and resources

[edit/first.tsv](edit/first.tsv) · [public/data/episodes.json](public/data/episodes.json) · [src/index.jsx](src/index.jsx) · [src/continuity.jsx](src/continuity.jsx)
