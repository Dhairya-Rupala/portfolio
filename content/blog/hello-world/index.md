---
title: Hello, world — and a guide to writing here
date: 2026-12-05
description: The first post on the new site, and a living reference for every kind of content a post can hold.
tags: [meta, writing]
---

This is the first post on the redesigned site. It doubles as a reference: every block below is plain Markdown in the repository, rendered at build time. To publish something new, add a `.md` file to `content/blog/` and push.

## Writing a post

A post is either a single file, `content/blog/my-post.md`, or a folder, `content/blog/my-post/index.md`, with its images, audio and video sitting right next to it. The folder name (or file name) becomes the URL.

Every post starts with a little front matter:

```yaml
---
title: My new post
date: 2026-12-24
description: One line shown in the list and in link previews.
tags: [books, mountains]
cover: cover.jpg   # optional, relative to the post folder
draft: true        # optional, hides the post
---
```

## Text

Paragraphs, **bold**, *italic*, ~~strikethrough~~, `inline code`, <kbd>⌘</kbd> + <kbd>K</kbd>, <mark>highlights</mark>, [links](https://github.com/Dhairya-Rupala) and footnotes[^1] all work.

> The mountains are calling and I must go.
>
> — John Muir

> [!NOTE]
> Callouts use GitHub's syntax: `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]` and `> [!CAUTION]`.

> [!TIP]
> Keep posts short enough to read with a cup of tea.

## Images

Use the normal image syntax. A quoted title becomes the caption.

![Layered mountains drawn in black and ivory](mountains.jpg "Images live next to the post and are copied in at build time.")

## Video

Point the image syntax at a video file (`.mp4`, `.webm`, `.mov`) and it becomes a player.

![A short clip stored in the repository](clip.mp4)

## Audio

The same works for audio (`.mp3`, `.wav`, `.ogg`, `.m4a`, `.flac`).

![A soft A-major chord](chord.mp3)

## Embeds

Paste a link on its own line from YouTube, Vimeo, Spotify, SoundCloud, CodePen, CodeSandbox, Loom or Google Maps and it turns into an embed.

https://www.youtube.com/watch?v=aqz-KE-bpKQ

Anything else can be embedded with raw HTML, such as an `<iframe>`.

## Code

Fenced code blocks are syntax highlighted and get a copy button.

```ts
type Post = { slug: string; title: string; date: string }

export function latest(posts: Post[], n = 3): Post[] {
  return [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, n)
}
```

```python
def fib(n: int) -> int:
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
```

## Lists and tables

1. Read something good
2. Climb something tall
3. Write something true

- [x] Redesign the site
- [ ] Write the second post

| Content    | Syntax                          |
| ---------- | ------------------------------- |
| Image      | `![alt](photo.jpg "caption")`  |
| Video      | `![caption](clip.mp4)`          |
| Audio      | `![caption](song.mp3)`          |
| Embed      | a YouTube/Spotify/… URL on its own line |

<details>
<summary>And collapsible sections, via plain HTML</summary>

Hidden until you open it.

</details>

---

Thanks for reading.

[^1]: Like this one.
