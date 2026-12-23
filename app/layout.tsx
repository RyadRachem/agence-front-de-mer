import type { Metadata, Viewport } from 'next';
import { Playfair_Display, Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { Toaster } from 'sonner';
import { preconnect } from 'react-dom';
import { siteConfig } from '@/lib/config';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    template: `%s | ${siteConfig.name}`,
    default: `${siteConfig.name} | ${siteConfig.slogan}`,
  },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.siteUrl),
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#050E24' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Start connecting to the photo servers before the first image is requested
  preconnect('https://res.cloudinary.com');
  preconnect('https://images.unsplash.com');

  return (
    <html lang="fr" suppressHydrationWarning data-scroll-behavior="smooth">
      <body
        className={`${playfair.variable} ${inter.variable} font-body bg-blanc-casse text-marine antialiased dark:bg-nuit dark:text-blanc-casse`}
      >
        <ThemeProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              className: 'font-body',
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
