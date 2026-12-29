import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';
import { CommandPalette } from '../components/CommandPalette';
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

const BOOT_SCRIPT = `try{if(sessionStorage.getItem('mv:seen')==='1'||matchMedia('(prefers-reduced-motion:reduce)').matches){document.documentElement.dataset.seen='1';var s=document.createElement('style');s.textContent='.mv-preloader{display:none!important}';document.head.appendChild(s);}var c=function(e){if(e&&e.removeAttribute){e.removeAttribute('bis_skin_checked');e.removeAttribute('bis_register');}};var w=function(){document.querySelectorAll('[bis_skin_checked],[bis_register]').forEach(c);};var n=0;var mo=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){if(++n>300){mo.disconnect();return;}c(ms[i].target);}});mo.observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:['bis_skin_checked','bis_register']});document.addEventListener('DOMContentLoaded',w,{once:true});setTimeout(function(){w();mo.disconnect();},3500);}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://cdn.marvel.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://i.annihil.us" />
        <link rel="dns-prefetch" href="https://images.weserv.nl" />
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body className="bg-ink text-paper antialiased" suppressHydrationWarning>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <div className="grain" aria-hidden="true" />
        <SmoothScroll>
          <Preloader />
          <PageTransition />
          <Nav />
          <CommandPalette />
          <div id="main-content">{children}</div>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
