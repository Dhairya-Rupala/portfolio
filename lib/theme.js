import { createTheme, responsiveFontSizes } from '@mui/material/styles'

// Quiet stone palette: warm greys, soft charcoal for dark, and a single
// muted sage accent. Nothing saturated.
const stone = {
  50: '#F6F5F2',
  100: '#EEECE7',
  200: '#E3E0D9',
  300: '#CFCBC2',
}
const charcoal = {
  900: '#191A18',
  800: '#202120',
  700: '#2A2B29',
}
const sage = { light: '#5E7266', dark: '#9DB0A3' }

const sans = '"Inter Variable", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif'
const mono = '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace'
// Headings use Inter as well, with tighter tracking.
const display = sans

export const fonts = { display, sans, mono }

let theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: {
    light: {
      palette: {
        mode: 'light',
        primary: { main: sage.light, contrastText: stone[50] },
        secondary: { main: '#6F6B64' },
        background: { default: stone[100], paper: stone[50] },
        text: { primary: '#2A2926', secondary: '#66625B', disabled: '#9C978F' },
        divider: 'rgba(42, 41, 38, 0.11)',
        action: { hover: 'rgba(42, 41, 38, 0.04)' },
      },
    },
    dark: {
      palette: {
        mode: 'dark',
        primary: { main: sage.dark, contrastText: charcoal[900] },
        secondary: { main: '#A29E96' },
        background: { default: charcoal[900], paper: charcoal[800] },
        text: { primary: '#E4E1DA', secondary: '#A6A29A', disabled: '#6D6A64' },
        divider: 'rgba(228, 225, 218, 0.10)',
        action: { hover: 'rgba(228, 225, 218, 0.045)' },
      },
    },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: sans,
    htmlFontSize: 16,
    fontSize: 15,
    // Type scale: ~1.25 (major third) for body steps, wider for display.
    h1: { fontFamily: display, fontWeight: 600, fontSize: '3rem', lineHeight: 1.08, letterSpacing: '-0.035em' },
    h2: { fontFamily: display, fontWeight: 600, fontSize: '2.25rem', lineHeight: 1.15, letterSpacing: '-0.03em' },
    h3: { fontFamily: display, fontWeight: 600, fontSize: '1.75rem', lineHeight: 1.25, letterSpacing: '-0.02em' },
    h4: { fontFamily: display, fontWeight: 600, fontSize: '1.4rem', lineHeight: 1.3, letterSpacing: '-0.015em' },
    h5: { fontFamily: display, fontWeight: 550, fontSize: '1.125rem', lineHeight: 1.4, letterSpacing: '-0.01em' },
    h6: { fontFamily: sans, fontWeight: 600, fontSize: '1rem', lineHeight: 1.5 },
    subtitle1: { fontSize: '1.125rem', lineHeight: 1.6, fontWeight: 400 },
    subtitle2: { fontSize: '0.9375rem', lineHeight: 1.5, fontWeight: 500 },
    body1: { fontSize: '1rem', lineHeight: 1.75 },
    body2: { fontSize: '0.9375rem', lineHeight: 1.65 },
    overline: { fontFamily: mono, fontSize: '0.7rem', letterSpacing: '0.14em', lineHeight: 2, fontWeight: 500 },
    caption: { fontFamily: mono, fontSize: '0.75rem', letterSpacing: '0.02em' },
    button: { fontFamily: sans, fontWeight: 500, textTransform: 'none', letterSpacing: 0 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '::selection': { background: 'rgba(var(--mui-palette-primary-mainChannel) / 0.25)' },
        html: { WebkitFontSmoothing: 'antialiased', scrollBehavior: 'smooth' },
        body: { transition: 'background-color .25s ease, color .25s ease' },
        a: { color: 'inherit' },
        '@keyframes draw-underline': { to: { strokeDashoffset: 0 } },
        '@keyframes reveal': { from: { opacity: 0, transform: 'translateY(10px)', filter: 'blur(4px)' }, to: { opacity: 1, transform: 'none', filter: 'none' } },
        // Staggered entrance: <Box data-reveal style={{ '--i': 2 }}>
        '[data-reveal]': { animation: 'reveal .7s cubic-bezier(.2,.7,.2,1) both', animationDelay: 'calc(var(--i, 0) * 90ms)' },
        '@media (prefers-reduced-motion: reduce)': { '[data-reveal]': { animation: 'none' } },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 8, paddingInline: 16, whiteSpace: 'nowrap', flexShrink: 0 } },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontFamily: mono, fontSize: '0.7rem', letterSpacing: '0.03em', borderRadius: 6 },
      },
    },
    MuiPaper: { defaultProps: { elevation: 0 } },
    MuiAppBar: { defaultProps: { elevation: 0, color: 'transparent' } },
    MuiLink: { defaultProps: { underline: 'hover' } },
  },
})

theme = responsiveFontSizes(theme, { factor: 1.8, variants: ['h1', 'h2', 'h3'] })

export default theme
