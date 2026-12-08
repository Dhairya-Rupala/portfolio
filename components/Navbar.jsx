import NextLink from 'next/link'
import { useRouter } from 'next/router'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ThemeToggle from './ThemeToggle'
import { useCommandMenu, Kbd } from './CommandMenu'
import { siteConfig } from '../config/site'

const links = [
  { href: '/', label: 'Home' },
  { href: '/blog/', label: 'Writing' },
]

export function Monogram({ size = 32 }) {
  const initials = siteConfig.name.split(' ').map((w) => w[0]).join('').slice(0, 2)
  return (
    <Box
      aria-hidden="true"
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        borderRadius: 1.5,
        bgcolor: 'rgba(var(--mui-palette-primary-mainChannel) / 0.14)',
        color: 'primary.main',
        fontWeight: 650,
        fontSize: size * 0.4,
        letterSpacing: '-0.02em',
      }}
    >
      {initials}
    </Box>
  )
}

export default function Navbar() {
  const { pathname } = useRouter()
  const { open } = useCommandMenu()
  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href.replace(/\/$/, '')))

  return (
    <AppBar
      position="sticky"
      sx={{
        backdropFilter: 'blur(12px)',
        backgroundColor: 'rgba(var(--mui-palette-background-defaultChannel) / 0.85)',
        color: 'text.primary',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: { xs: 60, sm: 64 }, gap: { xs: 0.25, sm: 0.75 } }}>
          <Box component={NextLink} href="/" sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mr: 'auto', textDecoration: 'none', color: 'inherit' }}>
            <Monogram />
            <Typography sx={{ fontWeight: 600, fontSize: '0.95rem', letterSpacing: '-0.01em', display: { xs: 'none', sm: 'block' } }}>
              {siteConfig.name}
            </Typography>
          </Box>
          {links.map((l) => (
            <Button
              key={l.href}
              component={NextLink}
              href={l.href}
              color="inherit"
              size="small"
              sx={{
                color: isActive(l.href) ? 'text.primary' : 'text.secondary',
                bgcolor: isActive(l.href) ? 'action.hover' : 'transparent',
                fontWeight: 500,
                minWidth: 0,
                px: 1.5,
                '&:hover': { color: 'text.primary', bgcolor: 'action.hover' },
              }}
            >
              {l.label}
            </Button>
          ))}
          <Button
            onClick={open}
            color="inherit"
            size="small"
            aria-label="Open command menu"
            sx={{ display: { xs: 'none', sm: 'inline-flex' }, ml: 0.5, color: 'text.secondary', height: 34, px: 1, minWidth: 0 }}
          >
            <Kbd sx={{ fontSize: '0.75rem' }}>⌘K</Kbd>
          </Button>
          <ThemeToggle />
        </Toolbar>
      </Container>
    </AppBar>
  )
}
