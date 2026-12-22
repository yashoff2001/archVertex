import { Fragment, useMemo } from 'react'

/**
 * Minimal block renderer for the subset of Markdown the CMS stores:
 * `## headings`, blank-line-separated paragraphs, `- lists` and `> quotes`.
 * Deliberately not a full parser — no raw HTML is ever injected.
 */
function parse(text) {
  const blocks = []
  const lines = (text ?? '').replace(/\r\n/g, '\n').split('\n')
  let buffer = []
  let listBuffer = []

  const flushParagraph = () => {
    if (buffer.length) {
      blocks.push({ type: 'p', content: buffer.join(' ') })
      buffer = []
    }
  }
  const flushList = () => {
    if (listBuffer.length) {
      blocks.push({ type: 'ul', items: listBuffer })
      listBuffer = []
    }
  }

  for (const raw of lines) {
    const line = raw.trim()

    if (!line) {
      flushParagraph()
      flushList()
      continue
    }

    const heading = /^(#{2,4})\s+(.*)$/.exec(line)
    if (heading) {
      flushParagraph()
      flushList()
      blocks.push({ type: `h${heading[1].length}`, content: heading[2] })
      continue
    }

    if (/^[-*]\s+/.test(line)) {
      flushParagraph()
      listBuffer.push(line.replace(/^[-*]\s+/, ''))
      continue
    }

    if (line.startsWith('> ')) {
      flushParagraph()
      flushList()
      blocks.push({ type: 'quote', content: line.slice(2) })
      continue
    }

    flushList()
    buffer.push(line)
  }

  flushParagraph()
  flushList()
  return blocks
}

/** Renders `**bold**` and `*italic*` inside a line of text. */
function Inline({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold text-ink-900">{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={i}>{part.slice(1, -1)}</em>
    }
    return <Fragment key={i}>{part}</Fragment>
  })
}

export function Prose({ text, className = '', size = 'base' }) {
  const blocks = useMemo(() => parse(text), [text])
  const bodySize = size === 'lg' ? 'text-lg leading-[1.75]' : 'text-base leading-[1.8]'

  if (!blocks.length) return null

  return (
    <div className={`flex flex-col gap-6 ${className}`}>
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'h2':
            return (
              <h2 key={i} className="display mt-6 text-[1.75rem] sm:text-[2rem]">
                <Inline text={b.content} />
              </h2>
            )
          case 'h3':
            return (
              <h3 key={i} className="display mt-4 text-[1.375rem]">
                <Inline text={b.content} />
              </h3>
            )
          case 'h4':
            return (
              <h4 key={i} className="mt-2 font-sans text-base font-semibold tracking-[-0.01em] text-ink-900">
                <Inline text={b.content} />
              </h4>
            )
          case 'ul':
            return (
              <ul key={i} className={`flex flex-col gap-2.5 pl-1 ${bodySize} text-ink-500`}>
                {b.items.map((item, j) => (
                  <li key={j} className="flex gap-3">
                    <span aria-hidden className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-clay-500" />
                    <span><Inline text={item} /></span>
                  </li>
                ))}
              </ul>
            )
          case 'quote':
            return (
              <blockquote
                key={i}
                className="border-l border-clay-500 pl-6 font-display text-[1.5rem] leading-snug tracking-[-0.025em] text-ink-900 italic"
              >
                <Inline text={b.content} />
              </blockquote>
            )
          default:
            return (
              <p key={i} className={`${bodySize} text-ink-500`}>
                <Inline text={b.content} />
              </p>
            )
        }
      })}
    </div>
  )
}
