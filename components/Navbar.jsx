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
import { fonts } from '../lib/theme'

const links = [
  { href: '/', label: 'Home' },
  { href: '/blog/', label: 'Writing' },
]

export default function Navbar() {
  const { pathname } = useRouter()
  const { open } = useCommandMenu()
  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href.replace(/\/$/, '')))

  return (
    <AppBar
      position="sticky"
      sx={{
        borderBottom: 1,
        borderColor: 'divider',
        backdropFilter: 'saturate(140%) blur(10px)',
        backgroundColor: 'rgba(var(--mui-palette-background-defaultChannel) / 0.82)',
        color: 'text.primary',
      }}
    >
      <Container maxWidth="md">
        <Toolbar disableGutters sx={{ minHeight: { xs: 60, sm: 68 }, gap: { xs: 0.25, sm: 1 } }}>
          <Typography
            component={NextLink}
            href="/"
            sx={{ fontFamily: fonts.serif, fontSize: { xs: '1.15rem', sm: '1.35rem' }, fontWeight: 500, whiteSpace: 'nowrap', textDecoration: 'none', color: 'inherit', mr: 'auto', letterSpacing: '-0.02em' }}
          >
            Dhairya Rupala<Box component="span" sx={{ color: 'text.disabled' }}>.</Box>
          </Typography>
          {links.map((l) => (
            <Button
              key={l.href}
              component={NextLink}
              href={l.href}
              color="inherit"
              size="small"
              sx={{
                color: isActive(l.href) ? 'text.primary' : 'text.secondary',
                fontWeight: isActive(l.href) ? 600 : 500,
                minWidth: 0,
                px: { xs: 1, sm: 1.5 },
                '&:hover': { color: 'text.primary', backgroundColor: 'action.hover' },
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
            sx={{ display: { xs: 'none', sm: 'inline-flex' }, ml: 1, gap: 0.5, color: 'text.secondary', border: 1, borderColor: 'divider', height: 36, px: 1.25 }}
          >
            <Kbd sx={{ border: 0, px: 0, color: 'inherit', fontSize: '0.8rem' }}>⌘K</Kbd>
          </Button>
          <Box sx={{ ml: { xs: 0.5, sm: 0.5 } }}>
            <ThemeToggle />
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  )
}
