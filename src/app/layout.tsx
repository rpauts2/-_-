import type {Metadata} from 'next';
import './globals.css';
import { Providers } from './providers';
import { Toaster } from '@/components/ui/toaster';
import { Inter, Literata } from 'next/font/google';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Бомж Симулятор - От нищеты к успеху',
  description: 'Текстовый симулятор выживания - от бомжа к успешному предпринимателю',
  manifest: '/manifest.json',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Бомж Симулятор'
  },
  icons: [
    { rel: 'icon', url: '/img/icon-192x192.png' },
    { rel: 'apple-touch-icon', url: '/img/icon-192x192.png' }
  ]
};

export const dynamic = 'force-dynamic';

const fontBody = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-body',
});

const fontHeadline = Literata({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-headline',
});


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cacheVersion = Math.random().toString(36).substring(7);
  
  return (
    <html lang="ru" className="dark" suppressHydrationWarning>
      <head>
        <meta httpEquiv="Cache-Control" content="no-cache, no-store, must-revalidate, max-age=0" />
        <meta httpEquiv="Pragma" content="no-cache" />
        <meta httpEquiv="Expires" content="0" />
        <script dangerouslySetInnerHTML={{
          __html: `
            if ('caches' in window) {
              caches.keys().then(names => names.forEach(name => caches.delete(name)));
            }
            document.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
              link.href = link.href + (link.href.includes('?') ? '&' : '?') + 'v=' + Date.now();
            });
            window.addEventListener('load', () => {
              document.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
                if (!link.href.includes('?v=')) {
                  link.href = link.href + (link.href.includes('?') ? '&' : '?') + 'v=' + Date.now();
                }
              });
            });
          `
        }} />
        <meta httpEquiv="Cache-Control" content="no-cache, no-store, must-revalidate" />
        <meta httpEquiv="Pragma" content="no-cache" />
        <meta httpEquiv="Expires" content="0" />
      </head>
      <body className={cn("font-body antialiased", fontBody.variable, fontHeadline.variable)}>
        <Providers>
          <div className="min-h-screen bg-background text-foreground">
            {children}
          </div>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
