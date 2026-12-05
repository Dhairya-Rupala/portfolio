import NextLink from 'next/link'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ArrowOutward from '@mui/icons-material/ArrowOutward'

export function formatDate(d) {
  if (!d) return ''
  const date = new Date(d + 'T00:00:00')
  if (Number.isNaN(date.getTime())) return d
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function PostList({ posts }) {
  return (
    <Stack component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {posts.map((post) => (
        <Box component="li" key={post.slug} sx={{ borderBottom: 1, borderColor: 'divider', '&:first-of-type': { borderTop: 1, borderColor: 'divider' } }}>
          <Box
            component={NextLink}
            href={`/blog/${post.slug}/`}
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '120px minmax(0, 1fr) auto' },
              gap: { xs: 0.5, sm: 3 },
              py: 3,
              textDecoration: 'none',
              color: 'inherit',
              '& .arrow': { transition: 'transform .2s ease, opacity .2s ease', opacity: 0.35 },
              '&:hover .arrow': { transform: 'translate(3px, -3px)', opacity: 1 },
              '&:hover .title': { textDecoration: 'underline', textUnderlineOffset: '4px', textDecorationThickness: '1px' },
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ pt: { sm: 0.75 } }}>
              {formatDate(post.date)}
            </Typography>
            <Box>
              <Typography className="title" variant="h5" component="h3" sx={{ mb: 0.5 }}>
                {post.title}
              </Typography>
              {post.description && (
                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: '60ch' }}>
                  {post.description}
                </Typography>
              )}
              <Typography variant="caption" color="text.disabled" component="p" sx={{ mt: 1 }}>
                {post.readingTime} min read{post.tags.length ? ` · ${post.tags.join(' · ')}` : ''}
              </Typography>
            </Box>
            <ArrowOutward className="arrow" fontSize="small" sx={{ display: { xs: 'none', sm: 'block' }, mt: 0.75 }} />
          </Box>
        </Box>
      ))}
    </Stack>
  )
}
