# Quick Start

Get up and running with TipTap YouTube Resize in minutes.

## Demo

![YouTube Video Resizer Demo](https://raw.githubusercontent.com/anilkumarthakur60/tiptap-extension-resize-youtube/refs/heads/main/image.png)

## Basic Usage

```typescript
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { YoutubeResize } from '@anilkumarthakur/tiptap-extension-resize-youtube'

const editor = useEditor({
  extensions: [
    StarterKit,
    // Replaces the Youtube extension and accepts all of its options
    YoutubeResize.configure({
      controls: true,
      nocookie: true
    })
  ],
  content: `
    <h2>Resizable YouTube Video</h2>
    <p>Embed and resize YouTube videos directly in your editor!</p>
  `
})
```

## Template

```vue
<template>
  <div>
    <editor-content :editor="editor" />
  </div>
</template>
```

## Key Features

- 🎯 **Hover to show**: resize handles and a toolbar appear when you hover a video
- 🔄 **Drag to resize**: edges change only the width or the height, corners keep the aspect ratio (<kbd>Shift</kbd> inverts both)
- 📍 **Alignment**: left, center or right from the toolbar or with `setYoutubeAlignment()`
- ▶️ **No reloads**: resizing or aligning never restarts a playing video
- 📱 **Touch and responsive**: works with touch, and saved videos shrink to fit small screens
- ♿ **Accessible toolbar**: real buttons with labels and pressed states

## Next Steps

- Explore [Setup and Configuration](./setup)
- See the [Vue, React and plain JavaScript examples](./examples)
- Learn about all [Options](./options)
- Check the [API Reference](/api/extension)

## Insert a video

```typescript
editor.commands.setYoutubeVideo({ src: 'https://www.youtube.com/watch?v=VcnROkRhJ34' })
```

Pasting a YouTube link into the editor embeds it too.
