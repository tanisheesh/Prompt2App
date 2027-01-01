import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { SITE_NAME, SITE_URL } from '@/lib/site';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jetbrains-mono',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0C0C0E',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Prompt2App — Turn Plain English into Working Web Apps',
    template: '%s | Prompt2App',
  },
  description:
    'Describe any web app in plain English or voice and generate a complete, interactive, downloadable HTML5 application in seconds. Powered by Groq LPU.',
  applicationName: 'Prompt2App',
  keywords: [
    'Prompt2App',
    'AI Web App Builder',
    'Text to Web App',
    'HTML App Generator',
    'Groq AI App Builder',
    'Instant Prototype Generator',
    'No-Code AI Studio',
    'Tanish Poddar',
  ],
  authors: [
    { name: 'Tanish Poddar', url: 'https://tanisheesh.in' },
    { name: 'Nishant', url: 'https://github.com/nishant-codess' },
  ],
  creator: 'Tanish Poddar',
  publisher: 'Prompt2App',
  openGraph: { type: 'website', locale: 'en_US', siteName: SITE_NAME },
  twitter: { card: 'summary_large_image', creator: '@tanisheesh' },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark scroll-smooth ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-body antialiased bg-background text-foreground">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
