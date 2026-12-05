import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import { siteConfig } from '../config/site'

export default function CareerTimeline() {
  const career = [...siteConfig.career].reverse()
  return (
    <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, position: 'relative' }}>
      <Box sx={{ position: 'absolute', left: 5, top: 10, bottom: 10, width: '1px', bgcolor: 'divider' }} />
      {career.map((item, i) => (
        <Box component="li" key={i} sx={{ position: 'relative', pl: 4, pb: i === career.length - 1 ? 0 : 4.5 }}>
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              top: 8,
              width: 11,
              height: 11,
              borderRadius: '50%',
              border: 1.5,
              borderColor: 'text.primary',
              bgcolor: item.current ? 'text.primary' : 'background.default',
            }}
          />
          <Typography variant="caption" color="text.secondary" component="p" sx={{ mb: 0.5 }}>
            {item.period}
          </Typography>
          <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: "center", flexWrap: "wrap" }}>
            <Typography variant="h5" component="h3">
              {item.role}
            </Typography>
            {item.current && <Chip label="Current" size="small" color="primary" />}
            {item.type === 'internship' && <Chip label="Internship" size="small" variant="outlined" />}
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {item.company}
          </Typography>
          {item.description && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              {item.description}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  )
}
