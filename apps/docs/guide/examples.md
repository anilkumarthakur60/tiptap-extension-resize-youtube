# Examples

The extension is framework-agnostic: it is a plain TipTap extension, so it works anywhere TipTap does. The repository contains complete, runnable demos for the most common stacks.

| Stack        | Source                                                                                                                    | Run locally      |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| Vue 3 + Vite | [`apps/example-vue`](https://github.com/anilkumarthakur60/tiptap-extension-resize-youtube/tree/main/apps/example-vue)     | `pnpm dev:vue`   |
| React + Vite | [`apps/example-react`](https://github.com/anilkumarthakur60/tiptap-extension-resize-youtube/tree/main/apps/example-react) | `pnpm dev:react` |

To run them, clone the repository and run `pnpm install` first.

## Vue 3

```vue
<script setup lang="ts">
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { YoutubeResize } from '@anilkumarthakur/tiptap-extension-resize-youtube'

const editor = useEditor({
  extensions: [StarterKit, YoutubeResize.configure({ nocookie: true, alignment: 'center' })],
  content: '<p>Paste a YouTube link here.</p>'
})

function addVideo() {
  editor.value?.chain().focus().setYoutubeVideo({ src: 'https://youtu.be/VcnROkRhJ34' }).run()
}
</script>

<template>
  <button type="button" @click="addVideo">Add video</button>
  <EditorContent :editor="editor" />
</template>
```

## React

```tsx
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { YoutubeResize } from '@anilkumarthakur/tiptap-extension-resize-youtube'

export function Editor() {
  const editor = useEditor({
    extensions: [StarterKit, YoutubeResize.configure({ nocookie: true, alignment: 'center' })],
    content: '<p>Paste a YouTube link here.</p>'
  })

  const addVideo = () =>
    editor?.chain().focus().setYoutubeVideo({ src: 'https://youtu.be/VcnROkRhJ34' }).run()

  return (
    <>
      <button type="button" onClick={addVideo}>
        Add video
      </button>
      <EditorContent editor={editor} />
    </>
  )
}
```

::: tip Next.js and other SSR frameworks
Render the editor on the client only. With `@tiptap/react`, pass `immediatelyRender: false` to `useEditor` to avoid hydration mismatches. The extension's styles are injected in the browser, so nothing is needed on the server.
:::

## Plain JavaScript

```typescript
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { YoutubeResize } from '@anilkumarthakur/tiptap-extension-resize-youtube'

const editor = new Editor({
  element: document.querySelector('#editor')!,
  extensions: [StarterKit, YoutubeResize]
})

editor.commands.setYoutubeVideo({ src: 'https://youtu.be/VcnROkRhJ34' })
```

## Your own toolbar

The built-in toolbar can be turned off (`toolbar: false`) and replaced with your own controls through the commands:

```typescript
editor.isActive('youtube') // is a video selected?
editor.commands.setYoutubeAlignment('right')
editor.commands.setYoutubeSize({ width: 480 }) // keeps the aspect ratio
```
