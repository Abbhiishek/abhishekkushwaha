import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';
import { getSiteHost } from '@/lib/site';
import { portraitDataUri, sceneBlurDataUri, sceneDataUri } from './assets';

// Node, not edge: the inlined painting + portrait push the edge bundle past
// Vercel's 1 MB limit. Node functions have no such cap.
export const runtime = 'nodejs';

const size = { width: 1200, height: 630 };

// The site's own palette: dusk scene, cream text, meadow-green marker.
const CLOUD = '#FBF8EF';
const MARKER = '#BCD6A0';
const DUSK = '#14221A';

function clean(value: string | null, fallback: string) {
  return (value || fallback).trim().slice(0, 120);
}

function titleSize(title: string) {
  if (title.length > 70) return 56;
  if (title.length > 44) return 66;
  if (title.length > 24) return 78;
  return 92;
}

/**
 * Social card: the dusk painting from the site, my portrait in its green
 * ring, the page title, and a marker pill for the subtitle.
 *
 * ?title=  main line (defaults to my name)
 * ?eyebrow= the pill under it (kept as the param name for old links)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const title = clean(searchParams.get('title'), 'Abhishek Kushwaha');
  const subtitle = clean(searchParams.get('eyebrow'), 'AI product engineer');
  // The sharp painting makes a ~1 MB PNG, too big for some chat apps, so page
  // cards use the soft-focus scene. ?scene=sharp renders the home card, which
  // is saved as public/og-home.jpg.
  const sharp = searchParams.get('scene') === 'sharp';

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: DUSK,
        fontFamily: 'sans-serif',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={sharp ? sceneDataUri : sceneBlurDataUri}
        width={1200}
        height={630}
        alt=""
        style={{ position: 'absolute', inset: 0, objectFit: 'cover' }}
      />
      {/* Soft dark wash behind the copy so it reads over the painting. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          background:
            'radial-gradient(ellipse 62% 70% at 50% 50%, rgba(20,34,26,0.72), rgba(20,34,26,0.25) 70%, rgba(20,34,26,0.1))',
        }}
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 26,
          padding: '0 90px',
          textAlign: 'center',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={portraitDataUri}
          width={124}
          height={124}
          alt=""
          style={{
            borderRadius: 30,
            border: `5px solid ${MARKER}`,
            transform: 'rotate(-3deg)',
          }}
        />
        <div
          style={{
            display: 'flex',
            fontSize: titleSize(title),
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: -2,
            textShadow: '0 2px 18px rgba(20,34,26,0.55)',
            color: CLOUD,
            maxWidth: 1000,
            justifyContent: 'center',
            textAlign: 'center',
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 32,
            fontWeight: 600,
            color: '#2E4A2F',
            background: MARKER,
            borderRadius: 14,
            padding: '8px 22px',
            transform: 'rotate(-1deg)',
          }}
        >
          {subtitle}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 34,
          display: 'flex',
          fontSize: 24,
          color: 'rgba(251,248,239,0.78)',
        }}
      >
        {getSiteHost()}
      </div>
    </div>,
    {
      ...size,
      // Each card's URL carries its own title, so a card never changes under
      // its URL: let the CDN keep it. Crawlers like X's give up on slow
      // images, and generating one takes a couple of seconds.
      headers: {
        'Cache-Control':
          'public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400',
      },
    }
  );
}
