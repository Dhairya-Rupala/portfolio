import NextLink from 'next/link'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import ArrowForward from '@mui/icons-material/ArrowForward'
import Layout from '../components/Layout'
import Section from '../components/Section'
import CareerTimeline from '../components/CareerTimeline'
import PostList from '../components/PostList'
import { SocialLinks } from '../components/Footer'
import { siteConfig } from '../config/site'
import { getAllPosts } from '../lib/posts'

export default function Home({ posts }) {
  const { name, title, tagline, bio, interests, education, social } = siteConfig

  return (
    <Layout>
      <Container maxWidth="md">
        {/* Hero */}
        <Box component="header" sx={{ pt: { xs: 10, md: 16 }, pb: { xs: 8, md: 12 } }}>
          <Typography variant="overline" color="text.secondary" component="p" sx={{ mb: 3 }}>
            {title} · Sprinklr
          </Typography>
          <Typography variant="h1" sx={{ mb: 3, maxWidth: '14ch' }}>
            {name}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" sx={{ fontSize: { xs: '1.15rem', md: '1.35rem' }, maxWidth: '38ch', mb: 5 }}>
            {tagline}
          </Typography>
          <Stack direction="row" spacing={1.5} useFlexGap sx={{ alignItems: "center", flexWrap: "wrap" }}>
            <Button component={NextLink} href="/blog/" variant="contained" endIcon={<ArrowForward />}>
              Read my writing
            </Button>
            {social.email && (
              <Button component="a" href={`mailto:${social.email}`} variant="outlined" color="inherit" sx={{ borderColor: 'divider' }}>
                Get in touch
              </Button>
            )}
            <Box sx={{ ml: { sm: 1 }, flexShrink: 0 }}>
              <SocialLinks size="medium" />
            </Box>
          </Stack>
        </Box>

        <Section label="About">
          <Stack spacing={2.5}>
            {bio.map((p, i) => (
              <Typography key={i} variant="body1" sx={{ fontSize: { md: '1.125rem' }, maxWidth: '62ch' }}>
                {p}
              </Typography>
            ))}
          </Stack>
          <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 4, flexWrap: "wrap" }}>
            {interests.map((i) => (
              <Chip key={i} label={i} variant="outlined" />
            ))}
          </Stack>
        </Section>

        <Section label="Experience">
          <CareerTimeline />
        </Section>

        <Section label="Education">
          {education.map((edu, i) => (
            <Box key={i} sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', gap: 1 }}>
              <Box>
                <Typography variant="h5" component="h3">
                  {edu.institution}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {edu.degree}
                  {edu.minor ? ` · ${edu.minor}` : ''}
                </Typography>
              </Box>
              <Typography variant="caption" color="text.secondary">
                {edu.year}
              </Typography>
            </Box>
          ))}
        </Section>

        <Section label="Writing">
          {posts.length ? (
            <>
              <PostList posts={posts} />
              <Button component={NextLink} href="/blog/" color="inherit" endIcon={<ArrowForward />} sx={{ mt: 3, ml: -1.5 }}>
                All posts
              </Button>
            </>
          ) : (
            <Typography color="text.secondary">Nothing published yet.</Typography>
          )}
        </Section>
      </Container>
    </Layout>
  )
}

export async function getStaticProps() {
  return { props: { posts: getAllPosts().slice(0, 3) } }
}
