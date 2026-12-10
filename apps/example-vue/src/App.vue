<script setup lang="ts">
import { ref, watch } from 'vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { YoutubeResize } from '@anilkumarthakur/tiptap-extension-resize-youtube'

const SAMPLE_VIDEO = 'https://youtu.be/VcnROkRhJ34'

const url = ref('')
const urlError = ref('')
const editable = ref(true)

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

watch(editable, (value) => editor.value?.setEditable(value))

function insertVideo(src: string) {
  urlError.value = ''
  const inserted = editor.value?.chain().focus().setYoutubeVideo({ src }).run()
  if (!inserted) urlError.value = 'That does not look like a YouTube link.'
  return inserted
}

function insertFromInput() {
  if (url.value.trim() && insertVideo(url.value.trim())) url.value = ''
}
</script>

<template>
  <div class="page">
    <div class="shell">
      <header class="hero">
        <div class="hero__text">
          <h1>YouTube Video Resizer</h1>
          <p class="subtitle">Interactive demo of the Tiptap YouTube Resize Extension</p>
          <span class="stack">Vue 3</span>
        </div>

        <div class="hero__actions">
          <button class="btn btn--primary" type="button" @click="insertVideo(SAMPLE_VIDEO)">
            Insert sample video
          </button>
        </div>
      </header>

      <main class="grid">
        <section class="card">
          <div class="card__head">
            <div>
              <h3>Editor</h3>
              <p class="muted">Hover a video, then drag a corner or edge handle to resize it.</p>
            </div>

            <label class="toggle">
              <input v-model="editable" type="checkbox" />
              <span>{{ editable ? 'Editable' : 'Read-only' }}</span>
            </label>
          </div>

          <form class="insert" @submit.prevent="insertFromInput">
            <input
              v-model="url"
              class="insert__input"
              type="url"
              placeholder="Paste a YouTube URL…"
              aria-label="YouTube URL"
              :disabled="!editable"
            />
            <button class="btn" type="submit" :disabled="!editable || !url.trim()">Insert</button>
          </form>
          <p v-if="urlError" class="error" role="alert">{{ urlError }}</p>

          <div class="editorWrap">
            <EditorContent :editor="editor" class="editor" />
          </div>
        </section>

        <aside class="card card--side">
          <div class="card__head">
            <h3>Tips</h3>
          </div>

          <ul class="tips">
            <li>Hover a video to show its resize handles and toolbar.</li>
            <li>Drag a left or right edge to change only the width.</li>
            <li>Drag a top or bottom edge to change only the height.</li>
            <li>Drag a corner to resize while keeping the aspect ratio.</li>
            <li>Hold <kbd>Shift</kbd> to invert this: edges keep the ratio, corners go free.</li>
            <li>Press <kbd>Esc</kbd> mid-drag to cancel.</li>
            <li>Click once to select the video (drag it to move it), click again to play it.</li>
            <li>Use the toolbar to align left, center or right, or to reset the size.</li>
          </ul>

          <div class="divider"></div>

          <p class="muted small">
            Pasting a YouTube link straight into the editor also embeds it. Switch to
            <strong>Read-only</strong> to see how saved content renders.
          </p>
        </aside>
      </main>
    </div>
  </div>
</template>

<style scoped>
/* ---- Page background ---- */
.page {
  min-height: 100vh;
  padding: 32px 16px;
  background:
    radial-gradient(1200px 600px at 20% 0%, rgba(99, 102, 241, 0.18), transparent 60%),
    radial-gradient(900px 500px at 90% 10%, rgba(16, 185, 129, 0.14), transparent 55%),
    radial-gradient(800px 500px at 40% 100%, rgba(236, 72, 153, 0.12), transparent 60%), #0b1020;
  color: #e5e7eb;
  font-family:
    ui-sans-serif,
    system-ui,
    -apple-system,
    Segoe UI,
    Roboto,
    Helvetica,
    Arial,
    'Apple Color Emoji',
    'Segoe UI Emoji';
}

.shell {
  max-width: 1100px;
  margin: 0 auto;
}

/* ---- Header ---- */
.hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding: 24px;
  border-radius: 18px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.04));
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.35);
}

.hero h1 {
  margin: 0;
  font-size: 28px;
  letter-spacing: 0.2px;
}

.subtitle {
  margin: 8px 0 0;
  color: rgba(229, 231, 235, 0.8);
  line-height: 1.4;
}

.hero__actions {
  display: flex;
  gap: 10px;
}

/* ---- Grid ---- */
.grid {
  margin-top: 18px;
  display: grid;
  grid-template-columns: 1.7fr 0.9fr;
  gap: 16px;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: 1fr;
  }
  .hero {
    align-items: flex-start;
    flex-direction: column;
  }
}

/* ---- Cards ---- */
.card {
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.25);
  overflow: hidden;
}

.card__head {
  padding: 16px 16px 12px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
}

.card__head h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
}

.muted {
  margin: 6px 0 0;
  color: rgba(229, 231, 235, 0.75);
  font-size: 13px;
}

.small {
  font-size: 12px;
}

/* ---- Buttons ---- */
.btn {
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: #e5e7eb;
  padding: 10px 12px;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition:
    transform 0.08s ease,
    background 0.15s ease,
    border-color 0.15s ease;
}

.btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.22);
}

.btn:active {
  transform: translateY(1px);
}

.btn--primary {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.95), rgba(59, 130, 246, 0.92));
  border-color: rgba(99, 102, 241, 0.65);
}

/* ---- Editor ---- */
.editorWrap {
  padding: 16px;
}

.editor {
  min-height: 340px;
  border-radius: 14px;
  padding: 14px 14px;
  background: rgba(3, 7, 18, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

/* Tiptap adds ProseMirror class internally */
.editor :deep(.ProseMirror) {
  outline: none;
  min-height: 310px;
  line-height: 1.6;
  color: #f3f4f6;
}

.editor :deep(.ProseMirror p) {
  margin: 0 0 12px;
}

.editor :deep(.ProseMirror h2) {
  margin: 0 0 10px;
  font-size: 20px;
}

.editor :deep(.ProseMirror a) {
  color: #93c5fd;
  text-decoration: underline;
}

/* ---- Insert form ---- */
.insert {
  display: flex;
  gap: 8px;
  padding: 16px 16px 0;
}

.insert__input {
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(3, 7, 18, 0.55);
  color: inherit;
  font: inherit;
}

.insert__input:focus {
  outline: 2px solid rgba(99, 102, 241, 0.8);
  outline-offset: 1px;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.error {
  margin: 8px 16px 0;
  color: #fca5a5;
  font-size: 13px;
}

/* ---- Editable toggle ---- */
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  cursor: pointer;
  user-select: none;
}

kbd {
  padding: 1px 6px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
  font-size: 12px;
}

/* Theme the extension's controls */
.editor :deep(.tiptap-youtube-resize) {
  --tyr-accent: #6366f1;
  margin: 16px 0;
}

/* ---- Sidebar tips ---- */
.tips {
  margin: 10px 16px 16px;
  padding-left: 18px;
  color: rgba(229, 231, 235, 0.85);
  font-size: 13px;
  line-height: 1.6;
}

.divider {
  height: 1px;
  margin: 12px 16px;
  background: rgba(255, 255, 255, 0.1);
}

/* ---- Framework badge ---- */
.stack {
  display: inline-block;
  margin-top: 10px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #dbeafe;
  background: rgba(59, 130, 246, 0.18);
  border: 1px solid rgba(59, 130, 246, 0.35);
}
</style>
