import { useTheme } from './ThemeContext'

export default function Navbar() {
  const { theme, toggle } = useTheme()

  return (
    <header
      style={{
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg)',
      }}
      className="sticky top-0 z-50 transition-all"
    >
      <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Monogram */}
        <a
          href="/"
          className="font-mono-custom text-sm tracking-widest uppercase"
          style={{ color: 'var(--accent)', letterSpacing: '0.15em' }}
        >
          DR
        </a>

        {/* Right: nav links + toggle */}
        <div className="flex items-center gap-6">
          <nav className="hidden sm:flex items-center gap-5">
            <a
              href="/"
              className="font-mono-custom text-xs tracking-widest uppercase transition-opacity hover:opacity-60"
              style={{ color: 'var(--fg-muted)', letterSpacing: '0.12em' }}
            >
              home
            </a>
            <a
              href="/blogs"
              className="font-mono-custom text-xs tracking-widest uppercase transition-opacity hover:opacity-60"
              style={{ color: 'var(--fg-muted)', letterSpacing: '0.12em' }}
            >
              writing
            </a>
          </nav>

          {/* Theme toggle — text label with dot indicator */}
          <button
            onClick={toggle}
            className="theme-toggle flex items-center gap-1.5"
            aria-label="Toggle theme"
          >
            <span
              className="font-mono-custom text-xs uppercase"
              style={{ letterSpacing: '0.1em' }}
            >
              {theme === 'dark' ? 'light' : 'dark'}
            </span>
            <span
              style={{
                width: '5px',
                height: '5px',
                borderRadius: '50%',
                background: theme === 'dark' ? 'var(--fg-muted)' : 'var(--accent)',
                display: 'inline-block',
                transition: 'background 0.3s ease',
              }}
            />
          </button>
        </div>
      </div>
    </header>
  )
}
