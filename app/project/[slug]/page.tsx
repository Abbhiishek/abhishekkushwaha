import { projectPages } from '@/components/projects/pages/registry';
import { ogImageUrl } from '@/lib/og-metadata';
import { getProjectBySlug, movedSlugs, projects } from '@/lib/project';
import { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: 'Project not found' };
  const image = ogImageUrl({ title: project.title, eyebrow: project.tagline });

  return {
    title: `${project.title}: ${project.tagline}`,
    description: project.description,
    keywords: [project.title, ...project.stack].join(', '),
    alternates: { canonical: `/project/${project.slug}` },
    openGraph: {
      title: project.title,
      description: project.description,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: project.title,
      description: project.description,
      images: [image],
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  if (movedSlugs[slug]) permanentRedirect(`/project/${movedSlugs[slug]}`);

  const project = getProjectBySlug(slug);
  const Page = projectPages[slug];
  if (!project || !Page) notFound();

  return <Page project={project} />;
}
