export type YoutubeAlignment = 'left' | 'center' | 'right'

export const ALIGNMENTS: readonly YoutubeAlignment[] = ['left', 'center', 'right']

export interface VideoSize {
  width: number
  height: number
}

export interface SizeLimits {
  minWidth: number
  minHeight: number
  maxWidth: number
  maxHeight: number
}

/** Parses an inline style string (`"width: 10px; margin: 0 auto"`) into a property map. */
export function parseInlineStyle(style: unknown): Record<string, string> {
  const result: Record<string, string> = {}
  if (typeof style !== 'string') return result

  for (const declaration of style.split(';')) {
    const index = declaration.indexOf(':')
    if (index === -1) continue
    const property = declaration.slice(0, index).trim().toLowerCase()
    const value = declaration.slice(index + 1).trim()
    if (property && value) result[property] = value
  }

  return result
}

/** Returns a positive pixel number for `"640"`, `"640px"` or `640`, otherwise `null`. */
export function toPixels(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) && value > 0 ? value : null
  if (typeof value !== 'string') return null

  const match = /^\s*(\d+(?:\.\d+)?)\s*(px)?\s*$/i.exec(value)
  if (!match) return null

  const number = Number(match[1])
  return number > 0 ? number : null
}

export function isAlignment(value: unknown): value is YoutubeAlignment {
  return typeof value === 'string' && (ALIGNMENTS as readonly string[]).includes(value)
}

/**
 * Reads the alignment that older versions of this extension stored as a CSS
 * margin (`margin: 0 auto` = center, `0 auto 0 0` = left, `0 0 0 auto` = right).
 */
export function alignmentFromStyle(style: Record<string, string>): YoutubeAlignment | null {
  let left = style['margin-left']
  let right = style['margin-right']

  if (style.margin) {
    const parts = style.margin.split(/\s+/)
    // margin shorthand: 1 value = all, 2 = vertical horizontal, 3 = top horizontal bottom, 4 = top right bottom left
    right = parts[1] ?? parts[0]
    left = parts[3] ?? right
  }

  const leftAuto = left === 'auto'
  const rightAuto = right === 'auto'

  if (leftAuto && rightAuto) return 'center'
  if (leftAuto) return 'right'
  if (rightAuto) return 'left'
  return null
}

/**
 * Resolves the size of a video node. Documents saved by older versions keep the
 * size in a legacy `style` attribute, which takes precedence when present.
 */
export function resolveSize(attrs: Record<string, unknown>, fallback: VideoSize): VideoSize {
  const legacy = parseInlineStyle(attrs.style)

  return {
    width: Math.round(toPixels(legacy.width) ?? toPixels(attrs.width) ?? fallback.width),
    height: Math.round(toPixels(legacy.height) ?? toPixels(attrs.height) ?? fallback.height)
  }
}

export function resolveAlignment(
  attrs: Record<string, unknown>,
  fallback: YoutubeAlignment
): YoutubeAlignment {
  if (isAlignment(attrs.align)) return attrs.align
  return alignmentFromStyle(parseInlineStyle(attrs.style)) ?? fallback
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

/**
 * Clamps a size to the limits. When `ratio` is given the aspect ratio is kept,
 * so the width range is narrowed to what the height limits allow.
 */
export function clampSize(width: number, height: number, limits: SizeLimits, ratio?: number) {
  if (!ratio) {
    return {
      width: Math.round(clamp(width, limits.minWidth, limits.maxWidth)),
      height: Math.round(clamp(height, limits.minHeight, limits.maxHeight))
    }
  }

  const minWidth = Math.max(limits.minWidth, limits.minHeight * ratio)
  const maxWidth = Math.min(limits.maxWidth, limits.maxHeight * ratio)
  const clampedWidth = clamp(width, Math.min(minWidth, maxWidth), maxWidth)

  return {
    width: Math.round(clampedWidth),
    height: Math.round(clampedWidth / ratio)
  }
}

const MARGINS: Record<YoutubeAlignment, [string, string]> = {
  left: ['0', 'auto'],
  center: ['auto', 'auto'],
  right: ['auto', '0']
}

/**
 * Inline style written to the iframe in `editor.getHTML()`. It keeps the video
 * responsive (never wider than its container, height follows the aspect ratio)
 * and aligned without needing any stylesheet on the page that renders it.
 */
export function iframeStyle({ width, height }: VideoSize, align: YoutubeAlignment): string {
  const [left, right] = MARGINS[align]

  return [
    'display: block',
    `width: ${width}px`,
    'max-width: 100%',
    'height: auto',
    `aspect-ratio: ${width} / ${height}`,
    `margin-left: ${left}`,
    `margin-right: ${right}`
  ].join('; ')
}
