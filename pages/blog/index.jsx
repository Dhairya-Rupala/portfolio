import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Layout from '../../components/Layout'
import PostList from '../../components/PostList'
import { getAllPosts, getNavPosts } from '../../lib/posts'

export default function Blog({ posts }) {
  return (
    <Layout title="Writing" description="Notes on code, craft, books, mountains and music.">
      <Container maxWidth="lg">
        <Box sx={{ display: { md: 'grid' }, gridTemplateColumns: 'minmax(0, 5fr) minmax(0, 7fr)', columnGap: 10, pt: { xs: 7, md: 12 } }}>
          <Box component="header" sx={{ position: { md: 'sticky' }, top: 120, alignSelf: 'start', pb: { xs: 5, md: 0 } }}>
            <Typography data-reveal style={{ '--i': 0 }} variant="overline" component="p" sx={{ color: 'primary.main', mb: 1.5 }}>
              Writing · {posts.length} {posts.length === 1 ? 'post' : 'posts'}
            </Typography>
            <Typography data-reveal style={{ '--i': 1 }} variant="h2" component="h1" sx={{ mb: 2 }}>
              Thoughts & notes
            </Typography>
            <Typography data-reveal style={{ '--i': 2 }} variant="body1" color="text.secondary" sx={{ maxWidth: '36ch' }}>
              Long-form notes on what I build and learn: systems, tooling and the occasional detour.
            </Typography>
          </Box>
          <Box sx={{ minWidth: 0 }}>
            {posts.length ? (
              <PostList posts={posts} />
            ) : (
              <Typography color="text.secondary">Nothing here yet. Words are being gathered.</Typography>
            )}
          </Box>
        </Box>
      </Container>
    </Layout>
  )
}

export async function getStaticProps() {
  return { props: { posts: getAllPosts(), navPosts: getNavPosts() } }
}
