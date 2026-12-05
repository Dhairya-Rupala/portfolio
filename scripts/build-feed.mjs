// Writes public/feed.xml (RSS 2.0) from the posts in content/blog.
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

const root = process.cwd()
const blogDir = path.join(root, 'content', 'blog')
const configSrc = fs.readFileSync(path.join(root, 'config', 'site.js'), 'utf-8')
const pick = (key) => (configSrc.match(new RegExp(`${key}:\\s*"([^"]+)"`)) || [])[1] || ''
const siteUrl = (process.env.SITE_URL || pick('siteUrl')).replace(/\/$/, '')
const name = pick('name')

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const posts = []
if (fs.existsSync(blogDir)) {
  for (const e of fs.readdirSync(blogDir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name.startsWith('_')) continue
    let file
    let slug
    if (e.isFile() && /\.mdx?$/.test(e.name)) {
      file = path.join(blogDir, e.name)
      slug = e.name.replace(/\.mdx?$/, '')
    } else if (e.isDirectory()) {
      file = ['index.md', 'index.mdx', 'README.md'].map((n) => path.join(blogDir, e.name, n)).find(fs.existsSync)
      slug = e.name
    }
    if (!file) continue
    const { data } = matter(fs.readFileSync(file, 'utf-8'))
    if (data.draft) continue
    const date = data.date instanceof Date ? data.date : new Date(data.date || Date.now())
    posts.push({ slug, title: data.title || slug, description: data.description || '', date })
  }
}
posts.sort((a, b) => b.date - a.date)

const items = posts
  .map(
    (p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${siteUrl}/blog/${p.slug}/</link>
      <guid>${siteUrl}/blog/${p.slug}/</guid>
      <pubDate>${p.date.toUTCString()}</pubDate>
      <description>${esc(p.description)}</description>
    </item>`
  )
  .join('\n')

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(name)} · Writing</title>
    <link>${siteUrl}/blog/</link>
    <description>Writing by ${esc(name)}</description>
    <language>en</language>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`
fs.writeFileSync(path.join(root, 'public', 'feed.xml'), xml)
console.log(`rss: ${posts.length} post(s)`)
