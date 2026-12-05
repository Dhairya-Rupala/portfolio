import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import Dialog from '@mui/material/Dialog'
import Box from '@mui/material/Box'
import InputBase from '@mui/material/InputBase'
import Typography from '@mui/material/Typography'
import ButtonBase from '@mui/material/ButtonBase'
import { useColorScheme } from '@mui/material/styles'
import HomeOutlined from '@mui/icons-material/HomeOutlined'
import ArticleOutlined from '@mui/icons-material/ArticleOutlined'
import EditNoteOutlined from '@mui/icons-material/EditNoteOutlined'
import ContrastOutlined from '@mui/icons-material/ContrastOutlined'
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined'
import GitHub from '@mui/icons-material/GitHub'
import LinkedIn from '@mui/icons-material/LinkedIn'
import RssFeedOutlined from '@mui/icons-material/RssFeedOutlined'
import SearchOutlined from '@mui/icons-material/SearchOutlined'
import { siteConfig } from '../config/site'
import { withBase } from '../lib/paths'
import { fonts } from '../lib/theme'

const MenuContext = createContext({ open: () => {} })
export const useCommandMenu = () => useContext(MenuContext)

export function Kbd({ children, sx }) {
  return (
    <Box
      component="kbd"
      sx={{
        fontFamily: fonts.mono,
        fontSize: '0.7rem',
        lineHeight: 1,
        px: 0.75,
        py: 0.5,
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        color: 'text.secondary',
        ...sx,
      }}
    >
      {children}
    </Box>
  )
}

export function CommandMenuProvider({ posts = [], children }) {
  const [isOpen, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [toast, setToast] = useState('')
  const router = useRouter()
  const { mode, systemMode, setMode } = useColorScheme()
  const listRef = useRef(null)

  const open = useCallback(() => setOpen(true), [])
  const close = useCallback(() => {
    setOpen(false)
    setQuery('')
    setActive(0)
  }, [])

  // ⌘K / Ctrl+K anywhere; "/" when not typing in a field.
  useEffect(() => {
    const onKey = (e) => {
      const typing = /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !isOpen)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen])

  const groups = useMemo(() => {
    const current = mode === 'system' ? systemMode : mode
    const { social } = siteConfig
    const go = (href) => () => router.push(href)
    const ext = (href) => () => window.open(href, '_blank', 'noopener')
    return [
      {
        label: 'Navigate',
        items: [
          { label: 'Home', icon: HomeOutlined, run: go('/') },
          { label: 'Writing', icon: EditNoteOutlined, run: go('/blog/') },
        ],
      },
      {
        label: 'Posts',
        items: posts.map((p) => ({ label: p.title, icon: ArticleOutlined, run: go(`/blog/${p.slug}/`) })),
      },
      {
        label: 'Actions',
        items: [
          { label: `Switch to ${current === 'dark' ? 'light' : 'dark'} mode`, icon: ContrastOutlined, run: () => setMode(current === 'dark' ? 'light' : 'dark') },
          social.email && {
            label: 'Copy email address',
            icon: ContentCopyOutlined,
            run: async () => {
              try {
                await navigator.clipboard.writeText(social.email)
                setToast('Email copied')
              } catch {
                window.location.href = `mailto:${social.email}`
              }
            },
          },
          { label: 'RSS feed', icon: RssFeedOutlined, run: () => (window.location.href = withBase('/feed.xml')) },
        ].filter(Boolean),
      },
      {
        label: 'Elsewhere',
        items: [
          social.github && { label: 'GitHub', icon: GitHub, run: ext(social.github) },
          social.linkedin && { label: 'LinkedIn', icon: LinkedIn, run: ext(social.linkedin) },
        ].filter(Boolean),
      },
    ]
  }, [posts, router, mode, systemMode, setMode])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return groups
      .map((g) => ({ ...g, items: q ? g.items.filter((i) => i.label.toLowerCase().includes(q)) : g.items }))
      .filter((g) => g.items.length)
  }, [groups, query])
  const flat = filtered.flatMap((g) => g.items)

  useEffect(() => setActive(0), [query])
  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [active])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 1800)
    return () => clearTimeout(t)
  }, [toast])

  const runItem = (item) => {
    close()
    item.run()
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, flat.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter' && flat[active]) {
      e.preventDefault()
      runItem(flat[active])
    }
  }

  let index = -1
  return (
    <MenuContext.Provider value={{ open }}>
      {children}
      <Dialog
        open={isOpen}
        onClose={close}
        fullWidth
        maxWidth="sm"
        slotProps={{
          paper: { sx: { position: 'fixed', top: { xs: 24, sm: '14vh' }, m: 2, border: 1, borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', backgroundImage: 'none' } },
          backdrop: { sx: { backdropFilter: 'blur(4px)', backgroundColor: 'rgba(0,0,0,0.25)' } },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2.5, borderBottom: 1, borderColor: 'divider' }}>
          <SearchOutlined fontSize="small" sx={{ color: 'text.secondary' }} />
          <InputBase
            autoFocus
            fullWidth
            placeholder="Type a command or search…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            inputProps={{ 'aria-label': 'Search commands' }}
            sx={{ py: 2, fontSize: '1rem' }}
          />
          <Kbd>esc</Kbd>
        </Box>
        <Box ref={listRef} role="listbox" sx={{ maxHeight: 360, overflowY: 'auto', p: 1 }}>
          {filtered.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ p: 3, textAlign: 'center' }}>
              Nothing found.
            </Typography>
          )}
          {filtered.map((g) => (
            <Box key={g.label} sx={{ mb: 0.5 }}>
              <Typography variant="overline" component="p" color="text.disabled" sx={{ px: 1.5, pt: 1, fontSize: '0.65rem' }}>
                {g.label}
              </Typography>
              {g.items.map((item) => {
                index += 1
                const i = index
                const Icon = item.icon
                return (
                  <ButtonBase
                    key={item.label}
                    role="option"
                    aria-selected={i === active}
                    data-active={i === active}
                    onMouseMove={() => setActive(i)}
                    onClick={() => runItem(item)}
                    sx={{
                      width: '100%',
                      justifyContent: 'flex-start',
                      gap: 1.5,
                      px: 1.5,
                      py: 1.1,
                      borderRadius: 1.5,
                      fontSize: '0.95rem',
                      textAlign: 'left',
                      color: i === active ? 'text.primary' : 'text.secondary',
                      bgcolor: i === active ? 'action.hover' : 'transparent',
                    }}
                  >
                    <Icon sx={{ fontSize: 18 }} />
                    <Box component="span" sx={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.label}
                    </Box>
                    {i === active && <Kbd sx={{ display: { xs: 'none', sm: 'inline' } }}>↵</Kbd>}
                  </ButtonBase>
                )
              })}
            </Box>
          ))}
        </Box>
        <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 2, px: 2.5, py: 1.25, borderTop: 1, borderColor: 'divider', color: 'text.disabled', fontSize: '0.72rem', fontFamily: fonts.mono }}>
          <span>↑↓ to move</span>
          <span>↵ to open</span>
          <Box component="span" sx={{ ml: 'auto' }}>
            ⌘K or / to toggle
          </Box>
        </Box>
      </Dialog>
      {toast && (
        <Box
          role="status"
          sx={{
            position: 'fixed',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 2000,
            px: 2,
            py: 1,
            borderRadius: 999,
            bgcolor: 'text.primary',
            color: 'background.default',
            fontFamily: fonts.mono,
            fontSize: '0.75rem',
          }}
        >
          {toast}
        </Box>
      )}
    </MenuContext.Provider>
  )
}
