import Head from 'next/head'
import Navbar from '../components/Navbar'
import CareerTimeline from '../components/CareerTimeline'
import Footer from '../components/Footer'
import { siteConfig } from '../config/site'

export default function Home() {
  const { name, title, bio, interests, education } = siteConfig

  return (
    <>
      <Head>
        <title>{name}</title>
        <meta name="description" content={`${name} — ${title}`} />
      </Head>

      <div className="dot-grid min-h-screen" style={{ background: 'var(--bg)' }}>
        <Navbar />

        <main className="max-w-2xl mx-auto px-6 pt-16 pb-8">

          {/* ── Hero ── */}
          <section className="mb-16 fade-up fade-up-1">
            <p
              className="font-mono-custom text-xs uppercase tracking-widest mb-4"
              style={{ color: 'var(--accent)', letterSpacing: '0.15em' }}
            >
              hello, world
            </p>

            <h1
              className="text-3xl sm:text-4xl font-medium mb-2 leading-tight"
              style={{ color: 'var(--fg)', fontFamily: "'Fraunces', Georgia, serif" }}
            >
              {name}
            </h1>

            <p
              className="text-base font-mono-custom mb-8"
              style={{ color: 'var(--fg-muted)' }}
            >
              {title} · Sprinklr
            </p>

            {/* Interests row */}
            <div className="flex flex-wrap gap-2 mb-10">
              {interests.map((interest) => (
                <span
                  key={interest}
                  className="font-mono-custom text-xs px-3 py-1 rounded-full"
                  style={{
                    background: 'var(--accent-subtle)',
                    color: 'var(--fg-muted)',
                    border: '1px solid var(--border)',
                    letterSpacing: '0.06em',
                  }}
                >
                  {interest}
                </span>
              ))}
            </div>
          </section>

          {/* ── Divider ── */}
          <hr className="divider mb-12 fade-up fade-up-2" />

          {/* ── Bio ── */}
          <section className="mb-14 fade-up fade-up-2">
            <h2
              className="font-mono-custom text-xs tracking-widest uppercase mb-6"
              style={{ color: 'var(--fg-muted)', letterSpacing: '0.15em' }}
            >
              about
            </h2>

            <div className="space-y-4">
              {bio.map((para, i) => (
                <p
                  key={i}
                  className="text-base leading-relaxed"
                  style={{ color: 'var(--fg)', opacity: 0.9 }}
                >
                  {para}
                </p>
              ))}
            </div>
          </section>

          {/* ── Education ── */}
          <section className="mb-14 fade-up fade-up-3">
            <h2
              className="font-mono-custom text-xs tracking-widest uppercase mb-6"
              style={{ color: 'var(--fg-muted)', letterSpacing: '0.15em' }}
            >
              education
            </h2>

            {education.map((edu, i) => (
              <div key={i} className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium" style={{ color: 'var(--fg)' }}>
                    {edu.institution}
                  </p>
                  <p className="text-sm" style={{ color: 'var(--fg-muted)' }}>
                    {edu.degree}
                    {edu.minor && (
                      <span style={{ color: 'var(--accent)' }}> · {edu.minor}</span>
                    )}
                  </p>
                </div>
                <span
                  className="font-mono-custom text-xs shrink-0"
                  style={{ color: 'var(--fg-muted)' }}
                >
                  {edu.year}
                </span>
              </div>
            ))}
          </section>

          {/* ── Divider ── */}
          <hr className="divider mb-12" />

          {/* ── Career ── */}
          <CareerTimeline />

        </main>

        <Footer />
      </div>
    </>
  )
}

// Static generation — no data fetching needed for a static portfolio
export async function getStaticProps() {
  return { props: {} }
}
