import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'

// A content section on the home page. The small heading stays visible on
// phones; on wide screens the sidebar nav does the job, so it gets quieter.
export default function Section({ label, children, id }) {
  return (
    <Box component="section" id={id} aria-label={label} sx={{ scrollMarginTop: { xs: 24, md: 96 }, pb: { xs: 8, md: 12 } }}>
      <Typography
        variant="overline"
        component="h2"
        color="text.secondary"
        sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: { xs: 2.5, md: 3 }, '&::after': { content: '""', flex: 1, height: '1px', bgcolor: 'divider' } }}
      >
        {label}
      </Typography>
      {children}
    </Box>
  )
}
