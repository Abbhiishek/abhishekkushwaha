import { AnimatedGrid, AnimatedItem, AnimatedPage } from "@/components/AnimatedList"
import { SectionHeading } from "@/components/ui/section-heading"
import { pageSocialMetadata } from "@/lib/og-metadata"
import { workExperiences, type WorkExperience } from "@/lib/work"
import { cn } from "@/utils/cn"
import { Briefcase } from "lucide-react"
import { Metadata } from "next"
import Image from "next/image"

export const metadata: Metadata = {
    title: "Work",
    ...pageSocialMetadata({
        page: "work",
        title: "Work",
        description: "AI product engineering work across voice agents, LLM evaluation, real-time video, and AI SaaS infrastructure.",
    }),
    description: "AI product engineering work — voice agents, LLM evaluation, real-time video, semantic caching, and the multi-tenant SaaS plumbing behind them.",
}

export default function Work() {
    return (
        <AnimatedPage className="w-full min-h-screen h-full p-4 lg:p-8 flex flex-col items-center text-center relative">
            <section className="flex flex-col items-center text-center w-full max-w-3xl mx-auto mt-16 lg:mt-0 gap-10 mb-12">
                <SectionHeading
                    as="h1"
                    title="Work"
                    intro="I build AI product systems. This page is the operating history — what I owned, what I built, what mattered, and what shipped."
                />

                <AnimatedGrid className="flex flex-col items-center w-full gap-4">
                    {workExperiences.map((work, i) => (
                        <AnimatedItem key={i} className="w-full">
                            <WorkCard work={work} />
                        </AnimatedItem>
                    ))}
                </AnimatedGrid>
            </section>
        </AnimatedPage>
    )
}

function WorkCard({ work }: { work: WorkExperience }) {
    const hasDeepDetails = Boolean(work.owned || work.impact)
    return (
        <article className="flex flex-col items-center text-center gap-4 p-6 rounded-xl ring-1 ring-zinc-900/10 dark:ring-white/10 hover:ring-zinc-900/20 dark:hover:ring-white/20 transition-colors">
            <div className="shrink-0 w-12 h-12 rounded-lg overflow-hidden flex items-center justify-center ring-1 ring-zinc-900/10 dark:ring-white/10">
                {work.logo ? (
                    <Image
                        src={work.logo}
                        alt={work.company}
                        width={48}
                        height={48}
                        className="w-full h-full object-contain p-1"
                    />
                ) : (
                    <Briefcase aria-label={work.company} size={20} className="text-marker-ink dark:text-marker" />
                )}
            </div>

            <div className="flex flex-col items-center gap-3 w-full min-w-0">
                <header className="flex flex-col items-center gap-1.5">
                    <h2 className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">
                        {work.url ? (
                            <a
                                href={work.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:underline decoration-zinc-400 underline-offset-4 hover:decoration-brand-pink"
                            >
                                {work.company}
                            </a>
                        ) : (
                            work.company
                        )}
                    </h2>
                    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{work.role}</p>
                    <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                        <span>{work.duration}</span>
                        {work.location && (
                            <>
                                <span>·</span>
                                <span>{work.location}</span>
                            </>
                        )}
                    </div>
                </header>

                <div className="flex flex-col items-center gap-2 max-w-2xl mx-auto">
                    {work.description.map((para, j) => (
                        <p key={j} className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                            {para}
                        </p>
                    ))}
                </div>

                {hasDeepDetails && (
                    <div className="flex flex-col items-center gap-4 w-full max-w-2xl mx-auto mt-1 pt-4 border-t border-zinc-900/10 dark:border-white/10">
                        {work.owned && <DetailList items={work.owned.slice(0, 3)} />}
                        {work.impact && <DetailList items={work.impact.slice(0, 3)} highlight />}
                    </div>
                )}
            </div>
        </article>
    )
}

function DetailList({ items, highlight = false }: { items: string[]; highlight?: boolean }) {
    return (
        <ul className="flex flex-col items-center gap-1.5">
            {items.map((item, i) => (
                <li
                    key={i}
                    className={cn(
                        "text-sm leading-relaxed text-center",
                        highlight ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-700 dark:text-zinc-300"
                    )}
                >
                    {item}
                </li>
            ))}
        </ul>
    )
}
