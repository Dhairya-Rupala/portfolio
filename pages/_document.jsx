import { Html, Head, Main, NextScript } from 'next/document'
import { DocumentHeadTags, documentGetInitialProps } from '@mui/material-nextjs/v14-pagesRouter'
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'

export default function Document(props) {
  return (
    <Html lang="en">
      <Head>
        <DocumentHeadTags {...props} />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#F7F3EA" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0B0B0A" />
        <link rel="icon" href={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/favicon.svg`} type="image/svg+xml" />
      </Head>
      <body>
        <InitColorSchemeScript attribute="class" defaultMode="system" />
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}

Document.getInitialProps = async (ctx) => documentGetInitialProps(ctx)
