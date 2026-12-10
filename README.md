# YoutubeResize: Resizable YouTube Embeds for TipTap

[![npm version](https://img.shields.io/npm/v/@anilkumarthakur/tiptap-extension-resize-youtube.svg)](https://www.npmjs.com/package/@anilkumarthakur/tiptap-extension-resize-youtube)
[![npm downloads](https://img.shields.io/npm/dm/@anilkumarthakur/tiptap-extension-resize-youtube.svg)](https://www.npmjs.com/package/@anilkumarthakur/tiptap-extension-resize-youtube)
[![CI](https://github.com/anilkumarthakur60/tiptap-extension-resize-youtube/actions/workflows/ci.yml/badge.svg)](https://github.com/anilkumarthakur60/tiptap-extension-resize-youtube/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](#license)

A drop-in replacement for TipTap's [YouTube extension](https://tiptap.dev/docs/editor/extensions/nodes/youtube) that adds **drag-to-resize handles**, an **alignment toolbar** and **responsive output**. It works with Vue, React, Svelte, Angular or plain JavaScript.

👉 **[Live demo](https://tiptap-extension-resize-youtube.vercel.app/)** · 📖 **[Documentation](https://anilkumarthakur60.github.io/tiptap-extension-resize-youtube/)**

![YouTube video with resize handles and alignment toolbar in a TipTap editor](https://raw.githubusercontent.com/anilkumarthakur60/tiptap-extension-resize-youtube/refs/heads/main/image.png)

---

## Features

- ✅ **Drag to resize**: edges change only the width or only the height; corners keep the aspect ratio. <kbd>Shift</kbd> inverts both, and <kbd>Esc</kbd> cancels.
- ✅ **Live size readout** while dragging, clamped to your min/max limits and the editor width
- ✅ **Alignment toolbar**: left, center or right, plus reset size
- ✅ **No reloads**: resizing and aligning never restart a playing video
- ✅ **Click to select, drag to move**: the first click selects the video and the second plays it
- ✅ **Touch support** with larger handles on touch screens
- ✅ **Responsive output**: `getHTML()` produces embeds that shrink on small screens, with no CSS needed
- ✅ **Accessible**: real buttons with labels and pressed states; no external icon requests
- ✅ **Commands** for your own menus: `setYoutubeAlignment()`, `setYoutubeSize()`
- ✅ **Themeable** with CSS variables
- ✅ **Lightweight**: about 6 KB gzipped, ESM and CommonJS, fully typed
- ✅ **Backward compatible**: reads content saved by earlier versions

## Screenshots

| Resizing (live size readout)                                                                                                                                         | Alignment toolbar                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Resizing a video with the size readout](https://raw.githubusercontent.com/anilkumarthakur60/tiptap-extension-resize-youtube/main/.github/screenshots/resizing.png) | ![Video aligned right with the toolbar](https://raw.githubusercontent.com/anilkumarthakur60/tiptap-extension-resize-youtube/main/.github/screenshots/alignment.png) |

| React demo                                                                                                                            | Mobile                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![React demo](https://raw.githubusercontent.com/anilkumarthakur60/tiptap-extension-resize-youtube/main/.github/screenshots/react.png) | <img alt="Mobile layout" src="https://raw.githubusercontent.com/anilkumarthakur60/tiptap-extension-resize-youtube/main/.github/screenshots/mobile.png" width="260"> |

---

## Installation

```sh
npm install @anilkumarthakur/tiptap-extension-resize-youtube
# or
pnpm add @anilkumarthakur/tiptap-extension-resize-youtube
# or
yarn add @anilkumarthakur/tiptap-extension-resize-youtube
# or
bun add @anilkumarthakur/tiptap-extension-resize-youtube
```

Peer dependencies (TipTap 3), which most TipTap projects already have:

```sh
npm install @tiptap/core @tiptap/pm @tiptap/extension-youtube
```

## Usage

`YoutubeResize` **replaces** TipTap's `Youtube` extension and accepts all of its options (`controls`, `nocookie`, `allowFullscreen`, …). Register it **instead of** `Youtube`, not alongside it.

### Vue 3

```vue
<script setup lang="ts">
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { YoutubeResize } from '@anilkumarthakur/tiptap-extension-resize-youtube'

const editor = useEditor({
  extensions: [StarterKit, YoutubeResize.configure({ nocookie: true, alignment: 'center' })],
  content: '<p>Paste a YouTube link here.</p>'
})
</script>

<template>
  <EditorContent :editor="editor" />
</template>
```

### React

```tsx
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { YoutubeResize } from '@anilkumarthakur/tiptap-extension-resize-youtube'

export function Editor() {
  const editor = useEditor({
    extensions: [StarterKit, YoutubeResize.configure({ nocookie: true, alignment: 'center' })],
    content: '<p>Paste a YouTube link here.</p>'
  })

  return <EditorContent editor={editor} />
}
```

> Using Next.js or another SSR framework? Pass `immediatelyRender: false` to `useEditor`.

### Plain JavaScript

```ts
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { YoutubeResize } from '@anilkumarthakur/tiptap-extension-resize-youtube'

const editor = new Editor({
  element: document.querySelector('#editor'),
  extensions: [StarterKit, YoutubeResize]
})

editor.commands.setYoutubeVideo({ src: 'https://www.youtube.com/watch?v=VcnROkRhJ34' })
```

Pasting a YouTube link into the editor embeds it too.

## How it works

| Action                        | Result                                                   |
| ----------------------------- | -------------------------------------------------------- |
| Hover a video                 | Shows the resize handles and the toolbar                 |
| Drag a left / right edge      | Changes only the width                                   |
| Drag a top / bottom edge      | Changes only the height                                  |
| Drag a corner                 | Resizes, keeping the aspect ratio                        |
| <kbd>Shift</kbd> + drag       | Inverts the above: edges keep the ratio, corners go free |
| <kbd>Esc</kbd> while dragging | Cancels the resize                                       |
| Click the video               | Selects it: drag to move, <kbd>Backspace</kbd> to delete |
| Click again                   | Plays the video                                          |
| Toolbar                       | Align left / center / right, reset size                  |
| Read-only editor              | No controls, just the player                             |

> YouTube keeps the video's own shape inside the player, so a frame with a different aspect ratio shows black bars. Use a corner (or <kbd>Shift</kbd> + edge) to resize without them.

## Options

All [YouTube extension options](https://tiptap.dev/docs/editor/extensions/nodes/youtube#settings), plus:

| Option            | Type                            | Default      | Description                                                                        |
| ----------------- | ------------------------------- | ------------ | ---------------------------------------------------------------------------------- |
| `width`, `height` | `number`                        | `640`, `360` | Size of new videos, and what **Reset size** restores                               |
| `minWidth`        | `number`                        | `200`        | Smallest width in pixels                                                           |
| `minHeight`       | `number`                        | `112`        | Smallest height in pixels                                                          |
| `maxWidth`        | `number \| null`                | `null`       | Largest width; videos are never wider than the editor either way                   |
| `maxHeight`       | `number \| null`                | `null`       | Largest height                                                                     |
| `lockAspectRatio` | `boolean`                       | `true`       | Corners keep the aspect ratio (edges always change one dimension)                  |
| `alignment`       | `'left' \| 'center' \| 'right'` | `'left'`     | Alignment of videos that have none set                                             |
| `toolbar`         | `boolean`                       | `true`       | Show the alignment / reset toolbar                                                 |
| `injectCSS`       | `boolean`                       | `true`       | Inject the editor styles; set `false` to ship `youtubeResizeStyles` yourself (CSP) |

## Commands

```ts
editor.commands.setYoutubeVideo({ src: 'https://youtu.be/VcnROkRhJ34' }) // from the YouTube extension
editor.commands.setYoutubeAlignment('center') // the selected video
editor.commands.setYoutubeSize({ width: 480 }) // keeps the aspect ratio
editor.commands.setYoutubeSize({ width: 480, height: 480 })
editor.isActive('youtube') // is a video selected?
```

Combine them with `toolbar: false` to build your own bubble menu.

## Styling

The editor controls are styled out of the box. Theme them with CSS variables on the editor or any ancestor:

```css
.ProseMirror {
  --tyr-accent: #6366f1; /* handles, selection outline, active button */
  --tyr-handle-bg: #ffffff;
  --tyr-toolbar-bg: rgba(17, 24, 39, 0.92);
  --tyr-toolbar-fg: #f9fafb;
  --tyr-radius: 8px;
}
```

## Output HTML

`editor.getHTML()` produces a standard YouTube embed with inline styles, so saved content renders correctly and responsively anywhere, without this extension or any CSS:

```html
<!-- other YouTube attributes (allowfullscreen, rel, …) omitted -->
<div data-youtube-video="">
  <iframe
    src="https://www.youtube-nocookie.com/embed/VcnROkRhJ34?rel=1"
    width="480"
    height="270"
    data-align="center"
    style="display: block; width: 480px; max-width: 100%; height: auto; aspect-ratio: 480 / 270; margin-left: auto; margin-right: auto"
  ></iframe>
</div>
```

## Upgrading from 0.0.x

- **Register `YoutubeResize` instead of `Youtube`**, not both. They share the node name `youtube`.
- **Install `@tiptap/core`** if it isn't already a dependency. TipTap is no longer bundled into this package.
- **New videos default to 640×360** (16:9), previously 560×315.
- **Existing content keeps working.** Size and alignment saved by older versions are read correctly and converted the next time the video is edited.

## Compatibility

- TipTap 3 (`@tiptap/core`, `@tiptap/pm`, `@tiptap/extension-youtube` ^3.15.3)
- Vue, React, Svelte, Angular, plain JavaScript: anything that runs TipTap
- ESM and CommonJS, with TypeScript types included
- Modern browsers (uses CSS `aspect-ratio`)

---

## Development

This repository is a [pnpm](https://pnpm.io) workspace:

| Path                                       | What it is                                                                                                      |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `packages/tiptap-extension-resize-youtube` | The published npm package                                                                                       |
| `apps/example-vue`                         | [Vue 3 demo](https://github.com/anilkumarthakur60/tiptap-extension-resize-youtube/tree/main/apps/example-vue)   |
| `apps/example-react`                       | [React demo](https://github.com/anilkumarthakur60/tiptap-extension-resize-youtube/tree/main/apps/example-react) |
| `apps/docs`                                | VitePress documentation site                                                                                    |

The demos use the package's TypeScript source directly, so changes reload instantly without a build.

```bash
pnpm install
pnpm dev:vue        # run the Vue demo
pnpm dev:react      # run the React demo
pnpm build          # build the library
pnpm build:examples # build both demos
pnpm test           # unit tests
pnpm typecheck && pnpm lint && pnpm format:check
pnpm docs:dev       # run the docs site
```

### Releasing

Releases are published to npm by the [Release workflow](https://github.com/anilkumarthakur60/tiptap-extension-resize-youtube/actions/workflows/release.yml) when a GitHub Release is published. It uses npm trusted publishing, so no npm token is stored in the repository, and every version gets a provenance attestation.

1. Bump `version` in `packages/tiptap-extension-resize-youtube/package.json` in a pull request and merge it.
2. Create a release whose tag is that version with a `v` prefix:

   ```bash
   gh release create v0.2.0 --generate-notes
   ```

   Mark it as a pre-release for versions like `0.2.0-beta.1`; those are published under the `next` tag.

The workflow checks that the tag matches `package.json` and that the version isn't on npm yet. It then runs the typecheck, tests and lint, builds, and publishes.

## Contributing

Contributions are welcome! Feel free to open an [issue](https://github.com/anilkumarthakur60/tiptap-extension-resize-youtube/issues) or submit a pull request.

## License

[MIT](https://github.com/anilkumarthakur60/tiptap-extension-resize-youtube/blob/main/LICENSE): free to use in commercial and open-source projects.
