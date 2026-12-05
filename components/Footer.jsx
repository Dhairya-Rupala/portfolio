import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import GitHub from '@mui/icons-material/GitHub'
import LinkedIn from '@mui/icons-material/LinkedIn'
import MailOutlined from '@mui/icons-material/MailOutlined'
import RssFeedOutlined from '@mui/icons-material/RssFeedOutlined'
import { withBase } from '../lib/paths'
import { siteConfig } from '../config/site'

export function SocialLinks({ size = 'small', withRss = false }) {
  const { social } = siteConfig
  const items = [
    social.github && { href: social.github, label: 'GitHub', Icon: GitHub },
    social.linkedin && { href: social.linkedin, label: 'LinkedIn', Icon: LinkedIn },
    social.email && { href: `mailto:${social.email}`, label: 'Email', Icon: MailOutlined },
    withRss && { href: withBase('/feed.xml'), label: 'RSS feed', Icon: RssFeedOutlined },
  ].filter(Boolean)
  return (
    <Stack direction="row" spacing={0.5}>
      {items.map(({ href, label, Icon }) => (
        <IconButton
          key={label}
          component="a"
          href={href}
          target={href.startsWith('http') ? '_blank' : undefined}
          rel="noopener noreferrer"
          aria-label={label}
          size={size}
          sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
        >
          <Icon fontSize={size} />
        </IconButton>
      ))}
    </Stack>
  )
}

export default function Footer() {
  return (
    <Container component="footer" maxWidth="md" sx={{ mt: { xs: 10, md: 14 } }}>
      <Box sx={{ py: 4, borderTop: 1, borderColor: 'divider', display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Typography variant="caption" color="text.secondary" sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
          © {new Date().getFullYear()} {siteConfig.name}. Built with Next.js & Material UI.
        </Typography>
        <SocialLinks withRss />
      </Box>
    </Container>
  )
}
