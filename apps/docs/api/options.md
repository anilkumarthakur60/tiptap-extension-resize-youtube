# API Configuration

## `YoutubeResizeOptions`

```typescript
import type { YoutubeOptions } from '@tiptap/extension-youtube'

interface YoutubeResizeOptions extends YoutubeOptions {
  minWidth: number // default 200
  minHeight: number // default 112
  maxWidth: number | null // default null (editor width)
  maxHeight: number | null // default null
  lockAspectRatio: boolean // default true
  alignment: 'left' | 'center' | 'right' // default 'left'
  toolbar: boolean // default true
  injectCSS: boolean // default true
}
```

`width` and `height` (from `YoutubeOptions`) default to `640` × `360`.

See [Options](/guide/options) for a description of each one.

## Node attributes

Each video node stores:

| Attribute | Type                                    | Description                                   |
| --------- | --------------------------------------- | --------------------------------------------- |
| `src`     | `string`                                | The YouTube URL                               |
| `start`   | `number`                                | Start time in seconds                         |
| `width`   | `number`                                | Width in pixels                               |
| `height`  | `number`                                | Height in pixels                              |
| `align`   | `'left' \| 'center' \| 'right' \| null` | Alignment; `null` uses the `alignment` option |

## TypeScript

```typescript
import {
  YoutubeResize,
  type YoutubeResizeOptions,
  type YoutubeAlignment
} from '@anilkumarthakur/tiptap-extension-resize-youtube'

const options: Partial<YoutubeResizeOptions> = { minWidth: 300, alignment: 'center' }
YoutubeResize.configure(options)
```
