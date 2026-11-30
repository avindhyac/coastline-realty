import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { SiteIntro } from '@/components/SiteIntro'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { absoluteURL, createPageMetadata, serializeJsonLd, siteDescription, siteName } from '@/utilities/seo'
import { draftMode } from 'next/headers'

import './globals.css'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    <html className={cn(GeistSans.variable, GeistMono.variable)} lang="en" suppressHydrationWarning>
      <head>
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
        <link href="/heldane-test-converted.woff2" rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'RealEstateAgent',
                '@id': absoluteURL('/#organization'),
                name: siteName,
                url: absoluteURL('/'),
                description: siteDescription,
                logo: absoluteURL('/media/coastline-logo-black-trimmed.png'),
                image: absoluteURL('/media/coastline-office.jpeg'),
                areaServed: { '@type': 'Country', name: 'Sri Lanka' },
                ...(process.env.NEXT_PUBLIC_CONTACT_PHONE ? { telephone: process.env.NEXT_PUBLIC_CONTACT_PHONE } : {}),
              },
              {
                '@type': 'WebSite',
                '@id': absoluteURL('/#website'),
                name: siteName,
                url: absoluteURL('/'),
                inLanguage: 'en-LK',
                publisher: { '@id': absoluteURL('/#organization') },
              },
            ],
          }) }}
        />
        <InitTheme />
        {!isEnabled && <SiteIntro />}
        <Providers>
          <AdminBar
            adminBarProps={{
              preview: isEnabled,
            }}
          />

          <Header />
          <div className="pt-[4.75rem] md:pt-[6rem]">
            {children}
          </div>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const { isEnabled } = await draftMode()
  const { alternates: _alternates, ...defaults } = createPageMetadata({ title: siteName, path: '/' })
  const isPreview = isEnabled || process.env.VERCEL_ENV === 'preview'
  return {
    ...defaults,
    metadataBase: new URL(absoluteURL('/')),
    robots: isPreview ? { index: false, follow: false } : {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
    },
  }
}
