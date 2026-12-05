import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import readingTime from 'reading-time'
import { renderMarkdown } from './markdown'

// Posts live in content/blog as either:
//   content/blog/my-post.md
//   content/blog/my-post/index.md   (media files can sit next to it)
export const BLOG_DIR = path.join(process.cwd(), 'content', 'blog')
export const MEDIA_URL = '/blog-media'

function findPostFiles() {
  if (!fs.existsSync(BLOG_DIR)) return []
  const out = []
  for (const entry of fs.readdirSync(BLOG_DIR, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name.startsWith('_')) continue
    if (entry.isFile() && /\.mdx?$/.test(entry.name)) {
      out.push({ slug: entry.name.replace(/\.mdx?$/, ''), file: path.join(BLOG_DIR, entry.name), dir: '' })
    } else if (entry.isDirectory()) {
      const idx = ['index.md', 'index.mdx', 'README.md'].map((n) => path.join(BLOG_DIR, entry.name, n)).find(fs.existsSync)
      if (idx) out.push({ slug: entry.name, file: idx, dir: entry.name })
    }
  }
  return out
}

function toDateString(d) {
  if (!d) return ''
  if (d instanceof Date) return d.toISOString().slice(0, 10)
  return String(d)
}

function readPost({ slug, file, dir }) {
  const raw = fs.readFileSync(file, 'utf-8')
  const { data, content } = matter(raw)
  const assetBase = path.posix.join(MEDIA_URL, dir)
  const firstPara = content
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .find((s) => s && !/^(#|!|>|```|<|\||-|\*|\d+\.)/.test(s))
  const cover = data.cover
    ? /^(https?:|\/)/.test(data.cover)
      ? data.cover
      : path.posix.join(assetBase, data.cover)
    : null
  return {
    slug,
    content,
    assetBase,
    meta: {
      slug,
      title: data.title || slug.replace(/-/g, ' '),
      date: toDateString(data.date),
      description: data.description || (firstPara ? firstPara.replace(/[*_`\[\]]|\(.*?\)/g, '').slice(0, 180) : ''),
      tags: Array.isArray(data.tags) ? data.tags : data.tags ? String(data.tags).split(',').map((t) => t.trim()) : [],
      cover,
      draft: Boolean(data.draft),
      readingTime: Math.max(1, Math.round(readingTime(content).minutes)),
    },
  }
}

export function getAllPosts() {
  return findPostFiles()
    .map(readPost)
    .filter((p) => !p.meta.draft)
    .map((p) => p.meta)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
}

export async function getPost(slug) {
  const entry = findPostFiles().find((p) => p.slug === slug)
  if (!entry) return null
  const post = readPost(entry)
  const { html, toc } = await renderMarkdown(post.content, { assetBase: post.assetBase })
  const all = getAllPosts()
  const i = all.findIndex((p) => p.slug === slug)
  const pick = (p) => (p ? { slug: p.slug, title: p.title } : null)
  // List is newest first: "newer" is the one before, "older" the one after.
  return { meta: post.meta, html, toc, newer: pick(all[i - 1]), older: pick(all[i + 1]) }
}

// Small list used by the ⌘K command menu on every page.
export function getNavPosts() {
  return getAllPosts().map((p) => ({ slug: p.slug, title: p.title }))
}
