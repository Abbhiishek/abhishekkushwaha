import { HandNote } from '@/components/projects/HandNote';
import {
  BackLink,
  Badge,
  display,
  marker,
  MetaLine,
  NextUp,
  ProjectPage,
  Shot,
} from '@/components/projects/kit';
import { KabootrNoUpload } from '@/components/projects/scenes/KabootrNoUpload';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import type { Project } from '@/lib/types';
import { cn } from '@/utils/cn';
import { Lock } from 'lucide-react';
import { ExternalLink } from '@/components/ui/icons';

const tools = [
  {
    id: 'pdf',
    name: 'PDF Tools',
    line: 'Merge, split, sign and convert PDFs without uploading them.',
    url: 'https://pdf.kabootr.com',
    image: '/pdf-kabootr.png',
    stats: [
      { value: '0', label: 'uploads' },
      { value: '12+', label: 'tools' },
    ],
    can: [
      'Merge, split, reorder, rotate and number pages',
      'Compress, protect, unlock and sign',
      'Convert between PDF, images, text, Word and HTML',
    ],
    building: false,
  },
  {
    id: 'pixel',
    name: 'PixelMorph',
    line: 'Convert and edit images entirely in the browser.',
    url: 'https://pixel.kabootr.com',
    image: '/pixel-kabootr.png',
    stats: [
      { value: '7', label: 'formats' },
      { value: 'ZIP', label: 'batch export' },
    ],
    can: [
      'PNG, JPG, WebP, GIF, SVG, ICO and TIFF',
      'Resize, compress, crop and adjust colour',
      'Favicons and batches, with no file quotas',
    ],
    building: false,
  },
  {
    id: 'linky',
    name: 'Linky',
    line: 'Short links, QR codes and analytics that don’t track people.',
    url: 'https://linky.kabootr.com',
    image: '/linky-kabootr.png',
    stats: [
      { value: 'Edge', label: 'redirects' },
      { value: 'QR', label: 'for every link' },
    ],
    can: [
      'Branded short links with targeting, expiry and passwords',
      'A QR code per link, counted in the same analytics',
      'Clicks, places, devices, referrers and UTMs, privacy-first',
    ],
    building: true,
  },
];

export default function KabootrPage({ project }: { project: Project }) {
  return (
    <ProjectPage>
      {/* Hero */}
      <BuildInView className="flex w-full flex-col items-center gap-14 pt-4 lg:pt-10">
        <BuildReveal start={0} radius={10}>
          <div className="relative flex flex-col items-center gap-5">
            <BackLink />
            <h1
              className={cn(
                'text-[clamp(2.6rem,7vw,4.5rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white',
                display
              )}
            >
              Kabootr
            </h1>
            <p className="max-w-xl text-balance text-xl text-zinc-800 sm:text-2xl dark:text-zinc-200">
              Browser tools where your files{' '}
              <span className="whitespace-nowrap">
                <span className={marker}>
                  <Badge icon={Lock} />
                  stay yours
                </span>
                .
              </span>
            </p>
            <p className="max-w-lg text-balance text-zinc-700 dark:text-zinc-300">
              {project.description}
            </p>
            <MetaLine project={project} />
          </div>
        </BuildReveal>

        <div className="relative w-full max-w-xl">
          <HandNote
            text="kabootr is Hindi for pigeon"
            start={0.25}
            className="-top-12 right-0 sm:-right-28"
          />
          <BuildReveal start={0.15} radius={16}>
            <KabootrNoUpload />
          </BuildReveal>
        </div>
      </BuildInView>

      {/* The three tools, alternating sides */}
      {tools.map((t, i) => (
        <BuildInView quiet key={t.id} className="w-full scroll-mt-24">
          <section
            id={t.id}
            className={cn(
              'grid w-full items-center gap-10 lg:grid-cols-2 lg:gap-16',
              i % 2 && 'lg:[&>*:first-child]:order-2'
            )}
          >
            <BuildReveal start={0} radius={16}>
              <a
                href={t.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${t.name}`}
                className="group block"
              >
                <Shot
                  src={t.image}
                  alt={`${t.name} screenshot`}
                  sizes="(min-width: 1024px) 480px, 100vw"
                  className={cn(
                    'transition-transform duration-500 group-hover:rotate-0',
                    i % 2 ? 'rotate-2' : '-rotate-2'
                  )}
                />
              </a>
            </BuildReveal>
            <BuildReveal start={0.15} radius={10}>
              <div className="flex flex-col items-center gap-4 lg:items-start lg:text-left">
                <h2
                  className={cn(
                    'flex items-baseline gap-3 text-4xl tracking-tight text-zinc-900 dark:text-white',
                    display
                  )}
                >
                  {t.name}
                  {t.building && (
                    <span className="font-hand text-2xl text-marker-ink dark:text-marker">
                      still building
                    </span>
                  )}
                </h2>
                <p className="max-w-md text-balance text-lg text-zinc-800 dark:text-zinc-200">
                  {t.line}
                </p>
                <dl className="flex gap-10">
                  {t.stats.map((s) => (
                    <div key={s.label} className="flex flex-col-reverse items-center lg:items-start">
                      <dt className="text-sm text-zinc-700 dark:text-zinc-300">
                        {s.label}
                      </dt>
                      <dd
                        className={cn(
                          'text-3xl tracking-tight text-zinc-900 dark:text-white',
                          display
                        )}
                      >
                        {s.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <ul className="flex flex-col gap-1.5 text-zinc-700 dark:text-zinc-300">
                  {t.can.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
                <a
                  href={t.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cuelume-hover="sparkle"
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-scene-cloud dark:text-zinc-900 dark:hover:bg-white"
                >
                  Open {t.name}
                  <ExternalLink aria-hidden size={14} />
                </a>
              </div>
            </BuildReveal>
          </section>
        </BuildInView>
      ))}

      {/* The idea that ties them together */}
      <BuildInView quiet className="w-full">
        <BuildReveal start={0} radius={10} className="mx-auto max-w-2xl">
          <div className="flex flex-col items-center gap-4">
            <p
              className={cn(
                'text-balance text-3xl leading-tight tracking-tight text-zinc-900 sm:text-4xl dark:text-white',
                display
              )}
            >
              Privacy is cheaper as architecture than as a policy.
            </p>
            <p className="max-w-lg text-balance text-zinc-700 dark:text-zinc-300">
              A server that never receives your file can’t leak it, log it or
              lose it. The trade-off is honest: your device does the work, so
              the biggest files are limited by your machine, not by a quota.
            </p>
          </div>
        </BuildReveal>
      </BuildInView>

      <NextUp slug={project.slug} />
    </ProjectPage>
  );
}
