const STYLE_ELEMENT_ID = 'tiptap-youtube-resize-styles'

/**
 * Editor-only styles for the resize node view. They are injected automatically
 * unless `injectCSS: false` is set; in that case include this string yourself.
 *
 * Theme with CSS variables on `.tiptap-youtube-resize` (or any ancestor):
 * `--tyr-accent`, `--tyr-handle-bg`, `--tyr-toolbar-bg`, `--tyr-toolbar-fg`, `--tyr-radius`.
 */
export const youtubeResizeStyles = /* css */ `
.tiptap-youtube-resize {
  --_accent: var(--tyr-accent, #3b82f6);
  --_handle-bg: var(--tyr-handle-bg, #ffffff);
  --_toolbar-bg: var(--tyr-toolbar-bg, rgba(17, 24, 39, 0.92));
  --_toolbar-fg: var(--tyr-toolbar-fg, #f9fafb);
  --_radius: var(--tyr-radius, 8px);
  display: block;
  position: relative;
  line-height: 0;
}

.tiptap-youtube-resize__frame {
  position: relative;
  display: block;
  max-width: 100%;
  margin-left: 0;
  margin-right: auto;
  border-radius: var(--_radius);
  transition: outline-color 0.15s ease;
  outline: 2px solid transparent;
  outline-offset: 2px;
}

.tiptap-youtube-resize[data-align='center'] > .tiptap-youtube-resize__frame {
  margin-left: auto;
  margin-right: auto;
}

.tiptap-youtube-resize[data-align='right'] > .tiptap-youtube-resize__frame {
  margin-left: auto;
  margin-right: 0;
}

.tiptap-youtube-resize__frame > iframe {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  border-radius: inherit;
}

/* Covers the iframe so the first click selects the node instead of playing the video. */
.tiptap-youtube-resize__shield {
  position: absolute;
  inset: 0;
  display: none;
  cursor: pointer;
  border-radius: inherit;
}

.tiptap-youtube-resize.is-editable:not(.is-selected) .tiptap-youtube-resize__shield,
.tiptap-youtube-resize.is-resizing .tiptap-youtube-resize__shield {
  display: block;
}

.tiptap-youtube-resize.is-resizing .tiptap-youtube-resize__shield {
  cursor: inherit;
}

.tiptap-youtube-resize.is-editable .tiptap-youtube-resize__frame:hover {
  outline-color: color-mix(in srgb, var(--_accent) 45%, transparent);
}

.tiptap-youtube-resize.is-editable.is-selected .tiptap-youtube-resize__frame,
.tiptap-youtube-resize.is-resizing .tiptap-youtube-resize__frame {
  outline-color: var(--_accent);
}

.tiptap-youtube-resize.is-resizing,
.tiptap-youtube-resize.is-resizing * {
  user-select: none;
}

/* Controls: hidden until the video is hovered, focused or selected. */
.tiptap-youtube-resize__handle,
.tiptap-youtube-resize__toolbar,
.tiptap-youtube-resize__size {
  position: absolute;
  z-index: 2;
  visibility: hidden;
  opacity: 0;
  transition:
    opacity 0.15s ease,
    visibility 0.15s ease;
}

.tiptap-youtube-resize.is-editable .tiptap-youtube-resize__frame:hover > :is(.tiptap-youtube-resize__handle, .tiptap-youtube-resize__toolbar),
.tiptap-youtube-resize.is-editable .tiptap-youtube-resize__frame:focus-within > .tiptap-youtube-resize__toolbar,
.tiptap-youtube-resize.is-editable.is-selected :is(.tiptap-youtube-resize__handle, .tiptap-youtube-resize__toolbar),
.tiptap-youtube-resize.is-resizing :is(.tiptap-youtube-resize__handle, .tiptap-youtube-resize__size) {
  visibility: visible;
  opacity: 1;
}

.tiptap-youtube-resize.is-resizing .tiptap-youtube-resize__toolbar {
  visibility: hidden;
  opacity: 0;
}

/* Resize handles */
.tiptap-youtube-resize__handle {
  box-sizing: border-box;
  width: 14px;
  height: 14px;
  background: var(--_handle-bg);
  border: 2px solid var(--_accent);
  border-radius: 50%;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  touch-action: none;
}

/* Larger invisible hit area */
.tiptap-youtube-resize__handle::before {
  content: '';
  position: absolute;
  inset: -8px;
}

.tiptap-youtube-resize__handle--nw { top: -7px; left: -7px; cursor: nwse-resize; }
.tiptap-youtube-resize__handle--ne { top: -7px; right: -7px; cursor: nesw-resize; }
.tiptap-youtube-resize__handle--sw { bottom: -7px; left: -7px; cursor: nesw-resize; }
.tiptap-youtube-resize__handle--se { bottom: -7px; right: -7px; cursor: nwse-resize; }

.tiptap-youtube-resize__handle--w,
.tiptap-youtube-resize__handle--e {
  top: 50%;
  width: 8px;
  height: 36px;
  border-radius: 999px;
  transform: translateY(-50%);
  cursor: ew-resize;
}

.tiptap-youtube-resize__handle--w { left: -4px; }
.tiptap-youtube-resize__handle--e { right: -4px; }

.tiptap-youtube-resize__handle--n,
.tiptap-youtube-resize__handle--s {
  left: 50%;
  width: 36px;
  height: 8px;
  border-radius: 999px;
  transform: translateX(-50%);
  cursor: ns-resize;
}

.tiptap-youtube-resize__handle--n { top: -4px; }
.tiptap-youtube-resize__handle--s { bottom: -4px; }

@media (pointer: coarse) {
  .tiptap-youtube-resize__handle { width: 20px; height: 20px; }
  .tiptap-youtube-resize__handle--nw { top: -10px; left: -10px; }
  .tiptap-youtube-resize__handle--ne { top: -10px; right: -10px; }
  .tiptap-youtube-resize__handle--sw { bottom: -10px; left: -10px; }
  .tiptap-youtube-resize__handle--se { bottom: -10px; right: -10px; }
  .tiptap-youtube-resize__handle--w,
  .tiptap-youtube-resize__handle--e { width: 10px; height: 44px; }
  .tiptap-youtube-resize__handle--n,
  .tiptap-youtube-resize__handle--s { width: 44px; height: 10px; }
}

/* Toolbar */
.tiptap-youtube-resize__toolbar {
  top: 12px;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  line-height: normal;
  background: var(--_toolbar-bg);
  color: var(--_toolbar-fg);
  border-radius: calc(var(--_radius) + 2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  transform: translateX(-50%);
  backdrop-filter: blur(6px);
}

.tiptap-youtube-resize__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  margin: 0;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: var(--_radius);
  cursor: pointer;
  opacity: 0.8;
  transition:
    background-color 0.15s ease,
    opacity 0.15s ease;
}

.tiptap-youtube-resize__button:hover {
  opacity: 1;
  background: rgba(255, 255, 255, 0.14);
}

.tiptap-youtube-resize__button:focus-visible {
  opacity: 1;
  outline: 2px solid var(--_accent);
  outline-offset: 1px;
}

.tiptap-youtube-resize__button[aria-pressed='true'] {
  opacity: 1;
  background: var(--_accent);
}

.tiptap-youtube-resize__separator {
  width: 1px;
  height: 18px;
  margin: 0 3px;
  background: currentColor;
  opacity: 0.25;
}

/* Live size readout while resizing */
.tiptap-youtube-resize__size {
  bottom: 12px;
  left: 50%;
  padding: 3px 8px;
  font: 600 12px/1.4 ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  color: var(--_toolbar-fg);
  background: var(--_toolbar-bg);
  border-radius: 999px;
  transform: translateX(-50%);
  pointer-events: none;
}

/* Read-only editor: never show controls, even before the view has noticed the change. */
.ProseMirror[contenteditable='false'] .tiptap-youtube-resize__handle,
.ProseMirror[contenteditable='false'] .tiptap-youtube-resize__toolbar,
.ProseMirror[contenteditable='false'] .tiptap-youtube-resize__shield {
  display: none;
}

.ProseMirror[contenteditable='false'] .tiptap-youtube-resize__frame {
  outline-color: transparent;
}

@media (prefers-reduced-motion: reduce) {
  .tiptap-youtube-resize *,
  .tiptap-youtube-resize__frame {
    transition: none !important;
  }
}
`

export function injectStyles(nonce?: string): void {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ELEMENT_ID)) return

  const style = document.createElement('style')
  style.id = STYLE_ELEMENT_ID
  if (nonce) style.setAttribute('nonce', nonce)
  style.textContent = youtubeResizeStyles
  document.head.appendChild(style)
}
