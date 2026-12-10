import { useEffect, useState, type FormEvent } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { YoutubeResize } from '@anilkumarthakur/tiptap-extension-resize-youtube'
import './App.css'

const SAMPLE_VIDEO = 'https://youtu.be/VcnROkRhJ34'

export default function App() {
  const [url, setUrl] = useState('')
  const [urlError, setUrlError] = useState('')
  const [editable, setEditable] = useState(true)

  const editor = useEditor({
    extensions: [
      StarterKit,
      // YoutubeResize replaces the Youtube extension and accepts all of its options.
      YoutubeResize.configure({
        controls: true,
        nocookie: true,
        alignment: 'center'
      })
    ],
    content: `
      <h2>Try resizing a YouTube video</h2>
      <p>Hover the video to show its handles, then drag a corner or an edge to resize it.</p>
      <div data-youtube-video><iframe src="https://www.youtube-nocookie.com/embed/VcnROkRhJ34" width="560" height="315"></iframe></div>
      <p>Click the video to select it. Use the toolbar to align it or reset its size.</p>
    `
  })

  useEffect(() => {
    editor?.setEditable(editable)
  }, [editor, editable])

  function insertVideo(src: string) {
    setUrlError('')
    const inserted = editor?.chain().focus().setYoutubeVideo({ src }).run() ?? false
    if (!inserted) setUrlError('That does not look like a YouTube link.')
    return inserted
  }

  function insertFromInput(event: FormEvent) {
    event.preventDefault()
    if (url.trim() && insertVideo(url.trim())) setUrl('')
  }

  return (
    <div className="page">
      <div className="shell">
        <header className="hero">
          <div className="hero__text">
            <h1>YouTube Video Resizer</h1>
            <p className="subtitle">Interactive demo of the Tiptap YouTube Resize Extension</p>
            <span className="stack">React</span>
          </div>

          <div className="hero__actions">
            <button
              className="btn btn--primary"
              type="button"
              onClick={() => insertVideo(SAMPLE_VIDEO)}
            >
              Insert sample video
            </button>
          </div>
        </header>

        <main className="grid">
          <section className="card">
            <div className="card__head">
              <div>
                <h3>Editor</h3>
                <p className="muted">
                  Hover a video, then drag a corner or edge handle to resize it.
                </p>
              </div>

              <label className="toggle">
                <input
                  type="checkbox"
                  checked={editable}
                  onChange={(event) => setEditable(event.target.checked)}
                />
                <span>{editable ? 'Editable' : 'Read-only'}</span>
              </label>
            </div>

            <form className="insert" onSubmit={insertFromInput}>
              <input
                className="insert__input"
                type="url"
                placeholder="Paste a YouTube URL…"
                aria-label="YouTube URL"
                value={url}
                disabled={!editable}
                onChange={(event) => setUrl(event.target.value)}
              />
              <button className="btn" type="submit" disabled={!editable || !url.trim()}>
                Insert
              </button>
            </form>
            {urlError && (
              <p className="error" role="alert">
                {urlError}
              </p>
            )}

            <div className="editorWrap">
              <EditorContent editor={editor} className="editor" />
            </div>
          </section>

          <aside className="card card--side">
            <div className="card__head">
              <h3>Tips</h3>
            </div>

            <ul className="tips">
              <li>Hover a video to show its resize handles and toolbar.</li>
              <li>Drag a left or right edge to change only the width.</li>
              <li>Drag a top or bottom edge to change only the height.</li>
              <li>Drag a corner to resize while keeping the aspect ratio.</li>
              <li>
                Hold <kbd>Shift</kbd> to invert this: edges keep the ratio, corners go free.
              </li>
              <li>
                Press <kbd>Esc</kbd> mid-drag to cancel.
              </li>
              <li>Click once to select the video (drag it to move it), click again to play it.</li>
              <li>Use the toolbar to align left, center or right, or to reset the size.</li>
            </ul>

            <div className="divider"></div>

            <p className="muted small">
              Pasting a YouTube link straight into the editor also embeds it. Switch to{' '}
              <strong>Read-only</strong> to see how saved content renders.
            </p>
          </aside>
        </main>
      </div>
    </div>
  )
}
