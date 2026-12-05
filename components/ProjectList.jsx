import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ArrowOutward from '@mui/icons-material/ArrowOutward'

// Compact two-column grid of side projects; each card is a single link.
export default function ProjectList({ projects }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
      {projects.map((p) => (
        <Box
          key={p.name}
          component="a"
          href={p.href}
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            display: 'block',
            p: 2.5,
            border: 1,
            borderColor: 'divider',
            borderRadius: 2,
            textDecoration: 'none',
            color: 'inherit',
            transition: 'border-color .2s ease, background-color .2s ease',
            '& .arrow': { transition: 'transform .2s ease, opacity .2s ease', opacity: 0.35 },
            '&:hover': { borderColor: 'text.primary', bgcolor: 'background.paper' },
            '&:hover .arrow': { transform: 'translate(2px, -2px)', opacity: 1 },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1, mb: 0.75 }}>
            <Typography variant="h6" component="h3" sx={{ fontWeight: 500 }}>
              {p.name}
            </Typography>
            <ArrowOutward className="arrow" sx={{ fontSize: 16 }} />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            {p.description}
          </Typography>
          <Typography variant="caption" color="text.disabled">
            {p.tech}
          </Typography>
        </Box>
      ))}
    </Box>
  )
}
