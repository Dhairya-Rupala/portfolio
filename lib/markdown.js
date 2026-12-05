import path from 'path'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeRaw from 'rehype-raw'
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeHighlight from 'rehype-highlight'
import rehypeStringify from 'rehype-stringify'
import { visit, SKIP } from 'unist-util-visit'
import { withBase } from './paths'

const VIDEO_EXT = ['mp4', 'webm', 'ogv', 'mov', 'm4v']
const AUDIO_EXT = ['mp3', 'wav', 'ogg', 'oga', 'm4a', 'aac', 'flac', 'opus']

const h = (tagName, properties = {}, children = []) => ({ type: 'element', tagName, properties, children })
const text = (value) => ({ type: 'text', value })

function extOf(url = '') {
  const clean = url.split(/[?#]/)[0]
  const m = clean.match(/\.([a-z0-9]+)$/i)
  return m ? m[1].toLowerCase() : ''
}

// Turn a URL from a supported provider into an embeddable iframe src.
export function embedFor(rawUrl) {
  let u
  try {
    u = new URL(rawUrl)
  } catch {
    return null
  }
  const host = u.hostname.replace(/^www\.|^m\./, '')
  const parts = u.pathname.split('/').filter(Boolean)

  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id = u.searchParams.get('v') || (['shorts', 'embed', 'live'].includes(parts[0]) ? parts[1] : null)
    if (id) return { src: `https://www.youtube-nocookie.com/embed/${id}`, ratio: parts[0] === 'shorts' ? '9 / 16' : '16 / 9', kind: 'video' }
  }
  if (host === 'youtu.be' && parts[0]) {
    return { src: `https://www.youtube-nocookie.com/embed/${parts[0]}`, ratio: '16 / 9', kind: 'video' }
  }
  if (host === 'vimeo.com' && /^\d+$/.test(parts[0] || '')) {
    return { src: `https://player.vimeo.com/video/${parts[0]}`, ratio: '16 / 9', kind: 'video' }
  }
  if (host === 'open.spotify.com' && parts.length >= 2) {
    const type = parts[parts.length - 2]
    const id = parts[parts.length - 1]
    const tall = ['album', 'playlist', 'show', 'artist'].includes(type)
    return { src: `https://open.spotify.com/embed/${type}/${id}`, height: tall ? 380 : 152, kind: 'audio' }
  }
  if (host === 'soundcloud.com' && parts.length >= 2) {
    return {
      src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(rawUrl)}&color=%230b0b0a&visual=false`,
      height: 166,
      kind: 'audio',
    }
  }
  if (host === 'codepen.io' && parts[1] === 'pen' && parts[2]) {
    return { src: `https://codepen.io/${parts[0]}/embed/${parts[2]}?default-tab=result`, height: 420, kind: 'code' }
  }
  if (host === 'codesandbox.io' && parts[0] === 's' && parts[1]) {
    return { src: `https://codesandbox.io/embed/${parts[1]}`, height: 500, kind: 'code' }
  }
  if (host === 'loom.com' && parts[0] === 'share' && parts[1]) {
    return { src: `https://www.loom.com/embed/${parts[1]}`, ratio: '16 / 9', kind: 'video' }
  }
  if (host === 'google.com' && parts[0] === 'maps' && u.searchParams.get('q')) {
    return { src: `https://maps.google.com/maps?q=${encodeURIComponent(u.searchParams.get('q'))}&output=embed`, ratio: '4 / 3', kind: 'map' }
  }
  return null
}

function embedNode(embed, caption) {
  const style = embed.ratio ? `aspect-ratio: ${embed.ratio}` : `height: ${embed.height}px`
  const children = [
    h('div', { className: ['md-embed-frame'], style }, [
      h('iframe', {
        src: embed.src,
        loading: 'lazy',
        allowFullScreen: true,
        allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
        referrerPolicy: 'strict-origin-when-cross-origin',
        title: caption || 'Embedded content',
      }),
    ]),
  ]
  if (caption) children.push(h('figcaption', {}, [text(caption)]))
  return h('figure', { className: ['md-embed', `md-embed-${embed.kind}`] }, children)
}

function mediaNode(src, alt, title) {
  const ext = extOf(src)
  const caption = title || ''
  let media
  let kind
  if (VIDEO_EXT.includes(ext)) {
    kind = 'video'
    media = h('video', { src, controls: true, playsInline: true, preload: 'metadata', title: alt || undefined })
  } else if (AUDIO_EXT.includes(ext)) {
    kind = 'audio'
    media = h('audio', { src, controls: true, preload: 'metadata', title: alt || undefined })
  } else {
    const embed = /^https?:\/\//.test(src) ? embedFor(src) : null
    if (embed) return embedNode(embed, caption || alt)
    kind = 'image'
    media = h('img', { src, alt: alt || '', loading: 'lazy', decoding: 'async' })
  }
  const children = [media]
  const cap = kind === 'image' ? caption : caption || alt
  if (cap) children.push(h('figcaption', {}, [text(cap)]))
  return h('figure', { className: ['md-media', `md-${kind}`] }, children)
}

const isBlank = (n) => n.type === 'text' && !n.value.trim()

// Resolve relative asset URLs against the post's folder, then apply basePath.
function rehypeResolveUrls({ assetBase }) {
  const resolve = (url) => {
    if (!url || typeof url !== 'string') return url
    if (/^([a-z]+:|#|\/\/)/i.test(url)) return url
    if (url.startsWith('/')) return withBase(url)
    return withBase(path.posix.join(assetBase, url))
  }
  return (tree) => {
    visit(tree, 'element', (node) => {
      const p = node.properties || {}
      if (p.src) p.src = resolve(p.src)
      if (p.poster) p.poster = resolve(p.poster)
      if (node.tagName === 'a' && p.href && !String(p.href).startsWith('#')) {
        const ext = extOf(p.href)
        // Only rewrite relative links to files (not page links like /blog/x)
        if (/^https?:/i.test(p.href) === false && (ext || !String(p.href).startsWith('/'))) p.href = resolve(p.href)
        else if (String(p.href).startsWith('/')) p.href = withBase(p.href)
        if (/^https?:/i.test(p.href)) {
          p.target = '_blank'
          p.rel = ['noopener', 'noreferrer']
        }
      }
    })
  }
}

// ![alt](file.mp4) → <video>, ![alt](file.mp3) → <audio>, bare provider links → <iframe>
function rehypeMedia() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (!parent || node.tagName !== 'p') return
      const kids = node.children.filter((c) => !isBlank(c))
      if (kids.length !== 1 || kids[0].type !== 'element') return
      const only = kids[0]

      if (only.tagName === 'img') {
        const { src, alt, title } = only.properties
        parent.children[index] = mediaNode(src, alt, title)
        return SKIP
      }
      if (only.tagName === 'a') {
        const href = only.properties.href
        const label = only.children.map((c) => c.value || '').join('').trim()
        const bare = label === href || label === '' || label.replace(/^https?:\/\//, '') === href.replace(/^https?:\/\//, '')
        const embed = embedFor(href)
        if (embed && bare) {
          parent.children[index] = embedNode(embed, '')
          return SKIP
        }
        if (bare && (VIDEO_EXT.includes(extOf(href)) || AUDIO_EXT.includes(extOf(href)))) {
          parent.children[index] = mediaNode(href, '', '')
          return SKIP
        }
      }
    })
    // Inline images that weren't promoted to figures still get video/audio handling.
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'img' || !parent) return
      const ext = extOf(node.properties.src)
      if (VIDEO_EXT.includes(ext) || AUDIO_EXT.includes(ext)) {
        parent.children[index] = mediaNode(node.properties.src, node.properties.alt, node.properties.title)
        return SKIP
      }
      node.properties.loading = 'lazy'
      node.properties.decoding = 'async'
    })
  }
}

// GitHub-style callouts: > [!NOTE] ...
const CALLOUTS = { NOTE: 'Note', TIP: 'Tip', IMPORTANT: 'Important', WARNING: 'Warning', CAUTION: 'Caution' }
function rehypeCallouts() {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'blockquote') return
      const firstP = node.children.find((c) => c.type === 'element' && c.tagName === 'p')
      const first = firstP && firstP.children[0]
      if (!first || first.type !== 'text') return
      const m = first.value.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*\n?/)
      if (!m) return
      first.value = first.value.slice(m[0].length)
      node.tagName = 'aside'
      node.properties = { className: ['md-callout', `md-callout-${m[1].toLowerCase()}`] }
      node.children.unshift(h('p', { className: ['md-callout-title'] }, [text(CALLOUTS[m[1]])]))
    })
  }
}

// Keep code fence meta (e.g. title="...") on the element, so it survives rehype-raw.
function remarkCodeMeta() {
  return (tree) => {
    visit(tree, 'code', (node) => {
      if (!node.meta) return
      node.data = node.data || {}
      node.data.hProperties = { ...(node.data.hProperties || {}), dataMeta: node.meta }
    })
  }
}

// Wrap code blocks so the UI can show a language label and copy button.
function rehypeCodeBlocks() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'pre' || !parent) return
      const code = node.children.find((c) => c.tagName === 'code')
      const cls = (code && code.properties.className) || []
      const lang = (cls.find((c) => String(c).startsWith('language-')) || '').replace('language-', '')
      // ```yaml title="deployment.yaml" shows the title in place of the language.
      const meta = (code && (code.properties.dataMeta || (code.data && code.data.meta))) || ''
      const title = (String(meta).match(/title=(?:"([^"]*)"|'([^']*)')/) || []).slice(1).find(Boolean)
      if (code) delete code.properties.dataMeta
      parent.children[index] = h('div', { className: ['md-code'], dataLanguage: title || lang || 'text', dataTitle: title ? '' : undefined }, [node])
      return SKIP
    })
  }
}

// Make tables horizontally scrollable on small screens.
function rehypeTables() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'table' || !parent) return
      parent.children[index] = h('div', { className: ['md-table'] }, [node])
      return SKIP
    })
  }
}

// Collect h2/h3 headings (after rehype-slug has given them ids) for a table of contents.
function rehypeCollectToc({ toc }) {
  const textOf = (n) => (n.type === 'text' ? n.value : (n.children || []).map(textOf).join(''))
  return (tree) => {
    visit(tree, 'element', (node) => {
      if ((node.tagName === 'h2' || node.tagName === 'h3') && node.properties.id) {
        if (node.properties.id === 'footnote-label') return
        toc.push({ id: node.properties.id, text: textOf(node).trim(), level: node.tagName === 'h2' ? 2 : 3 })
      }
    })
  }
}

export async function renderMarkdown(source, { assetBase = '/' } = {}) {
  const toc = []
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkCodeMeta)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeResolveUrls, { assetBase })
    .use(rehypeMedia)
    .use(rehypeCallouts)
    .use(rehypeSlug)
    .use(rehypeCollectToc, { toc })
    .use(rehypeAutolinkHeadings, {
      behavior: 'append',
      properties: { className: ['md-anchor'], ariaHidden: true, tabIndex: -1 },
      content: text('#'),
      test: ['h2', 'h3', 'h4'],
    })
    .use(rehypeHighlight, { detect: true, ignoreMissing: true })
    .use(rehypeCodeBlocks)
    .use(rehypeTables)
    .use(rehypeStringify)
    .process(source)
  return { html: String(file), toc }
}
