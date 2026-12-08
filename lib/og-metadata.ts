import type { Metadata } from 'next';

export const siteName = 'Abhishek Kushwaha';

/** URL of the generated social card (see app/api/og). */
export function ogImageUrl({
  title,
  eyebrow,
}: {
  title: string;
  /** The marker pill under the title. */
  eyebrow?: string;
}) {
  const params = new URLSearchParams({
    title,
    eyebrow: eyebrow ?? siteName,
  });

  return `/api/og?${params.toString()}`;
}

function card(url: string, alt: string) {
  return [{ url, width: 1200, height: 630, alt }];
}

/** Social title, description and card for a top-level page. */
export function pageSocialMetadata({
  title,
  description,
}: {
  /** Kept for callers; the card no longer prints a terminal-style label. */
  page?: string;
  title: string;
  description: string;
}): Pick<Metadata, 'openGraph' | 'twitter'> {
  const fullTitle = `${title} | ${siteName}`;
  const images = card(ogImageUrl({ title }), fullTitle);

  return {
    openGraph: { title: fullTitle, description, siteName, images },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images,
    },
  };
}

/** Social metadata for a blog post: the post title on the card. */
export function blogSocialMetadata({
  title,
  description,
}: {
  title: string;
  description: string;
}): Pick<Metadata, 'openGraph' | 'twitter'> {
  const images = card(ogImageUrl({ title }), title);

  return {
    openGraph: { title, description, type: 'article', siteName, images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
