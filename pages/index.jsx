import { useEffect, useState } from 'react'
import NextLink from 'next/link'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import ArrowForward from '@mui/icons-material/ArrowForward'
import Layout from '../components/Layout'
import Section from '../components/Section'
import CareerTimeline from '../components/CareerTimeline'
import PostList from '../components/PostList'
import EntryCard, { EntryTitle } from '../components/EntryCard'
import ThemeToggle from '../components/ThemeToggle'
import { Monogram } from '../components/Navbar'
import { SocialLinks } from '../components/Footer'
import { useCommandMenu, Kbd } from '../components/CommandMenu'
import { siteConfig } from '../config/site'
import { getAllPosts, getNavPosts } from '../lib/posts'

const sections = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'writing', label: 'Writing' },
]

// Highlights the section currently in view in the sidebar nav.
function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean)
    const onScroll = () => {
      let current = ids[0]
      for (const el of els) if (el.getBoundingClientRect().top < window.innerHeight * 0.35) current = el.id
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = ids[ids.length - 1]
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [ids])
  return active
}

function SideNav() {
  const active = useActiveSection(sections.map((s) => s.id))
  return (
    <Box component="nav" aria-label="Sections" sx={{ display: { xs: 'none', md: 'block' }, mt: 7 }}>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {sections.map((s) => {
          const on = s.id === active
          return (
            <Box component="li" key={s.id}>
              <Box
                component="a"
                href={`#${s.id}`}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 2,
                  py: 0.9,
                  textDecoration: 'none',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: on ? 'text.primary' : 'text.disabled',
                  transition: 'color .2s ease',
                  '&::before': {
                    content: '""',
                    height: '1px',
                    width: on ? 56 : 28,
                    bgcolor: on ? 'primary.main' : 'text.disabled',
                    transition: 'width .25s ease, background-color .25s ease',
                  },
                  '&:hover': { color: 'text.primary', '&::before': { width: 56 } },
                }}
              >
                {s.label}
              </Box>
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}

export default function Home({ posts }) {
  const { name, title, tagline, bio, interests, education, social } = siteConfig
  const { open } = useCommandMenu()

  return (
    <Layout bare>
      <Container maxWidth="lg">
        <Box sx={{ display: { md: 'grid' }, gridTemplateColumns: 'minmax(0, 5fr) minmax(0, 7fr)', columnGap: 10 }}>
          {/* Sidebar: identity, section nav and links. Sticky on wide screens. */}
          <Box
            component="header"
            sx={{
              position: { md: 'sticky' },
              top: 0,
              height: { md: '100vh' },
              display: 'flex',
              flexDirection: 'column',
              pt: { xs: 6, md: 12 },
              pb: { xs: 6, md: 10 },
            }}
          >
            <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: { xs: 5, md: 6 } }}>
              <Monogram size={40} />
              <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                <Button component={NextLink} href="/blog/" color="inherit" size="small" sx={{ color: 'text.secondary', minWidth: 0, px: 1.5, '&:hover': { color: 'text.primary' } }}>
                  Writing
                </Button>
                <Button onClick={open} color="inherit" size="small" aria-label="Open command menu" sx={{ display: { xs: 'none', sm: 'inline-flex' }, minWidth: 0, px: 1 }}>
                  <Kbd sx={{ fontSize: '0.75rem' }}>⌘K</Kbd>
                </Button>
                <ThemeToggle />
              </Stack>
            </Stack>

            <Typography data-reveal style={{ '--i': 0 }} variant="h1" sx={{ fontSize: { xs: '2.5rem', md: '3rem' } }}>
              {name}
            </Typography>
            <Typography data-reveal style={{ '--i': 1 }} variant="h5" component="p" sx={{ mt: 1.5, fontWeight: 500, color: 'text.primary' }}>
              {title}{' '}
              <Box component="span" sx={{ color: 'text.secondary' }}>
                at Sprinklr
              </Box>
            </Typography>
            <Typography data-reveal style={{ '--i': 2 }} variant="body1" color="text.secondary" sx={{ mt: 2.5, maxWidth: '34ch' }}>
              {tagline}
            </Typography>

            <SideNav />

            <Stack data-reveal style={{ '--i': 3 }} direction="row" spacing={2} useFlexGap sx={{ mt: { xs: 4, md: 'auto' }, alignItems: 'center', flexWrap: 'wrap' }}>
              <Box sx={{ ml: -1 }}>
                <SocialLinks size="medium" withRss />
              </Box>
              {social.email && (
                <Button component="a" href={`mailto:${social.email}`} variant="contained" size="small" endIcon={<ArrowForward />}>
                  Get in touch
                </Button>
              )}
            </Stack>
          </Box>

          {/* Content */}
          <Box component="main" sx={{ pt: { md: 12 }, minWidth: 0 }}>
            <Section id="about" label="About">
              <Stack spacing={2.25}>
                {bio.map((p, i) => (
                  <Typography key={i} variant="body1" color="text.secondary" sx={{ '&:first-of-type': { color: 'text.primary' } }}>
                    {p}
                  </Typography>
                ))}
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
                <Box component="span" sx={{ color: 'text.disabled', mr: 1 }}>
                  Off the clock
                </Box>
                {interests.join(' · ')}
              </Typography>
            </Section>

            <Section id="experience" label="Experience">
              <CareerTimeline />
            </Section>

            <Section id="education" label="Education">
              <Stack spacing={0.5}>
                {education.map((edu, i) => (
                  <Box key={i}>
                  <EntryCard meta={edu.year}>
                    <EntryTitle>{edu.institution}</EntryTitle>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                      {edu.degree}
                      {edu.minor ? ` · ${edu.minor}` : ''}
                    </Typography>
                  </EntryCard>
                  </Box>
                ))}
              </Stack>
            </Section>

            <Section id="writing" label="Writing">
              {posts.length ? (
                <>
                  <PostList posts={posts} />
                  <Button component={NextLink} href="/blog/" color="inherit" endIcon={<ArrowForward />} sx={{ mt: 2, ml: -1, fontWeight: 600, '&:hover': { color: 'primary.main', bgcolor: 'transparent' } }}>
                    All writing
                  </Button>
                </>
              ) : (
                <Typography color="text.secondary">Nothing published yet.</Typography>
              )}
            </Section>

            <Typography variant="caption" color="text.disabled" component="p" sx={{ pb: 8, maxWidth: '52ch' }}>
              © {new Date().getFullYear()} {name}. Written in Markdown, built with Next.js and Material UI, hosted on GitHub Pages.
            </Typography>
          </Box>
        </Box>
      </Container>
    </Layout>
  )
}

export async function getStaticProps() {
  return { props: { posts: getAllPosts().slice(0, 3), navPosts: getNavPosts() } }
}
