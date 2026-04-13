import { siteConfig } from '../config/site'

export default function CareerTimeline() {
  const { career } = siteConfig

  return (
    <section className="fade-up fade-up-4">
      <h2
        className="font-mono-custom text-xs tracking-widest uppercase mb-8"
        style={{ color: 'var(--fg-muted)', letterSpacing: '0.15em' }}
      >
        career path
      </h2>

      <div className="relative">
        {/* Vertical line */}
        <div
          className="absolute left-0 top-2 bottom-2 w-px"
          style={{ background: 'var(--border)' }}
        />

        <div className="space-y-8 pl-8">
          {career.map((item, index) => (
            <div key={index} className="relative">
              {/* Dot */}
              <div
                className="absolute -left-8 top-1.5 w-2 h-2 rounded-full border"
                style={{
                  background: item.current ? 'var(--accent)' : 'var(--bg)',
                  borderColor: item.current ? 'var(--accent)' : 'var(--border)',
                  transform: 'translateX(-3px)',
                }}
              />

              <div>
                {/* Period */}
                <span
                  className="font-mono-custom text-xs block mb-1"
                  style={{ color: 'var(--fg-muted)', letterSpacing: '0.05em' }}
                >
                  {item.period}
                  {item.type === 'internship' && (
                    <span
                      className="ml-2 text-xs px-1.5 py-0.5 rounded"
                      style={{
                        background: 'var(--accent-subtle)',
                        color: 'var(--accent)',
                        fontSize: '10px',
                        letterSpacing: '0.08em',
                      }}
                    >
                      intern
                    </span>
                  )}
                </span>

                {/* Role */}
                <p
                  className="text-base font-medium mb-0.5"
                  style={{ color: 'var(--fg)' }}
                >
                  {item.role}
                </p>

                {/* Company */}
                <p
                  className="text-sm"
                  style={{ color: 'var(--accent)' }}
                >
                  {item.company}
                  {item.current && (
                    <span
                      className="ml-2 font-mono-custom text-xs"
                      style={{ color: 'var(--fg-muted)' }}
                    >
                      — now
                    </span>
                  )}
                </p>

                {/* Description */}
                {item.description && (
                  <p
                    className="mt-1 text-sm leading-relaxed"
                    style={{ color: 'var(--fg-muted)' }}
                  >
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
