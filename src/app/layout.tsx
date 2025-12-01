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
  const cacheVersion = Date.now();
  
  return (
    <html lang="ru" className="dark" suppressHydrationWarning>
      <head>
        <script src="/service-worker-register.js" />
        <script dangerouslySetInnerHTML={{
          __html: `
            document.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
              if (!link.href.includes('?v=')) {
                link.href = link.href + '?v=' + Date.now();
              }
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
