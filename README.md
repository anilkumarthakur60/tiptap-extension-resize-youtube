# **YoutubeResize - Resizable YouTube Embed for TipTap**

## **Overview**

**YoutubeResize** is an extension for [TipTap](https://tiptap.dev/docs/editor/extensions/nodes/youtube) that adds **resizable YouTube iframes** with drag controls and alignment options. It allows users to dynamically adjust the video size and position directly within the editor.

This extension enhances the default **TipTap YouTube extension** by introducing an **interactive UI** for resizing and aligning YouTube embeds.

---

## **Live Demo**

👉 **Try it here:**
[https://tiptap-extension-resize-youtube.vercel.app/](https://tiptap-extension-resize-youtube.vercel.app/)

---

## **Demo Preview**

![YouTube Video Resizer Demo](https://raw.githubusercontent.com/anilkumarthakur60/tiptap-extension-resize-youtube/refs/heads/main/image.png)

_Hover over videos to show controls, drag to resize, and use alignment buttons_

---

## **Features**

✅ **Drag to Resize** – Edges change only the width or only the height; corners keep the aspect ratio (<kbd>Shift</kbd> inverts both)  
✅ **Alignment Toolbar** – Align videos left, center, or right, or reset their size  
✅ **No Reloads** – Resizing and aligning never restart a playing video  
✅ **Touch & Responsive** – Works with touch; saved videos shrink to fit small screens  
✅ **Accessible** – Real toolbar buttons with labels and pressed states, <kbd>Esc</kbd> cancels a resize  
✅ **Commands** – `setYoutubeAlignment()` and `setYoutubeSize()` for your own menus  
✅ **Themeable** – CSS variables for the accent, handles and toolbar  
✅ **Backward Compatible** – Reads content saved by earlier versions  
✅ **Framework Agnostic** – Vue, React, Svelte, Angular, or plain TipTap (Vue and React demos included)

---

## **Installation**

### **Step 1: Install the Extension**

**npm**

```sh
npm install @anilkumarthakur/tiptap-extension-resize-youtube
```

**yarn**

```sh
yarn add @anilkumarthakur/tiptap-extension-resize-youtube
```

**pnpm**

```sh
pnpm add @anilkumarthakur/tiptap-extension-resize-youtube
```

**bun**

```sh
bun add @anilkumarthakur/tiptap-extension-resize-youtube
```

---

## **Usage**

### **Step 2: Import and Use in TipTap Editor**

`YoutubeResize` **replaces** TipTap's `Youtube` extension and accepts all of its options. Don't register both.

```ts
import { YoutubeResize } from '@anilkumarthakur/tiptap-extension-resize-youtube'

new Editor({
  extensions: [
    ...OtherExtensions,
    YoutubeResize.configure({
      // YouTube extension options
      controls: true,
      nocookie: true,
      allowFullscreen: true,

      // Resize options (all optional)
      width: 640, // default size of new videos
      height: 360,
      minWidth: 200,
      maxWidth: null, // null = limited by the editor width
      lockAspectRatio: true,
      alignment: 'left', // 'left' | 'center' | 'right'
      toolbar: true
    })
  ],
  ...OtherOptions
})

editor.commands.setYoutubeVideo({ src: 'https://www.youtube.com/watch?v=VcnROkRhJ34' })
editor.commands.setYoutubeAlignment('center') // on the selected video
editor.commands.setYoutubeSize({ width: 480 }) // keeps the aspect ratio
```

Theme the controls with CSS variables:

```css
.ProseMirror {
  --tyr-accent: #6366f1;
  --tyr-toolbar-bg: rgba(17, 24, 39, 0.92);
}
```

---

## **How It Works**

- **Hover** a video to show the resize handles and toolbar
- **Drag an edge** to change only the width (left/right) or only the height (top/bottom)
- **Drag a corner** to resize while keeping the aspect ratio
- Hold <kbd>Shift</kbd> to invert this (edges proportional, corners free); press <kbd>Esc</kbd> to cancel
- **Click** a video to select it (drag to move, <kbd>Backspace</kbd> to delete); click again to play
- **Toolbar buttons** align the video left, center, or right, or reset its size
- `editor.getHTML()` outputs a standard embed with inline, responsive styles, so no extra CSS is needed to display it

---

## **Why Use YoutubeResize?**

Unlike the default TipTap **YouTube extension**, **YoutubeResize** provides a **visual and intuitive way** to resize and align YouTube videos **without manually editing HTML attributes**.

Perfect for content editors, CMS tools, and rich-text platforms.

---

## **Compatibility**

- Works with **Vue, React, Svelte, Angular**, plain JavaScript, and any framework using TipTap
- Ready-to-run [Vue](https://github.com/anilkumarthakur60/tiptap-extension-resize-youtube/tree/main/apps/example-vue) and [React](https://github.com/anilkumarthakur60/tiptap-extension-resize-youtube/tree/main/apps/example-react) demos are in this repository
- Requires `@tiptap/core`, `@tiptap/extension-youtube` and `@tiptap/pm` (TipTap 3) as peer dependencies

---

## **License**

MIT License — free to use in commercial and open-source projects.

---

## **Contributing**

Contributions are welcome!
Feel free to open issues or submit pull requests.

This repository is a [pnpm](https://pnpm.io) workspace:

| Path                                       | What it is                                 |
| ------------------------------------------ | ------------------------------------------ |
| `packages/tiptap-extension-resize-youtube` | The published npm package                  |
| `apps/example-vue`                         | Vue 3 demo app (uses the package's source) |
| `apps/example-react`                       | React demo app (uses the package's source) |
| `apps/docs`                                | VitePress documentation site               |

```bash
pnpm install
pnpm dev:vue        # run the Vue demo
pnpm dev:react      # run the React demo
pnpm build          # build the library
pnpm build:examples # build both demos
pnpm typecheck && pnpm test && pnpm lint && pnpm format:check
pnpm docs:dev       # run the docs site
```

Publish from the package folder with `pnpm publish` (not `npm publish`), so that `catalog:` versions and `publishConfig` are applied.

---

🚀 **Happy Coding!** 🚀
