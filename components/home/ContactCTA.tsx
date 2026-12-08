import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { SectionHeading } from '@/components/ui/section-heading';
import { links } from '@/lib/links';
import { Mail } from 'lucide-react';

const socialOrder = ['GitHub', 'Twitter', 'Dev.to', 'NPM', 'Hashnode'];

export default function ContactCTA() {
  return (
    <BuildInView className="w-full max-w-2xl">
      <section
        className="flex w-full flex-col items-center gap-6"
        aria-label="Contact"
      >
        <BuildReveal start={0} radius={6}>
          <SectionHeading
            title="Building something with AI?"
            intro="I'm open to senior AI and product engineering roles, and happy to talk shop."
          />
        </BuildReveal>
        <BuildReveal start={0.12} radius={999}>
          <a
            href="mailto:abhishekkushwaha1479@gmail.com"
            data-cuelume-hover="chime"
            className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <Mail size={15} />
            Email me
          </a>
        </BuildReveal>
        <BuildReveal start={0.2} radius={999}>
          <div className="flex items-center justify-center gap-1">
            {socialOrder
              .map((name) => links.find((link) => link.name === name))
              .filter((link): link is NonNullable<typeof link> => Boolean(link))
              .map((link) => (
                <a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.name}
                  data-cuelume-hover="sparkle"
                  className="grid h-10 w-10 place-items-center rounded-full text-zinc-700 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                >
                  <link.icon size={18} />
                </a>
              ))}
          </div>
        </BuildReveal>
      </section>
    </BuildInView>
  );
}
