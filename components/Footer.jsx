import { siteConfig } from '../config/site'

export default function Footer() {
  const { social, name } = siteConfig
  const year = new Date().getFullYear()

  return (
    <footer
      className="mt-20 py-8"
      style={{ borderTop: '1px solid var(--border)' }}
    >
      <div className="max-w-2xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <span
          className="font-mono-custom text-xs"
          style={{ color: 'var(--fg-muted)', letterSpacing: '0.05em' }}
        >
          © {year} {name}
        </span>

        <div className="flex items-center gap-4">
          {social.github && (
            <a
              href={social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-custom text-xs uppercase tracking-widest transition-opacity hover:opacity-60"
              style={{ color: 'var(--fg-muted)', letterSpacing: '0.12em' }}
            >
              github
            </a>
          )}
          {social.linkedin && (
            <a
              href={social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-custom text-xs uppercase tracking-widest transition-opacity hover:opacity-60"
              style={{ color: 'var(--fg-muted)', letterSpacing: '0.12em' }}
            >
              linkedin
            </a>
          )}
          {social.email && (
            <a
              href={`mailto:${social.email}`}
              className="font-mono-custom text-xs uppercase tracking-widest transition-opacity hover:opacity-60"
              style={{ color: 'var(--fg-muted)', letterSpacing: '0.12em' }}
            >
              email
            </a>
          )}
        </div>
      </div>
    </footer>
  )
}
