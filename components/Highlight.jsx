import Box from '@mui/material/Box'

// A hand-drawn underline that sketches itself in on load (after Delba's
// Rough Notation touch, but in plain SVG so there's no extra dependency).
export default function Highlight({ children, delay = 0.9 }) {
  return (
    <Box component="span" sx={{ position: 'relative', whiteSpace: 'nowrap', color: 'text.primary' }}>
      {children}
      <Box
        component="svg"
        viewBox="0 0 300 20"
        preserveAspectRatio="none"
        aria-hidden="true"
        sx={{
          position: 'absolute',
          left: '-2%',
          bottom: '-0.32em',
          width: '104%',
          height: '0.5em',
          overflow: 'visible',
          pointerEvents: 'none',
          '& path': {
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: 2.4,
            strokeLinecap: 'round',
            strokeDasharray: 340,
            strokeDashoffset: 340,
            animation: `draw-underline 1.1s cubic-bezier(.65,0,.35,1) ${delay}s forwards`,
            vectorEffect: 'non-scaling-stroke',
          },
          '@media (prefers-reduced-motion: reduce)': { '& path': { animation: 'none', strokeDashoffset: 0 } },
        }}
      >
        <path d="M3 13 C 60 6, 120 4, 180 8 S 270 12, 297 6" />
      </Box>
    </Box>
  )
}

// Split a sentence and wrap the highlighted phrase.
export function withHighlight(text, phrase) {
  if (!phrase || !text.includes(phrase)) return text
  const [before, ...rest] = text.split(phrase)
  return (
    <>
      {before}
      <Highlight>{phrase}</Highlight>
      {rest.join(phrase)}
    </>
  )
}
