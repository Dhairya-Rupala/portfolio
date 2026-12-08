import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'

// A hairline at the very top of the page that fills as you read.
export default function ReadingProgress() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 2,
        zIndex: 1200,
        bgcolor: 'primary.main',
        transformOrigin: '0 50%',
        transform: `scaleX(${progress})`,
        transition: 'transform .1s linear',
      }}
    />
  )
}
