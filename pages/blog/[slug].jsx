import NextLink from 'next/link'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import ArrowBack from '@mui/icons-material/ArrowBack'
import Layout from '../../components/Layout'
import MarkdownBody from '../../components/MarkdownBody'
import TableOfContents from '../../components/TableOfContents'
import ReadingProgress from '../../components/ReadingProgress'
import { formatDate } from '../../components/PostList'
import { getAllPosts, getPost, getNavPosts } from '../../lib/posts'
import { withBase } from '../../lib/paths'

function PostNavLink({ post, label, align }) {
  if (!post) return <Box />
  return (
    <Box
      component={NextLink}
      href={`/blog/${post.slug}/`}
      sx={{
        display: 'block',
        p: 2.5,
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
        textDecoration: 'none',
        color: 'inherit',
        textAlign: align,
        transition: 'border-color .2s',
        '&:hover': { borderColor: 'primary.main', bgcolor: 'background.paper' },
      }}
    >
      <Typography variant="overline" component="p" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h6" component="p" sx={{ fontWeight: 500 }}>
        {post.title}
      </Typography>
    </Box>
  )
}

export default function Post({ meta, html, toc, newer, older }) {
  const showToc = toc.length >= 3
  return (
    <Layout title={meta.title} description={meta.description}>
      <ReadingProgress />
      <Container maxWidth="lg">
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: showToc ? 'minmax(0, 1fr) minmax(0, 720px) minmax(0, 1fr)' : 'minmax(0, 1fr)' }, columnGap: 6 }}>
          <Box sx={{ display: { xs: 'none', lg: showToc ? 'block' : 'none' } }} />
          <Box sx={{ maxWidth: 720, width: '100%', minWidth: 0, mx: 'auto' }}>
            <Button component={NextLink} href="/blog/" color="inherit" startIcon={<ArrowBack />} size="small" sx={{ mt: { xs: 4, md: 6 }, ml: -1.5, color: 'text.secondary' }}>
              All writing
            </Button>
            <Box component="header" sx={{ pt: { xs: 4, md: 6 }, pb: { xs: 5, md: 6 } }}>
              <Typography data-reveal style={{ '--i': 0 }} variant="caption" color="text.secondary" component="p" sx={{ mb: 2 }}>
                {formatDate(meta.date)}
                {meta.date ? ' · ' : ''}
                {meta.readingTime} min read
              </Typography>
              <Typography data-reveal style={{ '--i': 1 }} variant="h2" component="h1" sx={{ mb: 2.5 }}>
                {meta.title}
              </Typography>
              {meta.description && (
                <Typography data-reveal style={{ '--i': 2 }} variant="subtitle1" color="text.secondary" sx={{ fontSize: { md: '1.25rem' } }}>
                  {meta.description}
                </Typography>
              )}
              {meta.tags.length > 0 && (
                <Stack direction="row" spacing={1.5} useFlexGap sx={{ mt: 3, flexWrap: 'wrap' }}>
                  {meta.tags.map((t) => (
                    <Typography key={t} variant="caption" sx={{ color: 'primary.main' }}>
                      #{t}
                    </Typography>
                  ))}
                </Stack>
              )}
            </Box>
            {meta.cover && (
              <Box component="img" src={withBase(meta.cover)} alt="" sx={{ width: '100%', borderRadius: 2, border: 1, borderColor: 'divider', mb: 6, display: 'block' }} />
            )}
            <MarkdownBody html={html} />
            {(newer || older) && (
              <Box sx={{ mt: 10, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
                <PostNavLink post={older} label="← Older" align="left" />
                <PostNavLink post={newer} label="Newer →" align="right" />
              </Box>
            )}
            <Box sx={{ mt: 6, pt: 4, borderTop: 1, borderColor: 'divider' }}>
              <Button component={NextLink} href="/blog/" color="inherit" startIcon={<ArrowBack />} sx={{ ml: -1.5 }}>
                Back to all writing
              </Button>
            </Box>
          </Box>
          {showToc && (
            <Box sx={{ display: { xs: 'none', lg: 'block' }, pt: 30 }}>
              <TableOfContents toc={toc} />
            </Box>
          )}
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
  return { props: { ...post, navPosts: getNavPosts() } }
}
