import '@adivrskic/pillow/styles.css';
import '@fontsource-variable/figtree/wght.css';
import './styles/site.css';
import { Toaster } from '@adivrskic/pillow';
import latin from '@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?url';
import { useEffect, type ReactNode } from 'react';
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useRouteError } from 'react-router';
import { Footer } from './ui/Footer.tsx';
import { Header, MobileDock } from './ui/Header.tsx';
import { SearchProvider } from './ui/Search.tsx';
import { bootScript, followLook } from './ui/look.ts';
import { registerBrowserTools } from './ui/webmcp.ts';
import { NotFound } from './ui/NotFound.tsx';

export const links = () => [
  { rel: 'preload', href: latin, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' as const },
  { rel: 'icon', href: '/icon.svg', type: 'image/svg+xml' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
  { rel: 'manifest', href: '/site.webmanifest' },
  { rel: 'alternate', href: '/llms.txt', type: 'text/plain', title: 'For assistants' },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#e4ddf7" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#28233f" />
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <Meta />
        <Links />
      </head>
      <body className="pw-page">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <SearchProvider>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <MobileDock />
      <Toaster position="bottom" />
    </SearchProvider>
  );
}

export default function App() {
  useEffect(() => followLook(), []);
  useEffect(() => registerBrowserTools(), []);
  return (
    <Shell>
      <Outlet />
    </Shell>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const missing = isRouteErrorResponse(error) && error.status === 404;
  return (
    <Shell>
      {missing ? (
        <NotFound />
      ) : (
        <div className="wrap page">
          <h1>This page stopped working</h1>
          <p className="lead">Nothing you did was lost. Reload the page, and if it happens again, tell us on GitHub.</p>
        </div>
      )}
    </Shell>
  );
}
