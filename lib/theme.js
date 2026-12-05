import { createTheme, responsiveFontSizes } from '@mui/material/styles'

// Black & ivory palette. "Powdery" ivory for light, near-black for dark.
const ivory = {
  50: '#FCFAF5',
  100: '#F7F3EA',
  200: '#EFE9DC',
  300: '#E2DACA',
}
const ink = {
  900: '#0B0B0A',
  800: '#141413',
  700: '#1D1D1B',
  600: '#2A2A27',
}

const serif = '"Fraunces Variable", "Iowan Old Style", Georgia, serif'
const sans = '"Inter Variable", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif'
const mono = '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace'

export const fonts = { serif, sans, mono }

let theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: {
    light: {
      palette: {
        mode: 'light',
        primary: { main: ink[900], contrastText: ivory[100] },
        secondary: { main: '#6B655B' },
        background: { default: ivory[100], paper: ivory[50] },
        text: { primary: ink[900], secondary: '#57524A', disabled: '#9A9488' },
        divider: 'rgba(11, 11, 10, 0.12)',
        action: { hover: 'rgba(11, 11, 10, 0.04)' },
      },
    },
    dark: {
      palette: {
        mode: 'dark',
        primary: { main: ivory[100], contrastText: ink[900] },
        secondary: { main: '#A8A196' },
        background: { default: ink[900], paper: ink[800] },
        text: { primary: ivory[100], secondary: '#B3AC9F', disabled: '#6E695F' },
        divider: 'rgba(247, 243, 234, 0.12)',
        action: { hover: 'rgba(247, 243, 234, 0.05)' },
      },
    },
  },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: sans,
    htmlFontSize: 16,
    fontSize: 15,
    // Type scale: ~1.25 (major third) for body steps, wider for display.
    h1: { fontFamily: serif, fontWeight: 400, fontSize: '3.815rem', lineHeight: 1.05, letterSpacing: '-0.025em' },
    h2: { fontFamily: serif, fontWeight: 400, fontSize: '2.441rem', lineHeight: 1.15, letterSpacing: '-0.02em' },
    h3: { fontFamily: serif, fontWeight: 450, fontSize: '1.953rem', lineHeight: 1.2, letterSpacing: '-0.01em' },
    h4: { fontFamily: serif, fontWeight: 500, fontSize: '1.563rem', lineHeight: 1.3 },
    h5: { fontFamily: serif, fontWeight: 500, fontSize: '1.25rem', lineHeight: 1.4 },
    h6: { fontFamily: sans, fontWeight: 600, fontSize: '1rem', lineHeight: 1.5 },
    subtitle1: { fontSize: '1.125rem', lineHeight: 1.6, fontWeight: 400 },
    subtitle2: { fontSize: '0.9375rem', lineHeight: 1.5, fontWeight: 500 },
    body1: { fontSize: '1.0625rem', lineHeight: 1.75 },
    body2: { fontSize: '0.9375rem', lineHeight: 1.65 },
    overline: { fontFamily: mono, fontSize: '0.72rem', letterSpacing: '0.16em', lineHeight: 2, fontWeight: 500 },
    caption: { fontFamily: mono, fontSize: '0.75rem', letterSpacing: '0.02em' },
    button: { fontFamily: sans, fontWeight: 500, textTransform: 'none', letterSpacing: 0 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '::selection': { background: 'var(--mui-palette-text-primary)', color: 'var(--mui-palette-background-default)' },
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
      styleOverrides: { root: { borderRadius: 999, paddingInline: 18, whiteSpace: 'nowrap', flexShrink: 0 } },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontFamily: mono, fontSize: '0.72rem', letterSpacing: '0.04em', borderRadius: 999 },
      },
    },
    MuiPaper: { defaultProps: { elevation: 0 } },
    MuiAppBar: { defaultProps: { elevation: 0, color: 'transparent' } },
    MuiLink: { defaultProps: { underline: 'hover' } },
  },
})

theme = responsiveFontSizes(theme, { factor: 2.2, variants: ['h1', 'h2', 'h3', 'h4'] })

export default theme
