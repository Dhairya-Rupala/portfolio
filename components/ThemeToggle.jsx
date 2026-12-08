import { useEffect, useState } from 'react'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { useColorScheme } from '@mui/material/styles'
import LightModeOutlined from '@mui/icons-material/LightModeOutlined'
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined'

export default function ThemeToggle() {
  const { mode, systemMode, setMode } = useColorScheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const current = mode === 'system' ? systemMode : mode
  const next = current === 'dark' ? 'light' : 'dark'

  return (
    <Tooltip title={mounted ? `Switch to ${next} mode` : 'Toggle theme'}>
      <IconButton
        size="small"
        aria-label="Toggle colour theme"
        onClick={() => setMode(next)}
        sx={{ width: 34, height: 34, color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
      >
        {mounted && current === 'dark' ? <LightModeOutlined fontSize="small" /> : <DarkModeOutlined fontSize="small" />}
      </IconButton>
    </Tooltip>
  )
}
