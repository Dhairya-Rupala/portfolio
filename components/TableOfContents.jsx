import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

// Sticky "On this page" list with scroll-spy, shown beside long posts on wide screens.
export default function TableOfContents({ toc }) {
  const [activeId, setActiveId] = useState(toc[0]?.id)

  useEffect(() => {
    const els = toc.map((t) => document.getElementById(t.id)).filter(Boolean)
    if (!els.length) return
    const onScroll = () => {
      let current = els[0].id
      for (const el of els) if (el.getBoundingClientRect().top < 140) current = el.id
      setActiveId(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [toc])

  return (
    <Box component="nav" aria-label="On this page" sx={{ position: 'sticky', top: 110 }}>
      <Typography variant="overline" component="p" color="text.secondary" sx={{ mb: 1.5 }}>
        On this page
      </Typography>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, borderLeft: 1, borderColor: 'divider' }}>
        {toc.map((t) => {
          const active = t.id === activeId
          return (
            <Box component="li" key={t.id}>
              <Box
                component="a"
                href={`#${t.id}`}
                sx={{
                  display: 'block',
                  py: 0.6,
                  pl: t.level === 3 ? 3 : 1.75,
                  ml: '-1px',
                  borderLeft: 1,
                  borderColor: active ? 'text.primary' : 'transparent',
                  fontSize: '0.84rem',
                  lineHeight: 1.45,
                  textDecoration: 'none',
                  color: active ? 'text.primary' : 'text.secondary',
                  fontWeight: active ? 500 : 400,
                  transition: 'color .15s, border-color .15s',
                  '&:hover': { color: 'text.primary' },
                }}
              >
                {t.text}
              </Box>
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}
