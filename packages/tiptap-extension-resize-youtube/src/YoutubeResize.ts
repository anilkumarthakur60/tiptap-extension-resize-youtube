import { Youtube, type YoutubeOptions } from '@tiptap/extension-youtube'
import type { EditorState, Transaction } from '@tiptap/pm/state'
import { NodeSelection } from '@tiptap/pm/state'
import { injectStyles } from './styles'
import {
  alignmentFromStyle,
  clampSize,
  isAlignment,
  iframeStyle,
  parseInlineStyle,
  resolveAlignment,
  resolveSize,
  toPixels,
  type SizeLimits,
  type VideoSize,
  type YoutubeAlignment
} from './utils'
import { YoutubeResizeView } from './YoutubeResizeView'

export interface YoutubeResizeOptions extends YoutubeOptions {
  /** Smallest width a video can be resized to, in pixels. @default 200 */
  minWidth: number
  /** Smallest height a video can be resized to, in pixels. @default 112 */
  minHeight: number
  /** Largest width in pixels. Videos are also never wider than the editor. @default null (no limit) */
  maxWidth: number | null
  /** Largest height in pixels. @default null (no limit) */
  maxHeight: number | null
  /**
   * Keep the aspect ratio when resizing from a corner. Edges always change a single
   * dimension. Holding Shift inverts both. @default true
   */
  lockAspectRatio: boolean
  /** Alignment of videos that have none set. @default 'left' */
  alignment: YoutubeAlignment
  /** Show the alignment / reset toolbar on hover and selection. @default true */
  toolbar: boolean
  /** Inject the editor styles into the page. Disable to ship `youtubeResizeStyles` yourself. @default true */
  injectCSS: boolean
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    youtubeResize: {
      /** Aligns the selected YouTube video. */
      setYoutubeAlignment: (alignment: YoutubeAlignment) => ReturnType
      /** Resizes the selected YouTube video. Without `height`, the aspect ratio is kept. */
      setYoutubeSize: (size: { width: number; height?: number }) => ReturnType
    }
  }
}

function selectedVideo(state: EditorState, typeName: string) {
  const { selection } = state
  if (selection instanceof NodeSelection && selection.node.type.name === typeName) {
    return { node: selection.node, pos: selection.from }
  }
  return null
}

function defaultSizeOf(options: YoutubeResizeOptions): VideoSize {
  return { width: toPixels(options.width) ?? 640, height: toPixels(options.height) ?? 360 }
}

function limitsOf(options: YoutubeResizeOptions): SizeLimits {
  return {
    minWidth: options.minWidth,
    minHeight: options.minHeight,
    maxWidth: options.maxWidth ?? Infinity,
    maxHeight: options.maxHeight ?? Infinity
  }
}

function setAttributes(tr: Transaction, pos: number, attrs: Record<string, unknown>) {
  for (const [key, value] of Object.entries(attrs)) tr.setNodeAttribute(pos, key, value)
  return tr.setSelection(NodeSelection.create(tr.doc, pos))
}

/**
 * The YouTube extension from `@tiptap/extension-youtube` with drag-to-resize
 * handles and an alignment toolbar. Use it instead of `Youtube`, not alongside
 * it: it accepts all of `Youtube`'s options.
 */
export const YoutubeResize = Youtube.extend<YoutubeResizeOptions>({
  addOptions() {
    return {
      ...(this.parent?.() as YoutubeOptions),
      width: 640,
      height: 360,
      minWidth: 200,
      minHeight: 112,
      maxWidth: null,
      maxHeight: null,
      lockAspectRatio: true,
      alignment: 'left',
      toolbar: true,
      injectCSS: true
    }
  },

  addAttributes() {
    const defaultSize = () => defaultSizeOf(this.options)

    return {
      ...this.parent?.(),

      width: {
        default: this.options.width,
        parseHTML: (element: HTMLElement) =>
          toPixels(parseInlineStyle(element.getAttribute('style')).width) ??
          toPixels(element.getAttribute('width')),
        renderHTML: (attributes: Record<string, unknown>) => ({
          width: resolveSize(attributes, defaultSize()).width
        })
      },

      height: {
        default: this.options.height,
        parseHTML: (element: HTMLElement) =>
          toPixels(parseInlineStyle(element.getAttribute('style')).height) ??
          toPixels(element.getAttribute('height')),
        renderHTML: (attributes: Record<string, unknown>) => ({
          height: resolveSize(attributes, defaultSize()).height
        })
      },

      align: {
        default: null,
        parseHTML: (element: HTMLElement) => {
          const value = element.getAttribute('data-align')
          if (isAlignment(value)) return value
          return alignmentFromStyle(parseInlineStyle(element.getAttribute('style')))
        },
        renderHTML: (attributes: Record<string, unknown>) => {
          const align = resolveAlignment(attributes, this.options.alignment)
          return {
            'data-align': align,
            style: iframeStyle(resolveSize(attributes, defaultSize()), align)
          }
        }
      },

      // Older versions stored size and alignment as a raw CSS string. It is still
      // read from saved JSON (see resolveSize/resolveAlignment) and dropped on the next edit.
      style: {
        default: null,
        parseHTML: () => null,
        renderHTML: () => ({})
      }
    }
  },

  addCommands() {
    return {
      ...this.parent?.(),

      setYoutubeAlignment:
        (alignment: YoutubeAlignment) =>
        ({ state, tr, dispatch }) => {
          const video = selectedVideo(state, this.name)
          if (!video || !isAlignment(alignment)) return false

          if (dispatch) {
            const size = resolveSize(video.node.attrs, defaultSizeOf(this.options))
            setAttributes(tr, video.pos, { ...size, align: alignment, style: null })
          }
          return true
        },

      setYoutubeSize:
        ({ width, height }: { width: number; height?: number }) =>
        ({ state, tr, dispatch }) => {
          const video = selectedVideo(state, this.name)
          if (!video || !(width > 0)) return false

          if (dispatch) {
            const current = resolveSize(video.node.attrs, defaultSizeOf(this.options))
            const ratio = height ? undefined : current.width / current.height
            const size = clampSize(width, height ?? 0, limitsOf(this.options), ratio)
            const align = resolveAlignment(video.node.attrs, this.options.alignment)
            setAttributes(tr, video.pos, { ...size, align, style: null })
          }
          return true
        }
    }
  },

  addNodeView() {
    return ({ node, editor, getPos }) =>
      new YoutubeResizeView({
        node,
        editor,
        getPos,
        options: {
          defaultSize: defaultSizeOf(this.options),
          defaultAlignment: this.options.alignment,
          limits: limitsOf(this.options),
          lockAspectRatio: this.options.lockAspectRatio,
          toolbar: this.options.toolbar
        }
      })
  },

  onBeforeCreate() {
    if (this.options.injectCSS) injectStyles(this.editor.options.injectNonce)
  }
})
