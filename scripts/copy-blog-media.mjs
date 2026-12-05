// Copies every non-markdown file under content/blog into public/blog-media
// so images, audio and video stored next to posts are served with the site.
import fs from 'fs'
import path from 'path'

const src = path.join(process.cwd(), 'content', 'blog')
const dest = path.join(process.cwd(), 'public', 'blog-media')

fs.rmSync(dest, { recursive: true, force: true })
if (!fs.existsSync(src)) process.exit(0)

let count = 0
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const from = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(from)
    else if (!/\.mdx?$/i.test(entry.name) && !entry.name.startsWith('.')) {
      const to = path.join(dest, path.relative(src, from))
      fs.mkdirSync(path.dirname(to), { recursive: true })
      fs.copyFileSync(from, to)
      count++
    }
  }
}
walk(src)
console.log(`blog media: copied ${count} file(s)`)
