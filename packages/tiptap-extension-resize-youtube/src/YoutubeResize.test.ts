import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { NodeSelection } from '@tiptap/pm/state'
import { afterEach, describe, expect, it } from 'vitest'
import { YoutubeResize, type YoutubeResizeOptions } from './index'
import { alignmentFromStyle, clampSize, parseInlineStyle } from './utils'

const VIDEO = 'https://www.youtube.com/watch?v=LitG4iAs_C0'

let editor: Editor | null = null

function createEditor(content: string | object, options: Partial<YoutubeResizeOptions> = {}) {
  editor = new Editor({
    element: document.createElement('div'),
    extensions: [Document, Paragraph, Text, YoutubeResize.configure(options)],
    content
  })
  return editor
}

function videoAttrs(e: Editor) {
  let attrs: Record<string, unknown> = {}
  e.state.doc.descendants((node) => {
    if (node.type.name === 'youtube') attrs = node.attrs
  })
  return attrs
}

function selectVideo(e: Editor) {
  let pos = -1
  e.state.doc.descendants((node, p) => {
    if (node.type.name === 'youtube') pos = p
  })
  e.view.dispatch(e.state.tr.setSelection(NodeSelection.create(e.state.doc, pos)))
}

afterEach(() => {
  editor?.destroy()
  editor = null
})

describe('utils', () => {
  it('parses inline styles', () => {
    expect(parseInlineStyle('width: 700px; margin: 0px auto;')).toEqual({
      width: '700px',
      margin: '0px auto'
    })
  })

  it('reads legacy margin alignment', () => {
    expect(alignmentFromStyle({ margin: '0 auto' })).toBe('center')
    expect(alignmentFromStyle({ margin: '0 auto 0 0' })).toBe('left')
    expect(alignmentFromStyle({ margin: '0px 0px 0px auto' })).toBe('right')
    expect(alignmentFromStyle({})).toBeNull()
  })

  it('clamps while keeping the aspect ratio', () => {
    const limits = { minWidth: 200, minHeight: 112, maxWidth: 800, maxHeight: Infinity }
    expect(clampSize(1200, 0, limits, 16 / 9)).toEqual({ width: 800, height: 450 })
    expect(clampSize(50, 0, limits, 16 / 9)).toEqual({ width: 200, height: 113 })
  })
})

describe('YoutubeResize', () => {
  it('renders a responsive, aligned embed in getHTML()', () => {
    const e = createEditor({
      type: 'doc',
      content: [
        { type: 'youtube', attrs: { src: VIDEO, width: 480, height: 270, align: 'center' } }
      ]
    })
    const html = e.getHTML()

    expect(html).toContain('src="https://www.youtube.com/embed/LitG4iAs_C0')
    expect(html).toContain('width="480"')
    expect(html).toContain('data-align="center"')
    expect(html).toContain('aspect-ratio: 480 / 270')
    expect(html).toContain('max-width: 100%')
  })

  it('round-trips its own HTML', () => {
    const first = createEditor('').commands
    first.setContent({
      type: 'doc',
      content: [{ type: 'youtube', attrs: { src: VIDEO, width: 500, height: 300, align: 'right' } }]
    })
    const html = editor!.getHTML()
    editor!.destroy()

    const e = createEditor(html)
    expect(videoAttrs(e)).toMatchObject({ width: 500, height: 300, align: 'right' })
  })

  it('reads HTML saved by older versions (size and margin in style)', () => {
    const e = createEditor(
      `<div data-youtube-video><iframe src="https://www.youtube.com/embed/LitG4iAs_C0" width="640" height="480" style="width: 700px; height: 394px; display: block; margin: 0px auto;"></iframe></div>`
    )
    expect(videoAttrs(e)).toMatchObject({ width: 700, height: 394, align: 'center' })
  })

  it('reads JSON saved by older versions and migrates it on the next edit', () => {
    const e = createEditor({
      type: 'doc',
      content: [
        {
          type: 'youtube',
          attrs: { src: VIDEO, width: 640, height: 480, style: 'width: 560px; height: 315px;' }
        }
      ]
    })
    expect(e.getHTML()).toContain('width="560"')

    selectVideo(e)
    expect(e.commands.setYoutubeAlignment('right')).toBe(true)
    expect(videoAttrs(e)).toMatchObject({ width: 560, height: 315, align: 'right', style: null })
  })

  it('setYoutubeSize keeps the aspect ratio and respects limits', () => {
    const e = createEditor(
      {
        type: 'doc',
        content: [
          { type: 'paragraph', content: [{ type: 'text', text: 'Intro' }] },
          { type: 'youtube', attrs: { src: VIDEO, width: 640, height: 360 } }
        ]
      },
      { maxWidth: 900 }
    )

    expect(e.commands.setYoutubeSize({ width: 320 })).toBe(false) // nothing selected

    selectVideo(e)
    e.commands.setYoutubeSize({ width: 320 })
    expect(videoAttrs(e)).toMatchObject({ width: 320, height: 180 })

    e.commands.setYoutubeSize({ width: 5000 })
    expect(videoAttrs(e)).toMatchObject({ width: 900, height: 506 })

    expect(e.state.selection).toBeInstanceOf(NodeSelection)
  })

  it('does not reload the iframe when the video is resized or aligned', () => {
    const e = createEditor({
      type: 'doc',
      content: [{ type: 'youtube', attrs: { src: VIDEO, width: 640, height: 360 } }]
    })
    const iframe = e.view.dom.querySelector('iframe')!

    expect(iframe.getAttribute('src')).toContain('youtube.com/embed/LitG4iAs_C0')

    selectVideo(e)
    e.chain().setYoutubeSize({ width: 400 }).setYoutubeAlignment('center').run()

    expect(e.view.dom.querySelector('iframe')).toBe(iframe)
    const wrapper = e.view.dom.querySelector<HTMLElement>('.tiptap-youtube-resize')!
    expect(wrapper.dataset.align).toBe('center')
    expect(wrapper.querySelector<HTMLElement>('.tiptap-youtube-resize__frame')!.style.width).toBe(
      '400px'
    )
  })

  it('shows controls only while editable', () => {
    const e = createEditor({
      type: 'doc',
      content: [{ type: 'youtube', attrs: { src: VIDEO } }]
    })
    const wrapper = e.view.dom.querySelector('.tiptap-youtube-resize')!

    expect(wrapper.classList.contains('is-editable')).toBe(true)
    expect(wrapper.querySelectorAll('.tiptap-youtube-resize__handle')).toHaveLength(8)
    expect(wrapper.querySelector('[role="toolbar"]')).not.toBeNull()

    e.setEditable(false)
    expect(wrapper.classList.contains('is-editable')).toBe(false)
  })

  it('hides controls after setEditable(false, false), which emits no update', () => {
    const e = createEditor({
      type: 'doc',
      content: [{ type: 'youtube', attrs: { src: VIDEO } }]
    })
    const wrapper = e.view.dom.querySelector('.tiptap-youtube-resize')!
    e.setEditable(false, false)
    wrapper
      .querySelector('.tiptap-youtube-resize__frame')!
      .dispatchEvent(new PointerEvent('pointerenter'))
    expect(wrapper.classList.contains('is-editable')).toBe(false)
  })

  it('aligns from the toolbar', () => {
    const e = createEditor({
      type: 'doc',
      content: [{ type: 'youtube', attrs: { src: VIDEO } }]
    })
    const button = e.view.dom.querySelector<HTMLButtonElement>('[aria-label="Align right"]')!
    button.click()

    expect(videoAttrs(e).align).toBe('right')
    expect(button.getAttribute('aria-pressed')).toBe('true')
  })

  describe('dragging handles', () => {
    function drag(e: Editor, direction: string, dx: number, dy: number, shiftKey = false) {
      const handle = e.view.dom.querySelector<HTMLElement>(
        `.tiptap-youtube-resize__handle--${direction}`
      )!
      const init = { pointerId: 1, button: 0, bubbles: true }
      handle.dispatchEvent(new PointerEvent('pointerdown', { ...init, clientX: 100, clientY: 100 }))
      handle.dispatchEvent(
        new PointerEvent('pointermove', {
          ...init,
          clientX: 100 + dx,
          clientY: 100 + dy,
          shiftKey
        })
      )
      handle.dispatchEvent(
        new PointerEvent('pointerup', { ...init, clientX: 100 + dx, clientY: 100 + dy })
      )
    }

    const doc = {
      type: 'doc',
      content: [{ type: 'youtube', attrs: { src: VIDEO, width: 640, height: 360 } }]
    }

    it('bottom handle changes only the height', () => {
      const e = createEditor(doc)
      drag(e, 's', 40, 90)
      expect(videoAttrs(e)).toMatchObject({ width: 640, height: 450 })
    })

    it('top handle grows the height when dragged up', () => {
      const e = createEditor(doc)
      drag(e, 'n', 0, -45)
      expect(videoAttrs(e)).toMatchObject({ width: 640, height: 405 })
    })

    it('side handle changes only the width', () => {
      const e = createEditor(doc)
      drag(e, 'e', 60, 90)
      expect(videoAttrs(e)).toMatchObject({ width: 700, height: 360 })
    })

    it('corner handle keeps the aspect ratio', () => {
      const e = createEditor(doc)
      drag(e, 'se', 80, 0)
      expect(videoAttrs(e)).toMatchObject({ width: 720, height: 405 })
    })

    it('Shift + edge keeps the aspect ratio', () => {
      const e = createEditor(doc)
      drag(e, 's', 0, 90, true)
      expect(videoAttrs(e)).toMatchObject({ width: 800, height: 450 })
    })

    it('Shift + corner resizes freely', () => {
      const e = createEditor(doc)
      drag(e, 'se', 80, 20, true)
      expect(videoAttrs(e)).toMatchObject({ width: 720, height: 380 })
    })

    it('corners resize freely when lockAspectRatio is false', () => {
      const e = createEditor(doc, { lockAspectRatio: false })
      drag(e, 'se', 80, 20)
      expect(videoAttrs(e)).toMatchObject({ width: 720, height: 380 })
    })

    it('vertical resize respects minHeight', () => {
      const e = createEditor(doc, { minHeight: 150 })
      drag(e, 's', 0, -1000)
      expect(videoAttrs(e)).toMatchObject({ width: 640, height: 150 })
    })
  })
})
