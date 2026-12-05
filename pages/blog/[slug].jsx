import NextLink from 'next/link'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import ArrowBack from '@mui/icons-material/ArrowBack'
import Layout from '../../components/Layout'
import MarkdownBody from '../../components/MarkdownBody'
import { formatDate } from '../../components/PostList'
import { getAllPosts, getPost } from '../../lib/posts'
import { withBase } from '../../lib/paths'

export default function Post({ meta, html }) {
  return (
    <Layout title={meta.title} description={meta.description}>
      <Container maxWidth="md">
        <Box sx={{ maxWidth: 720, mx: 'auto' }}>
          <Button component={NextLink} href="/blog/" color="inherit" startIcon={<ArrowBack />} size="small" sx={{ mt: { xs: 4, md: 6 }, ml: -1.5, color: 'text.secondary' }}>
            All writing
          </Button>
          <Box component="header" sx={{ pt: { xs: 4, md: 6 }, pb: { xs: 5, md: 6 } }}>
            <Typography variant="caption" color="text.secondary" component="p" sx={{ mb: 2 }}>
              {formatDate(meta.date)}
              {meta.date ? ' · ' : ''}
              {meta.readingTime} min read
            </Typography>
            <Typography variant="h2" component="h1" sx={{ mb: 2.5 }}>
              {meta.title}
            </Typography>
            {meta.description && (
              <Typography variant="subtitle1" color="text.secondary" sx={{ fontSize: { md: '1.25rem' } }}>
                {meta.description}
              </Typography>
            )}
            {meta.tags.length > 0 && (
              <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 3, flexWrap: "wrap" }}>
                {meta.tags.map((t) => (
                  <Chip key={t} label={t} size="small" variant="outlined" />
                ))}
              </Stack>
            )}
          </Box>
          {meta.cover && (
            <Box component="img" src={withBase(meta.cover)} alt="" sx={{ width: '100%', borderRadius: 2, border: 1, borderColor: 'divider', mb: 6, display: 'block' }} />
          )}
          <MarkdownBody html={html} />
          <Box sx={{ mt: 10, pt: 4, borderTop: 1, borderColor: 'divider' }}>
            <Button component={NextLink} href="/blog/" color="inherit" startIcon={<ArrowBack />} sx={{ ml: -1.5 }}>
              Back to all writing
            </Button>
          </Box>
        </Box>
      </Container>
    </Layout>
  )
}

export async function getStaticPaths() {
  return { paths: getAllPosts().map((p) => ({ params: { slug: p.slug } })), fallback: false }
}

export async function getStaticProps({ params }) {
  const post = await getPost(params.slug)
  if (!post) return { notFound: true }
  return { props: post }
}
