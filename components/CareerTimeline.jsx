import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import EntryCard, { EntryTitle } from './EntryCard'
import { siteConfig } from '../config/site'
import { fonts } from '../lib/theme'

function Tag({ children, accent }) {
  return (
    <Box
      component="span"
      sx={{
        fontFamily: fonts.mono,
        fontSize: '0.68rem',
        letterSpacing: '0.04em',
        px: 0.9,
        py: 0.2,
        borderRadius: 1,
        border: 1,
        borderColor: accent ? 'transparent' : 'divider',
        color: accent ? 'primary.main' : 'text.secondary',
        bgcolor: accent ? 'rgba(var(--mui-palette-primary-mainChannel) / 0.12)' : 'transparent',
      }}
    >
      {children}
    </Box>
  )
}

export default function CareerTimeline() {
  const career = [...siteConfig.career].reverse()
  return (
    <Stack component="ol" spacing={0.5} sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {career.map((item, i) => (
        <Box component="li" key={i}>
          <EntryCard meta={item.period}>
            <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
              <EntryTitle>{item.role}</EntryTitle>
              {item.current && <Tag accent>Current</Tag>}
              {item.type === 'internship' && <Tag>Internship</Tag>}
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              {item.company}
            </Typography>
            {item.description && (
              <Typography variant="body2" sx={{ mt: 1 }}>
                {item.description}
              </Typography>
            )}
          </EntryCard>
        </Box>
      ))}
    </Stack>
  )
}
