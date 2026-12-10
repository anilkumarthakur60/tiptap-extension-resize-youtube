import type { Editor } from '@tiptap/core'
import { DOMSerializer, type Node as ProseMirrorNode } from '@tiptap/pm/model'
import { NodeSelection } from '@tiptap/pm/state'
import type { NodeView } from '@tiptap/pm/view'
import { icons } from './icons'
import {
  clampSize,
  resolveAlignment,
  resolveSize,
  type SizeLimits,
  type VideoSize,
  type YoutubeAlignment
} from './utils'

type Direction = 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'w' | 'e'

const DIRECTIONS: Direction[] = ['nw', 'ne', 'sw', 'se', 'n', 's', 'w', 'e']

const ALIGN_BUTTONS: { align: YoutubeAlignment; label: string; icon: string }[] = [
  { align: 'left', label: 'Align left', icon: icons.alignLeft },
  { align: 'center', label: 'Align center', icon: icons.alignCenter },
  { align: 'right', label: 'Align right', icon: icons.alignRight }
]

const CLASS = 'tiptap-youtube-resize'

export interface YoutubeResizeViewOptions {
  defaultSize: VideoSize
  defaultAlignment: YoutubeAlignment
  limits: SizeLimits
  lockAspectRatio: boolean
  toolbar: boolean
}

interface DragState {
  direction: Direction
  handle: HTMLElement
  pointerId: number
  startX: number
  startY: number
  startWidth: number
  startHeight: number
  ratio: number
  limits: SizeLimits
  width: number
  height: number
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string) {
  const el = document.createElement(tag)
  el.className = className
  return el
}

export class YoutubeResizeView implements NodeView {
  dom: HTMLElement

  private node: ProseMirrorNode
  private readonly editor: Editor
  private readonly getPos: () => number | undefined
  private readonly options: YoutubeResizeViewOptions

  private readonly frame: HTMLElement
  private readonly iframe: HTMLIFrameElement
  private readonly sizeLabel: HTMLElement
  private readonly alignButtons = new Map<YoutubeAlignment, HTMLButtonElement>()
  private drag: DragState | null = null

  constructor(props: {
    node: ProseMirrorNode
    editor: Editor
    getPos: () => number | undefined
    options: YoutubeResizeViewOptions
  }) {
    this.node = props.node
    this.editor = props.editor
    this.getPos = props.getPos
    this.options = props.options

    this.dom = element('div', CLASS)
    this.dom.setAttribute('data-youtube-video', '')
    this.dom.contentEditable = 'false'

    this.frame = element('div', `${CLASS}__frame`)
    this.iframe = this.renderIframe(this.node) ?? document.createElement('iframe')
    this.iframe.removeAttribute('style')
    this.iframe.removeAttribute('data-align')
    if (!this.iframe.title) this.iframe.title = 'YouTube video player'

    const shield = element('div', `${CLASS}__shield`)
    shield.addEventListener('click', this.onShieldClick)

    this.sizeLabel = element('div', `${CLASS}__size`)
    this.sizeLabel.setAttribute('aria-hidden', 'true')

    this.frame.append(this.iframe, shield, this.sizeLabel)

    for (const direction of DIRECTIONS) {
      const handle = element('div', `${CLASS}__handle ${CLASS}__handle--${direction}`)
      handle.dataset.direction = direction
      handle.setAttribute('aria-hidden', 'true')
      handle.addEventListener('pointerdown', this.onPointerDown)
      this.frame.append(handle)
    }

    if (this.options.toolbar) this.frame.append(this.createToolbar())

    // setEditable(value, false) emits no 'update' event, so also re-check on hover.
    this.frame.addEventListener('pointerenter', this.syncEditable)

    this.dom.append(this.frame)
    this.applyLayout()
    this.syncEditable()
    this.editor.on('update', this.syncEditable)
  }

  // ---------------------------------------------------------------------------
  // ProseMirror NodeView interface
  // ---------------------------------------------------------------------------

  update(node: ProseMirrorNode): boolean {
    if (node.type !== this.node.type) return false

    const previous = this.node
    this.node = node

    // Only touch the iframe when the video itself changed, so resizing or
    // aligning never reloads (and restarts) the player.
    if (previous.attrs.src !== node.attrs.src || previous.attrs.start !== node.attrs.start) {
      const src = this.renderIframe(node)?.getAttribute('src')
      if (src && src !== this.iframe.getAttribute('src')) this.iframe.setAttribute('src', src)
    }

    if (!this.drag) this.applyLayout()
    return true
  }

  selectNode(): void {
    this.syncEditable()
    this.dom.classList.add('is-selected')
  }

  deselectNode(): void {
    this.dom.classList.remove('is-selected')
  }

  stopEvent(event: Event): boolean {
    if (this.drag) return true
    const target = event.target as HTMLElement | null
    return !!target?.closest?.(`.${CLASS}__toolbar, .${CLASS}__handle`)
  }

  ignoreMutation(): boolean {
    // The view manages its own DOM; never let ProseMirror re-render it because of that.
    return true
  }

  destroy(): void {
    this.endResize(false)
    this.editor.off('update', this.syncEditable)
  }

  // ---------------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------------

  /** Renders the iframe through the node's own `renderHTML`, so the embed URL and options match `getHTML()`. */
  private renderIframe(node: ProseMirrorNode): HTMLIFrameElement | null {
    const toDOM = node.type.spec.toDOM
    if (!toDOM) return null

    const { dom } = DOMSerializer.renderSpec(document, toDOM(node))
    if (dom.nodeName === 'IFRAME') return dom as HTMLIFrameElement
    return (dom as HTMLElement).querySelector?.('iframe') ?? null
  }

  private createToolbar(): HTMLElement {
    const toolbar = element('div', `${CLASS}__toolbar`)
    toolbar.setAttribute('role', 'toolbar')
    toolbar.setAttribute('aria-label', 'Video options')

    const button = (label: string, icon: string, onClick: () => void) => {
      const el = element('button', `${CLASS}__button`)
      el.type = 'button'
      el.title = label
      el.setAttribute('aria-label', label)
      el.innerHTML = icon
      // Keep the editor selection and focus where they are.
      el.addEventListener('mousedown', (event) => event.preventDefault())
      el.addEventListener('click', (event) => {
        event.preventDefault()
        onClick()
      })
      return el
    }

    for (const { align, label, icon } of ALIGN_BUTTONS) {
      const el = button(label, icon, () => this.commit({ align }))
      el.setAttribute('aria-pressed', 'false')
      this.alignButtons.set(align, el)
      toolbar.append(el)
    }

    toolbar.append(element('span', `${CLASS}__separator`))
    toolbar.append(
      button('Reset size', icons.reset, () =>
        this.commit({
          width: this.options.defaultSize.width,
          height: this.options.defaultSize.height
        })
      )
    )

    return toolbar
  }

  private currentSize(): VideoSize {
    return resolveSize(this.node.attrs, this.options.defaultSize)
  }

  private currentAlignment(): YoutubeAlignment {
    return resolveAlignment(this.node.attrs, this.options.defaultAlignment)
  }

  private applyLayout(size: VideoSize = this.currentSize()): void {
    const align = this.currentAlignment()

    this.frame.style.width = `${size.width}px`
    this.frame.style.aspectRatio = `${size.width} / ${size.height}`
    this.dom.dataset.align = align

    for (const [value, button] of this.alignButtons) {
      button.setAttribute('aria-pressed', String(value === align))
    }
  }

  private syncEditable = (): void => {
    this.dom.classList.toggle('is-editable', this.editor.isEditable)
  }

  // ---------------------------------------------------------------------------
  // Editing
  // ---------------------------------------------------------------------------

  private onShieldClick = (): void => {
    const pos = this.getPos()
    if (!this.editor.isEditable || typeof pos !== 'number') return

    const { state } = this.editor.view
    if (state.selection instanceof NodeSelection && state.selection.from === pos) return
    this.editor.view.dispatch(state.tr.setSelection(NodeSelection.create(state.doc, pos)))
  }

  /**
   * Writes size/alignment to the document in one transaction and keeps the
   * video selected. The legacy `style` attribute is migrated away on first edit.
   */
  private commit(changes: Partial<VideoSize & { align: YoutubeAlignment }>): void {
    const pos = this.getPos()
    if (!this.editor.isEditable || typeof pos !== 'number') return

    const next: Record<string, unknown> = {
      ...this.currentSize(),
      align: this.currentAlignment(),
      ...changes,
      style: null
    }

    const { state } = this.editor.view
    const tr = state.tr
    for (const [key, value] of Object.entries(next)) {
      if (key in this.node.attrs && this.node.attrs[key] !== value) {
        tr.setNodeAttribute(pos, key, value)
      }
    }

    tr.setSelection(NodeSelection.create(tr.doc, pos))
    this.editor.view.dispatch(tr)
    this.editor.view.focus()
  }

  private onPointerDown = (event: PointerEvent): void => {
    if (!this.editor.isEditable || event.button !== 0 || this.drag) return

    event.preventDefault()
    event.stopPropagation()

    const handle = event.currentTarget as HTMLElement
    const rect = this.frame.getBoundingClientRect()
    const available = this.dom.getBoundingClientRect().width
    const { width, height } = rect.width > 0 && rect.height > 0 ? rect : this.currentSize()

    this.drag = {
      direction: handle.dataset.direction as Direction,
      handle,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startWidth: width,
      startHeight: height,
      ratio: width / height,
      limits: {
        ...this.options.limits,
        maxWidth: Math.min(this.options.limits.maxWidth, available > 0 ? available : Infinity)
      },
      width: Math.round(width),
      height: Math.round(height)
    }

    // Pointer capture keeps move events coming even when the pointer passes
    // over the iframe, which would otherwise swallow them.
    handle.setPointerCapture?.(event.pointerId)
    handle.addEventListener('pointermove', this.onPointerMove)
    handle.addEventListener('pointerup', this.onPointerUp)
    handle.addEventListener('pointercancel', this.onPointerCancel)
    handle.addEventListener('lostpointercapture', this.onLostCapture)
    document.addEventListener('keydown', this.onKeyDown, true)

    this.dom.classList.add('is-resizing')
    this.updateSizeLabel()
  }

  private onPointerMove = (event: PointerEvent): void => {
    const drag = this.drag
    if (!drag || event.pointerId !== drag.pointerId) return

    const { direction, ratio, startWidth, startHeight } = drag
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY

    const movesX = /[we]/.test(direction)
    const movesY = /[ns]/.test(direction)
    const horizontal = direction.includes('w') ? -1 : 1
    const vertical = direction.includes('n') ? -1 : 1
    // A centered video grows on both sides, so the pointer covers half the width change.
    const factor = this.currentAlignment() === 'center' ? 2 : 1
    // Edges change one dimension; corners keep the aspect ratio (when
    // lockAspectRatio is on). Shift inverts either behaviour.
    const isCorner = movesX && movesY
    const keepRatio = (isCorner && this.options.lockAspectRatio) !== event.shiftKey

    const deltaWidth = movesX ? horizontal * dx * factor : 0
    const deltaHeight = movesY ? vertical * dy : 0

    let next: VideoSize

    if (keepRatio) {
      // Follow whichever axis the pointer moved further along (in width units).
      const fromY = deltaHeight * ratio
      const delta = Math.abs(fromY) > Math.abs(deltaWidth) ? fromY : deltaWidth
      next = clampSize(startWidth + delta, 0, drag.limits, ratio)
    } else {
      next = clampSize(startWidth + deltaWidth, startHeight + deltaHeight, drag.limits)
    }

    drag.width = next.width
    drag.height = next.height
    this.applyLayout(next)
    this.updateSizeLabel()
  }

  private onPointerUp = (event: PointerEvent): void => {
    if (this.drag && event.pointerId === this.drag.pointerId) this.endResize(true)
  }

  private onPointerCancel = (): void => this.endResize(false)

  // Capture can be lost without a pointerup (e.g. the window loses focus):
  // keep the size reached so far instead of leaving the drag stuck.
  private onLostCapture = (): void => this.endResize(true)

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.drag) {
      event.preventDefault()
      event.stopPropagation()
      this.endResize(false)
    }
  }

  private endResize(commit: boolean): void {
    const drag = this.drag
    if (!drag) return
    this.drag = null

    const { handle, pointerId } = drag
    handle.removeEventListener('pointermove', this.onPointerMove)
    handle.removeEventListener('pointerup', this.onPointerUp)
    handle.removeEventListener('pointercancel', this.onPointerCancel)
    handle.removeEventListener('lostpointercapture', this.onLostCapture)
    document.removeEventListener('keydown', this.onKeyDown, true)
    if (handle.hasPointerCapture?.(pointerId)) handle.releasePointerCapture(pointerId)
    this.dom.classList.remove('is-resizing')

    const size = this.currentSize()
    if (commit && (drag.width !== size.width || drag.height !== size.height)) {
      this.commit({ width: drag.width, height: drag.height })
    } else {
      this.applyLayout()
    }
  }

  private updateSizeLabel(): void {
    if (this.drag) this.sizeLabel.textContent = `${this.drag.width} × ${this.drag.height}`
  }
}
