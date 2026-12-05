import { useEffect, useRef } from 'react'
import Box from '@mui/material/Box'
import { fonts } from '../lib/theme'

// Syntax colours tuned for ivory (light) and black (dark).
const code = {
  light: { bg: '#EFE9DC', fg: '#1D1D1B', comment: '#8A8377', keyword: '#7A2E2E', string: '#2F5D3A', number: '#8A4B12', title: '#1F3F6B', attr: '#5B3A7A' },
  dark: { bg: '#161615', fg: '#ECE6D8', comment: '#7C766B', keyword: '#E39B8B', string: '#A9C99A', number: '#E3B57A', title: '#9DB9E3', attr: '#C3A6E0' },
}

const tokenStyles = (c) => ({
  '& .hljs-comment, & .hljs-quote': { color: c.comment, fontStyle: 'italic' },
  '& .hljs-keyword, & .hljs-selector-tag, & .hljs-built_in, & .hljs-type, & .hljs-literal': { color: c.keyword },
  '& .hljs-string, & .hljs-regexp, & .hljs-addition, & .hljs-template-tag': { color: c.string },
  '& .hljs-number, & .hljs-symbol, & .hljs-bullet, & .hljs-variable.language_': { color: c.number },
  '& .hljs-title, & .hljs-title.function_, & .hljs-section, & .hljs-name': { color: c.title },
  '& .hljs-attr, & .hljs-attribute, & .hljs-property, & .hljs-params, & .hljs-meta': { color: c.attr },
  '& .hljs-deletion': { color: c.keyword, textDecoration: 'line-through' },
})

// Muted diagram palette (used by inline SVG diagrams through CSS variables).
const diagram = {
  light: { tb: '#0B0B0A', t: '#2A2925', td: '#6F695E', card: '#FCFAF5', code: '#EFE9DC', border: '#D6CEBE', surface: '#F2EDE2', line: '#8F887B',
    accent: '#2F4F7F', g: '#2F6B45', o: '#9A5A1A', r: '#9A3B3B', p: '#5E4485', c: '#2B6B73', y: '#806212', pk: '#94406A' },
  dark: { tb: '#F7F3EA', t: '#E4DED1', td: '#9C958A', card: '#1A1A18', code: '#161615', border: '#383631', surface: '#121211', line: '#77716A',
    accent: '#9DB9E3', g: '#A9C99A', o: '#E3B57A', r: '#E39B8B', p: '#C3A6E0', c: '#8FCBCF', y: '#E2CD7F', pk: '#E3A0C0' },
}
const softOf = { accent: 'as', g: 'gs', o: 'os', r: 'rs', p: 'ps', c: 'cs', y: 'ys', pk: 'pks' }
const diagramVars = (d, pct) => ({
  ...Object.fromEntries(Object.entries(d).map(([k, v]) => [`--${k}`, v])),
  ...Object.fromEntries(Object.entries(softOf).map(([k, s]) => [`--${s}`, `color-mix(in srgb, ${d[k]} ${pct}%, transparent)`])),
})

const calloutTone = { note: '#3B5B8C', tip: '#3A6B47', important: '#6B4A8C', warning: '#8C6A1F', caution: '#8C3B3B' }

export default function MarkdownBody({ html }) {
  const ref = useRef(null)

  // Add copy buttons to code blocks.
  useEffect(() => {
    const root = ref.current
    if (!root) return
    root.querySelectorAll('.md-code').forEach((block) => {
      if (block.querySelector('.md-copy')) return
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'md-copy'
      btn.textContent = 'Copy'
      btn.addEventListener('click', async () => {
        const text = block.querySelector('code')?.innerText || ''
        try {
          await navigator.clipboard.writeText(text)
          btn.textContent = 'Copied'
        } catch {
          btn.textContent = 'Press ⌘C'
        }
        setTimeout(() => (btn.textContent = 'Copy'), 1600)
      })
      block.appendChild(btn)
    })
  }, [html])

  return (
    <Box
      ref={ref}
      className="markdown"
      dangerouslySetInnerHTML={{ __html: html }}
      sx={(theme) => ({
        fontSize: { xs: '1rem', sm: '1.0625rem', md: '1.125rem' },
        lineHeight: 1.8,
        color: 'text.primary',
        overflowWrap: 'break-word',
        minWidth: 0,
        maxWidth: '100%',
        '& > *:first-child': { mt: 0 },
        '& p, & ul, & ol, & dl': { my: 2.5 },
        '& h2, & h3, & h4, & h5': { fontFamily: fonts.serif, fontWeight: 450, letterSpacing: '-0.015em', scrollMarginTop: '96px', position: 'relative' },
        '& h2': { fontSize: { xs: '1.75rem', md: '2rem' }, lineHeight: 1.2, mt: 7, mb: 2 },
        '& h3': { fontSize: { xs: '1.4rem', md: '1.5rem' }, lineHeight: 1.3, mt: 5, mb: 1.5 },
        '& h4': { fontSize: '1.2rem', mt: 4, mb: 1 },
        '& .md-anchor': { ml: 1, opacity: 0, textDecoration: 'none', color: 'text.disabled', fontWeight: 400, transition: 'opacity .15s' },
        '& h2:hover .md-anchor, & h3:hover .md-anchor, & h4:hover .md-anchor': { opacity: 1 },
        '& a:not(.md-anchor)': {
          color: 'text.primary',
          textDecoration: 'underline',
          textDecorationThickness: '1px',
          textUnderlineOffset: '3px',
          textDecorationColor: 'var(--mui-palette-divider)',
          transition: 'text-decoration-color .15s',
          '&:hover': { textDecorationColor: 'currentColor' },
        },
        '& strong': { fontWeight: 600 },
        '& ul, & ol': { pl: 3 },
        '& li': { my: 0.75, '&::marker': { color: 'text.secondary' } },
        '& li > ul, & li > ol': { my: 0.5 },
        '& .contains-task-list': { listStyle: 'none', pl: 0.5 },
        '& .task-list-item input': { mr: 1, accentColor: 'currentColor' },
        '& hr': { border: 0, my: 6, textAlign: 'center', '&::after': { content: '"· · ·"', color: 'text.disabled', letterSpacing: '0.6em' } },
        '& blockquote': {
          m: 0,
          my: 4,
          pl: { xs: 2, sm: 3 },
          borderLeft: 2,
          borderColor: 'text.primary',
          fontFamily: fonts.serif,
          fontStyle: 'italic',
          fontSize: { xs: '1.1em', sm: '1.2em' },
          lineHeight: 1.6,
          color: 'text.secondary',
          '& p': { my: 1 },
        },
        // Inline code
        '& :not(pre) > code': {
          overflowWrap: 'anywhere',
          fontFamily: fonts.mono,
          fontSize: '0.85em',
          px: 0.75,
          py: 0.25,
          borderRadius: 1,
          bgcolor: code.light.bg,
          ...theme.applyStyles('dark', { bgcolor: code.dark.bg }),
        },
        // Code blocks
        '& .md-code': {
          position: 'relative',
          maxWidth: '100%',
          my: 4,
          borderRadius: 2,
          border: 1,
          borderColor: 'divider',
          bgcolor: code.light.bg,
          color: code.light.fg,
          ...tokenStyles(code.light),
          ...theme.applyStyles('dark', { bgcolor: code.dark.bg, color: code.dark.fg, ...tokenStyles(code.dark) }),
          '&::before': {
            content: 'attr(data-language)',
            position: 'absolute',
            top: 10,
            left: 16,
            fontFamily: fonts.mono,
            fontSize: '0.68rem',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            opacity: 0.55,
            right: 56,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          },
          '&[data-title]::before': { textTransform: 'none', letterSpacing: '0.02em', fontSize: '0.74rem' },
          '& pre': { m: 0, pt: 5, pb: 2.5, px: 2, overflowX: 'auto', fontSize: '0.84rem', lineHeight: 1.7 },
          '& code': { fontFamily: fonts.mono, fontSize: '0.84rem', lineHeight: 1.7, background: 'none' },
          '@media (hover: none)': { '& .md-copy': { opacity: 0.7 } },
          '& .md-copy': {
            position: 'absolute',
            top: 6,
            right: 8,
            font: `500 0.7rem ${fonts.mono}`,
            letterSpacing: '0.06em',
            color: 'inherit',
            background: 'transparent',
            border: '1px solid currentColor',
            borderRadius: 999,
            padding: '3px 10px',
            opacity: 0,
            cursor: 'pointer',
            transition: 'opacity .15s',
          },
          '&:hover .md-copy, & .md-copy:focus-visible': { opacity: 0.7 },
          '& .md-copy:hover': { opacity: 1 },
        },
        // Media
        '& img': { maxWidth: '100%', height: 'auto', borderRadius: 1 },
        '& figure': { mx: 0, my: 5 },
        '& .md-diagram': {
          ...diagramVars(diagram.light, 11),
          ...theme.applyStyles('dark', diagramVars(diagram.dark, 14)),
          '& .md-diagram-scroll': {
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch',
            border: 1,
            borderColor: 'divider',
            borderRadius: 2,
            bgcolor: 'var(--surface)',
            p: { xs: 1.5, sm: 2.5 },
          },
          '& svg': { display: 'block', width: '100%', minWidth: 640, height: 'auto', mx: 'auto' },
          '& svg text': { fontFamily: fonts.sans },
          '& svg text.mono': { fontFamily: fonts.mono, fontVariantLigatures: 'none' },
        },
        '& .md-image img, & .md-video video': { display: 'block', width: '100%', borderRadius: 2, border: 1, borderColor: 'divider' },
        '& .md-video video': { bgcolor: '#000' },
        '& .md-audio audio': { width: '100%', display: 'block' },
        '& .md-embed-frame': { position: 'relative', width: '100%', borderRadius: 2, overflow: 'hidden', border: 1, borderColor: 'divider', bgcolor: 'background.paper' },
        '& .md-embed-frame iframe': { position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 },
        '& figcaption': { mt: 1.5, fontFamily: fonts.mono, fontSize: '0.76rem', color: 'text.secondary', textAlign: 'center', letterSpacing: '0.01em' },
        '& iframe': { maxWidth: '100%', border: 0 },
        '& video, & audio': { maxWidth: '100%' },
        // Tables
        '& .md-table': { overflowX: 'auto', WebkitOverflowScrolling: 'touch', my: 4, border: 1, borderColor: 'divider', borderRadius: 2 },
        '& table': { borderCollapse: 'collapse', width: '100%', fontSize: '0.92em' },
        '& th, & td': { textAlign: 'left', px: 2, py: 1.25, borderBottom: 1, borderColor: 'divider' },
        '& tr:last-child td': { borderBottom: 0 },
        '& td code': { whiteSpace: 'nowrap' },
        '& th, & td:not(:first-of-type)': { minWidth: { xs: 176, sm: 0 } },
        '& th': { fontFamily: fonts.mono, fontSize: '0.74rem', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500, color: 'text.secondary', bgcolor: 'action.hover' },
        // Callouts
        '& .md-callout': {
          my: 4,
          px: 2.5,
          py: 2,
          borderRadius: 2,
          border: 1,
          borderColor: 'divider',
          borderLeftWidth: 3,
          bgcolor: 'background.paper',
          '& p': { my: 0.75 },
          '& .md-callout-title': { fontFamily: fonts.mono, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 600, mb: 0.5 },
        },
        ...Object.fromEntries(
          Object.entries(calloutTone).map(([k, c]) => [`& .md-callout-${k}`, { borderLeftColor: c, '& .md-callout-title': { color: c } }])
        ),
        ...theme.applyStyles('dark', {
          '& .md-callout .md-callout-title': { filter: 'brightness(1.8)' },
        }),
        // Footnotes
        '& .footnotes': { mt: 8, pt: 3, borderTop: 1, borderColor: 'divider', fontSize: '0.9em', color: 'text.secondary' },
        '& .footnotes h2': { fontSize: '0.75rem', fontFamily: fonts.mono, textTransform: 'uppercase', letterSpacing: '0.14em', mt: 0 },
        '& .sr-only': { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' },
        '& kbd': { fontFamily: fonts.mono, fontSize: '0.8em', px: 0.75, py: 0.1, border: 1, borderColor: 'divider', borderBottomWidth: 2, borderRadius: 1 },
        '& details': { my: 3, px: 2, py: 1.5, border: 1, borderColor: 'divider', borderRadius: 2, '& summary': { cursor: 'pointer', fontWeight: 500 } },
        '& mark': { bgcolor: 'text.primary', color: 'background.default', px: 0.5 },
      })}
    />
  )
}
