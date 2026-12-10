# Extension API

## `YoutubeResize`

TipTap's YouTube node with drag-to-resize handles, an alignment toolbar and responsive output.

```typescript
import { YoutubeResize } from '@anilkumarthakur/tiptap-extension-resize-youtube'
// or: import YoutubeResize from '@anilkumarthakur/tiptap-extension-resize-youtube'

new Editor({
  extensions: [StarterKit, YoutubeResize.configure({ nocookie: true })]
})
```

## Commands

All commands from the YouTube extension (such as `setYoutubeVideo`) are available, plus:

### `setYoutubeAlignment(alignment)`

Aligns the selected video. Returns `false` if no video is selected.

```typescript
editor.commands.setYoutubeAlignment('center')
```

### `setYoutubeSize({ width, height? })`

Resizes the selected video. Without `height` the current aspect ratio is kept. The size is clamped to `minWidth`, `maxWidth`, `minHeight` and `maxHeight`.

```typescript
editor.commands.setYoutubeSize({ width: 480 })
editor.commands.setYoutubeSize({ width: 480, height: 480 })
```

These let you build your own toolbar or bubble menu, for example with `editor.isActive('youtube')`.

## Interaction

| Action                     | Result                                               |
| -------------------------- | ---------------------------------------------------- |
| Hover a video              | Shows resize handles and the toolbar                 |
| Click a video              | Selects it (drag it to move it); click again to play |
| Drag a left / right edge   | Changes only the width                               |
| Drag a top / bottom edge   | Changes only the height                              |
| Drag a corner              | Resizes, keeping the aspect ratio                    |
| <kbd>Shift</kbd> + drag    | Edges keep the aspect ratio, corners resize freely   |
| <kbd>Esc</kbd> during drag | Cancels the resize                                   |
| Toolbar buttons            | Align left / center / right, reset size              |

Resizing and aligning never reload the player, so a playing video keeps playing. When the editor is read-only, no controls are shown.

## Output HTML

`editor.getHTML()` produces a standard YouTube embed that is responsive on its own, without any stylesheet:

```html
<!-- other YouTube attributes (allowfullscreen, rel, …) omitted -->
<div data-youtube-video="">
  <iframe
    src="https://www.youtube-nocookie.com/embed/…?rel=1"
    width="480"
    height="270"
    data-align="center"
    style="display: block; width: 480px; max-width: 100%; height: auto; aspect-ratio: 480 / 270; margin-left: auto; margin-right: auto"
  ></iframe>
</div>
```

Content saved by older versions of this extension (size and margin in a `style` attribute) is read correctly and converted on its next edit.

## Styling

The editor UI uses these classes: `.tiptap-youtube-resize` (wrapper, with `data-align` and the states `.is-editable`, `.is-selected`, `.is-resizing`), `__frame`, `__handle`, `__toolbar`, `__button` and `__size`.

Theme it with CSS variables:

```css
.ProseMirror {
  --tyr-accent: #6366f1; /* handles, selection outline, active button */
  --tyr-handle-bg: #ffffff;
  --tyr-toolbar-bg: rgba(17, 24, 39, 0.92);
  --tyr-toolbar-fg: #f9fafb;
  --tyr-radius: 8px;
}
```

## Related

- [@tiptap/extension-youtube](https://tiptap.dev/api/nodes/youtube)
- [TipTap Documentation](https://tiptap.dev)
