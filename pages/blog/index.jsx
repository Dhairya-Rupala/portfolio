import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Layout from '../../components/Layout'
import PostList from '../../components/PostList'
import { getAllPosts, getNavPosts } from '../../lib/posts'

export default function Blog({ posts }) {
  return (
    <Layout title="Writing" description="Notes on code, craft, books, mountains and music.">
      <Container maxWidth="md">
        <Box component="header" sx={{ pt: { xs: 10, md: 14 }, pb: { xs: 6, md: 8 } }}>
          <Typography data-reveal style={{ '--i': 0 }} variant="overline" color="text.secondary" component="p" sx={{ mb: 2 }}>
            Writing
          </Typography>
          <Typography data-reveal style={{ '--i': 1 }} variant="h2" component="h1" sx={{ mb: 2 }}>
            Thoughts & notes
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" sx={{ maxWidth: '48ch' }}>
            Occasional writing on code, craft, books, mountains and music.
          </Typography>
        </Box>
        {posts.length ? (
          <PostList posts={posts} />
        ) : (
          <Typography color="text.secondary" sx={{ py: 6, borderTop: 1, borderColor: 'divider' }}>
            Nothing here yet. Words are being gathered.
          </Typography>
        )}
      </Container>
    </Layout>
  )
}

export async function getStaticProps() {
  return { props: { posts: getAllPosts(), navPosts: getNavPosts() } }
}
