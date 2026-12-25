import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';
import { CommandPalette } from '../components/CommandPalette';
import { Cursor } from '../components/Cursor';
import { Footer } from '../components/Footer';
import { SmoothScroll } from '../components/motion/SmoothScroll';
import { Nav } from '../components/Nav';
import { PageTransition } from '../components/PageTransition';
import { Preloader } from '../components/Preloader';

export const metadata: Metadata = {
  title: 'MARVELVERSE — The Multiverse Archive',
  description: 'An experimental, comics-first digital archive suspended between every Marvel universe.',
};

export const viewport: Viewport = {
  themeColor: '#0B0B0C',
  colorScheme: 'dark',
};

const SEEN_SCRIPT = `try{if(sessionStorage.getItem('mv:seen')==='1'||matchMedia('(prefers-reduced-motion:reduce)').matches){document.documentElement.dataset.seen='1';var s=document.createElement('style');s.textContent='.mv-preloader{display:none!important}';document.head.appendChild(s);}}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://cdn.marvel.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://i.annihil.us" />
        <link rel="dns-prefetch" href="https://images.weserv.nl" />
        <script dangerouslySetInnerHTML={{ __html: SEEN_SCRIPT }} />
      </head>
      <body className="bg-ink text-paper antialiased">
        <a href="#main-content" className="skip-link">Skip to content</a>
        <div className="grain" aria-hidden="true" />
        <SmoothScroll>
          <Preloader />
          <PageTransition />
          <Cursor />
          <Nav />
          <CommandPalette />
          <div id="main-content">{children}</div>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
