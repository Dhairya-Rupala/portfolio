import Head from 'next/head'
import Box from '@mui/material/Box'
import Navbar from './Navbar'
import Footer from './Footer'
import { siteConfig } from '../config/site'
import { withBase } from '../lib/paths'

export default function Layout({ title, description, bare = false, children }) {
  const fullTitle = title ? `${title} · ${siteConfig.name}` : `${siteConfig.name} · ${siteConfig.title}`
  const desc = description || `${siteConfig.name}, ${siteConfig.title}. ${siteConfig.tagline}`
  return (
    <>
      <Head>
        <title>{fullTitle}</title>
        <meta name="description" content={desc} />
        <meta property="og:title" content={fullTitle} />
        <meta property="og:description" content={desc} />
        <meta property="og:type" content="website" />
        <link rel="alternate" type="application/rss+xml" title={`${siteConfig.name} · Writing`} href={withBase('/feed.xml')} />
      </Head>
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        {!bare && <Navbar />}
        <Box component="main" sx={{ flex: 1 }}>
          {children}
        </Box>
        {!bare && <Footer />}
      </Box>
    </>
  )
}
