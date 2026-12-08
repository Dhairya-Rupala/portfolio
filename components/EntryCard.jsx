import NextLink from 'next/link'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ArrowOutward from '@mui/icons-material/ArrowOutward'

// One row in a list: a small meta column (dates) beside the main content.
// The whole row lifts onto a soft card on hover when it links somewhere.
export default function EntryCard({ meta, href, children }) {
  const linked = Boolean(href)
  return (
    <Box
      component={linked ? NextLink : 'div'}
      href={href}
      sx={{
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '132px minmax(0, 1fr)' },
        gap: { xs: 0.75, sm: 3 },
        p: { xs: 2, sm: 2.5 },
        mx: { xs: -2, sm: -2.5 },
        borderRadius: 2,
        border: 1,
        borderColor: 'transparent',
        textDecoration: 'none',
        color: 'inherit',
        transition: 'background-color .2s ease, border-color .2s ease',
        ...(linked && {
          '& .entry-arrow': { transition: 'transform .2s ease, opacity .2s ease', opacity: 0 },
          '&:hover, &:focus-visible': { bgcolor: 'background.paper', borderColor: 'divider' },
          '&:hover .entry-arrow, &:focus-visible .entry-arrow': { opacity: 1, transform: 'translate(2px, -2px)' },
          '&:hover .entry-title, &:focus-visible .entry-title': { color: 'primary.main' },
        }),
      }}
    >
      <Typography variant="caption" color="text.secondary" component="p" sx={{ pt: { sm: 0.4 }, whiteSpace: 'nowrap' }}>
        {meta}
      </Typography>
      <Box sx={{ minWidth: 0, pr: linked ? 3 : 0 }}>{children}</Box>
      {linked && (
        <ArrowOutward className="entry-arrow" sx={{ position: 'absolute', top: { xs: 16, sm: 22 }, right: { xs: 16, sm: 20 }, fontSize: 18, color: 'primary.main' }} />
      )}
    </Box>
  )
}

export function EntryTitle({ children, component = 'h3' }) {
  return (
    <Typography className="entry-title" variant="h5" component={component} sx={{ transition: 'color .2s ease' }}>
      {children}
    </Typography>
  )
}
