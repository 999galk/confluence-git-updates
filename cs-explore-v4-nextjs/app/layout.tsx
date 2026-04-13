// app/layout.tsx
import { ReactNode } from 'react'
import { headers } from 'next/headers'
import Script from 'next/script'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

import '@/app/globals.css'
import '../styles/fonts.css'
import '@fortawesome/fontawesome-svg-core/styles.css'
import { config } from '@fortawesome/fontawesome-svg-core'
config.autoAddCss = false

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Check middleware flag for public routes
  const hdrs = await headers()
  const isPublic = hdrs.get('x-public-route') === '1'

  return (
    <html lang="en">
      <head>
        <link
          href="https://frontends.contentsquare.com/@cs-materials/design-tokens@<version>/css/fonts.css"
          rel="stylesheet"
        />
        <link
          href="https://frontends.contentsquare.com/@cs-materials/design-tokens@<version>/css/tokens.css"
          rel="stylesheet"
        />
        <link
          href="https://frontends.contentsquare.com/@cs-materials/common@latest/build/cs-materials-common.css"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"
        />
      </head>
      <body>
        {/* Navbar only needs to know if it's a public page */}
        <Navbar isPublic={isPublic} />
        {children}
        <Footer />

        <Script
          src="https://frontends.contentsquare.com/@cs-materials/common@latest/build/cs-materials-common.esm.js"
          strategy="afterInteractive"
          type="module"
        />
        <Script
          src="https://unpkg.com/amazon-quicksight-embedding-sdk@1.18.1/dist/quicksight-embedding-js-sdk.min.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  )
}
