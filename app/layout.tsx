import { DevAgentation } from '@/components/DevAgentation';
import NavbarLayout from '@/components/NavbarLayout';
import { SceneBackground } from '@/components/SceneBackground';
import { SoundProvider } from '@/components/SoundProvider';
import { getSiteUrl } from '@/lib/site';
import { cn } from '@/utils/cn';
import type { Metadata } from 'next';
import { ThemeProvider } from 'next-themes';
import './globals.css';

const name = 'Abhishek Kushwaha';
const role = 'AI product engineer';
const title = `${name} | ${role}`;
const description =
  'I take AI from a promising demo to something people rely on: voice agents, LLM evals, search and AI products.';
// A pre-rendered JPEG (from /api/og?scene=sharp) keeps the home card small
// enough for chat apps that drop large preview images.
const homeOgImage = '/og-home.jpg';

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: `%s | ${name}`,
  },
  description,
  keywords: [
    'Abhishek Kushwaha',
    'AI product engineer',
    'AI engineer portfolio',
    'real-time AI systems',
    'voice agents',
    'LLM evaluation',
    'AI guardrails',
    'semantic caching',
    'pgvector',
    'embeddings',
    'WebRTC engineer',
    'multi-tenant SaaS',
    'Next.js engineer',
    'TypeScript AI',
    'product engineer',
    'senior AI engineer',
    'Abhishek Kushwaha Portfolio',
    'Abhishek Kushwaha Blog',
    'Abhishek Kushwaha Projects',
    'Abhishek Kushwaha Writing',
  ],
  applicationName: name,
  openGraph: {
    title,
    description,
    siteName: name,
    type: 'website',
    locale: 'en_US',
    emails: ['abhishekkushwaha1479@gmail.com'],
    url: siteUrl,
    images: [
      {
        url: homeOgImage,
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    creator: '@abbhishekstwt',
    images: [homeOgImage],
  },
  robots: {
    index: true,
    follow: true,
    noarchive: true,
    nocache: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          `relative overflow-hidden bg-scene-cloud text-zinc-900 dark:bg-scene-dusk dark:text-zinc-100 font-sans transition-colors duration-200`
        )}
      >
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <SoundProvider>
            <SceneBackground />
            <NavbarLayout>{children}</NavbarLayout>
          </SoundProvider>
        </ThemeProvider>
        <DevAgentation />
      </body>
    </html>
  );
}
