# Setup

## Complete Setup Example

Here's a complete example of how to set up TipTap with the YouTube Resize extension. Runnable demos for each stack are listed under [Examples](./examples).

### Vue 3 + TypeScript

```typescript
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { YoutubeResize } from '@anilkumarthakur/tiptap-extension-resize-youtube'

export default {
  components: {
    EditorContent
  },
  setup() {
    const editor = useEditor({
      extensions: [
        StarterKit.configure({
          paragraph: {
            HTMLAttributes: {
              class: 'text-base'
            }
          }
        }),
        YoutubeResize.configure({
          controls: true,
          nocookie: false,
          alignment: 'center'
        })
      ],
      content: `
        <h1>Welcome to TipTap Editor</h1>
        <p>Try embedding a YouTube video and resizing it!</p>
      `
    })

    return {
      editor
    }
  }
}
```

### React

```typescript
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { YoutubeResize } from '@anilkumarthakur/tiptap-extension-resize-youtube'

export const TipTapEditor = () => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      YoutubeResize.configure({
        controls: true,
        nocookie: true,
      }),
    ],
    content: `<p>Start editing your content here...</p>`,
  })

  return <EditorContent editor={editor} />
}
```

## Styling

The editor controls are styled out of the box: the styles are injected automatically (see the `injectCSS` option). To match your design, set these CSS variables on the editor or any ancestor:

```css
.ProseMirror {
  --tyr-accent: #6366f1; /* handles, selection outline, active button */
  --tyr-handle-bg: #ffffff;
  --tyr-toolbar-bg: rgba(17, 24, 39, 0.92);
  --tyr-toolbar-fg: #f9fafb;
  --tyr-radius: 8px;
}
```

The HTML from `editor.getHTML()` carries its own inline size and alignment styles, so saved videos render correctly (and shrink on small screens) without any extra CSS.

## Interactive Behavior

1. **Hover a video** to show the resize handles and the toolbar.
2. **Drag a handle** to resize. The left/right edges change only the width and the top/bottom edges only the height; corners keep the aspect ratio. Hold <kbd>Shift</kbd> to invert this, and press <kbd>Esc</kbd> to cancel.
3. **Click the video** to select it. A selected video can be dragged to move it, deleted with <kbd>Backspace</kbd>, or played with a second click.
4. **Use the toolbar** to align left, center or right, or to reset the size.

## Next Steps

- Review the [Options](./options) available
- Check out [API Reference](/api/extension)
