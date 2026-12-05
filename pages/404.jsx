import NextLink from 'next/link'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Layout from '../components/Layout'
import { getNavPosts } from '../lib/posts'

export default function NotFound() {
  return (
    <Layout title="Not found">
      <Container maxWidth="md" sx={{ py: { xs: 14, md: 20 } }}>
        <Typography variant="overline" color="text.secondary" component="p">
          404
        </Typography>
        <Typography variant="h2" component="h1" sx={{ mb: 3 }}>
          This page wandered off.
        </Typography>
        <Button component={NextLink} href="/" variant="contained">
          Go home
        </Button>
      </Container>
    </Layout>
  )
}

export async function getStaticProps() {
  return { props: { navPosts: getNavPosts() } }
}
