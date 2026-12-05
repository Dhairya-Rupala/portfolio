# Dhairya Rupala — portfolio

Personal site built with **Next.js** (static export) and **Material UI**, in a black & ivory palette.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
```

## Editing content

- **Profile, career, education, links:** `config/site.js`
- **Theme (colours, fonts, type scale):** `lib/theme.js`
- **Blog posts:** `content/blog/`

## Writing a blog post

Add either `content/blog/my-post.md` or a folder `content/blog/my-post/index.md` (put the post's images, audio and video in the same folder). Then push.

```md
---
title: My new post
date: 2026-12-24
description: One line for the list and link previews.
tags: [books, mountains]
cover: cover.jpg   # optional
draft: false       # true hides the post
---
```

| Content | How to write it |
| --- | --- |
| Image | `![alt text](photo.jpg "optional caption")` |
| Video | `![caption](clip.mp4)` (.mp4, .webm, .mov, .m4v, .ogv) |
| Audio | `![caption](song.mp3)` (.mp3, .wav, .ogg, .m4a, .flac, .aac, .opus) |
| Embed | a YouTube, Vimeo, Spotify, SoundCloud, CodePen, CodeSandbox, Loom or Google Maps link on its own line |
| Code | fenced code blocks with a language, e.g. ```` ```js ```` |
| Callout | `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]` |
| Anything else | raw HTML (`<iframe>`, `<video>`, `<details>`, …) |

Tables, task lists, footnotes and strikethrough (GitHub-flavoured Markdown) are supported. See `content/blog/hello-world/index.md` for a working example of everything.

## Deploying

`.github/workflows/deploy-pages.yml` builds the site on every push to `redesign-material-ui` and publishes it to the `gh-pages` branch. GitHub Pages serves that branch at `https://dhairya-rupala.github.io/portfolio/`.
