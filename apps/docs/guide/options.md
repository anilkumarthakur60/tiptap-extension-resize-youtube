# Configuration Options

`YoutubeResize` extends TipTap's [YouTube extension](https://tiptap.dev/api/nodes/youtube), so it accepts **all of its options** (`controls`, `nocookie`, `allowFullscreen`, `autoplay`, …) plus the options below.

::: warning Use it instead of `Youtube`
Register `YoutubeResize` **in place of** `Youtube`, not alongside it. Both are named `youtube`, so registering both means only one of them takes effect.
:::

## Resize options

### `minWidth`

Smallest width a video can be resized to, in pixels.

- **Type:** `number`
- **Default:** `200`

### `minHeight`

Smallest height a video can be resized to, in pixels.

- **Type:** `number`
- **Default:** `112`

### `maxWidth`

Largest width in pixels. Videos can never be dragged wider than the editor, whatever this is set to.

- **Type:** `number | null`
- **Default:** `null` (limited by the editor width only)

### `maxHeight`

Largest height in pixels.

- **Type:** `number | null`
- **Default:** `null`

### `lockAspectRatio`

Keep the video's aspect ratio when resizing from a **corner**. Edge handles always change a single dimension: left/right only the width, top/bottom only the height. Holding <kbd>Shift</kbd> while dragging inverts both (proportional edges, free corners).

::: tip
YouTube keeps the video's own shape inside the player, so a frame with a different aspect ratio shows black bars. Use a corner (or <kbd>Shift</kbd> + edge) to resize without them.
:::

- **Type:** `boolean`
- **Default:** `true`

### `width` / `height`

Size of newly inserted videos, and the size the toolbar's **Reset size** button restores.

- **Type:** `number`
- **Default:** `640` × `360` (16:9)

## Layout and UI options

### `alignment`

Alignment of videos that don't have one set yet.

- **Type:** `'left' | 'center' | 'right'`
- **Default:** `'left'`

### `toolbar`

Show the floating toolbar (align left / center / right, reset size) when a video is hovered or selected.

- **Type:** `boolean`
- **Default:** `true`

### `injectCSS`

Inject the editor styles into the page automatically. Set to `false` if you want to ship them yourself, for example under a strict Content Security Policy without a nonce:

```typescript
import { youtubeResizeStyles } from '@anilkumarthakur/tiptap-extension-resize-youtube'
// add youtubeResizeStyles to your own <style> or CSS bundle
```

If the editor is created with `injectNonce`, that nonce is applied to the injected `<style>` tag.

- **Type:** `boolean`
- **Default:** `true`

## Complete example

```typescript
YoutubeResize.configure({
  // YouTube extension options
  controls: true,
  nocookie: true,

  // Resize options
  width: 640,
  height: 360,
  minWidth: 240,
  maxWidth: 960,
  lockAspectRatio: true,
  alignment: 'center',
  toolbar: true
})
```
