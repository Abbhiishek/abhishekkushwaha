import { getBlogMarkdownContent, getBlogMarkdownEntries } from '@/lib/content';
import { estimateReadingTime, parseMarkdownContent } from './markdown';
import { series } from './series';
import { profileImagePath } from './site';
import type { BlogPost, BlogPostWithContent } from './types';

function markdownToBlogPost(slug: string, content: string): BlogPost {
  const { frontmatter, raw } = parseMarkdownContent(content);
  return {
    slug,
    title: frontmatter.title ?? slug,
    description: frontmatter.description ?? '',
    date: frontmatter.date ?? '',
    tags: frontmatter.tags
      ? frontmatter.tags.split(',').map((t) => t.trim())
      : [],
    coverImage: frontmatter.coverImage ?? profileImagePath,
    featured: frontmatter.featured === 'true',
    readingTime: estimateReadingTime(raw),
  };
}

export function getAllBlogPosts(): BlogPost[] {
  return getBlogMarkdownEntries()
    .map(({ slug, content }) => markdownToBlogPost(slug, content))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getBlogPostBySlug(slug: string): BlogPostWithContent | null {
  const content = getBlogMarkdownContent(slug);
  if (!content) return null;

  try {
    const { frontmatter, html, raw } = parseMarkdownContent(content);
    return {
      slug,
      title: frontmatter.title ?? slug,
      description: frontmatter.description ?? '',
      date: frontmatter.date ?? '',
      tags: frontmatter.tags
        ? frontmatter.tags.split(',').map((t) => t.trim())
        : [],
      coverImage: frontmatter.coverImage ?? profileImagePath,
      featured: frontmatter.featured === 'true',
      readingTime: estimateReadingTime(raw),
      html,
    };
  } catch {
    return null;
  }
}

/**
 * Other posts worth reading after `slug`. In the series, the next chapter
 * comes first, then the previous one; after that, most shared tags, then newest.
 */
export function getRelatedBlogPosts(
  slug: string,
  limit = 3
): { posts: BlogPost[]; nextSlug?: string; prevSlug?: string } {
  const all = getAllBlogPosts();
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  const current = bySlug.get(slug);
  const tags = new Set(current?.tags ?? []);

  // Chapters that exist, in reading order.
  const chapters = series.slugs.filter((s) => bySlug.has(s));
  const at = chapters.indexOf(slug);
  const next = at >= 0 ? chapters[at + 1] : undefined;
  const prev = at > 0 ? chapters[at - 1] : undefined;
  const first = [next, prev].filter((s): s is string => Boolean(s));

  const rest = all
    .filter((p) => p.slug !== slug && !first.includes(p.slug))
    .map((p, i) => ({ p, i, shared: p.tags.filter((t) => tags.has(t)).length }))
    .sort((a, b) => b.shared - a.shared || a.i - b.i) // `all` is newest first
    .map(({ p }) => p);

  return {
    posts: [...first.map((s) => bySlug.get(s)!), ...rest].slice(0, limit),
    nextSlug: next,
    prevSlug: prev,
  };
}

export function getFeaturedBlogPosts(): BlogPost[] {
  return getAllBlogPosts().filter((p) => p.featured);
}
