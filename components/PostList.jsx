import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import EntryCard, { EntryTitle } from './EntryCard'

export function formatDate(d) {
  if (!d) return ''
  const date = new Date(d + 'T00:00:00')
  if (Number.isNaN(date.getTime())) return d
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function PostList({ posts }) {
  return (
    <Stack component="ul" spacing={0.5} sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {posts.map((post) => (
        <Box component="li" key={post.slug}>
          <EntryCard href={`/blog/${post.slug}/`} meta={formatDate(post.date)}>
            <EntryTitle>{post.title}</EntryTitle>
            {post.description && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, maxWidth: '62ch' }}>
                {post.description}
              </Typography>
            )}
            <Stack direction="row" spacing={1.5} useFlexGap sx={{ mt: 1.25, flexWrap: 'wrap' }}>
              <Typography variant="caption" color="text.disabled">
                {post.readingTime} min read
              </Typography>
              {post.tags.map((t) => (
                <Typography key={t} variant="caption" sx={{ color: 'primary.main' }}>
                  #{t}
                </Typography>
              ))}
            </Stack>
          </EntryCard>
        </Box>
      ))}
    </Stack>
  )
}
