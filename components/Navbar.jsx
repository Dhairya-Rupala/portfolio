import NextLink from 'next/link'
import { useRouter } from 'next/router'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ThemeToggle from './ThemeToggle'
import { fonts } from '../lib/theme'

const links = [
  { href: '/', label: 'Home' },
  { href: '/blog/', label: 'Writing' },
]

export default function Navbar() {
  const { pathname } = useRouter()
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
        <Toolbar disableGutters sx={{ minHeight: { xs: 60, sm: 68 }, gap: 1 }}>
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
                '&:hover': { color: 'text.primary', backgroundColor: 'action.hover' },
              }}
            >
              {l.label}
            </Button>
          ))}
          <Box sx={{ ml: 1 }}>
            <ThemeToggle />
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  )
}
