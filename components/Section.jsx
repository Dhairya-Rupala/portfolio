import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'

// Two-column editorial section: small label on the left, content on the right.
export default function Section({ label, children, id }) {
  return (
    <Box component="section" id={id} sx={{ py: { xs: 6, md: 8 }, borderTop: 1, borderColor: 'divider' }}>
      <Grid container spacing={{ xs: 2, md: 6 }}>
        <Grid size={{ xs: 12, md: 3 }}>
          <Typography variant="overline" component="h2" color="text.secondary" sx={{ position: { md: 'sticky' }, top: 96 }}>
            {label}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, md: 9 }}>{children}</Grid>
      </Grid>
    </Box>
  )
}
