"use client"

import { AnimatedPage } from "@/components/AnimatedList"
import { BackLink, ExternalLinks, ProjectChallenges } from "@/components/projects/ProjectChrome"
import { FadeIn, FadeInView, StaggerContainer, StaggerItem } from "@/components/ui/motion"
import { SectionHeading } from "@/components/ui/section-heading"
import type { ProjectDetail } from "@/lib/project-details"
import type { Project } from "@/lib/types"
import { cn } from "@/utils/cn"
import { adlam_display } from "@/utils/font"

interface Props {
    project: Project
    detail: ProjectDetail
}

const sampleEndpoints = [
    "/api/banner?title=Widgets&bio=Github%20widgets",
    "/api/github/repocard?owner=Abbhiishek&repo=Widgets",
    "/api/buymeacoffee?slug=abbhishek",
    "/api/github/repocard?owner=dscjisu&repo=WebDev&theme=dark",
]

export default function WiidgetsLayout({ project, detail }: Props) {
    return (
        <AnimatedPage className="w-full flex flex-col items-center gap-16 lg:gap-20 mt-16 lg:mt-10 mb-20 px-2 lg:px-4 text-center">
            <section className="w-full flex flex-col items-center gap-6">
                <BackLink />

                <FadeIn delay={0.18}>
                    <h1
                        className={cn(
                            "text-zinc-900 dark:text-white text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.02] tracking-tight",
                            adlam_display.className
                        )}
                    >
                        {project.title}
                    </h1>
                </FadeIn>

                <FadeIn delay={0.26}>
                    <p className="mx-auto text-lg sm:text-xl text-zinc-700 dark:text-zinc-300 max-w-3xl leading-relaxed">
                        {project.tagline}
                    </p>
                </FadeIn>

                <FadeIn delay={0.36} className="w-full">
                    <div className="flex flex-col items-center gap-8 mt-2">
                        <div className="mx-auto max-w-3xl flex flex-col items-center">
                            <p className="text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
                                {project.description}
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-5 pt-5">
                                <ExternalLinks project={project} />
                            </div>
                        </div>
                        <EndpointCard />
                    </div>
                </FadeIn>
            </section>

            <section className="w-full flex flex-col items-center gap-8" aria-label="Vision">
                <SectionHeading title="The vision" />
                <FadeInView>
                    <p
                        className={cn(
                            "mx-auto text-2xl sm:text-3xl leading-snug text-zinc-900 dark:text-white max-w-4xl",
                            adlam_display.className
                        )}
                    >
                        {detail.vision}
                    </p>
                </FadeInView>
            </section>

            <section className="w-full flex flex-col items-center gap-8" aria-label="Goals">
                <SectionHeading title="Goals" />
                <StaggerContainer className="mx-auto w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-3 justify-items-center">
                    {detail.goals.map((goal, i) => (
                        <StaggerItem key={i} className="w-full">
                            <div className="flex h-full items-center justify-center text-center p-4 rounded-lg ring-1 ring-zinc-900/10 dark:ring-white/10 text-sm">
                                <span className="text-zinc-700 dark:text-zinc-300 leading-relaxed">{goal}</span>
                            </div>
                        </StaggerItem>
                    ))}
                </StaggerContainer>
            </section>

            <FadeInView className="w-full">
                <ProjectChallenges detail={detail} />
            </FadeInView>

            <section className="w-full flex flex-col items-center gap-8" aria-label="Build notes">
                <SectionHeading title="Build notes" />
                <StaggerContainer className="mx-auto w-full max-w-3xl flex flex-col items-center">
                    {detail.vlog.map((v) => (
                        <StaggerItem key={v.title} className="w-full">
                            <div className="flex flex-col items-center gap-2 py-6 text-center border-t border-zinc-900/10 dark:border-white/10">
                                <span className="text-xs text-zinc-600 dark:text-zinc-400">{v.date}</span>
                                <h4 className="font-semibold text-zinc-900 dark:text-zinc-100">{v.title}</h4>
                                <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">{v.body}</p>
                            </div>
                        </StaggerItem>
                    ))}
                </StaggerContainer>
            </section>

            <section className="w-full flex flex-col items-center gap-8" aria-label="Learnings">
                <SectionHeading title="What I learned" />
                <ul className="mx-auto max-w-3xl list-none flex flex-col items-center gap-3">
                    {detail.learnings.map((l, i) => (
                        <li key={i} className="text-center text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                            {l}
                        </li>
                    ))}
                </ul>
            </section>
        </AnimatedPage>
    )
}

function EndpointCard() {
    return (
        <div className="mx-auto w-full max-w-xl text-left relative overflow-hidden rounded-xl ring-1 ring-zinc-200 dark:ring-zinc-800 bg-white/40 dark:bg-zinc-950/60">
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60">
                <div className="flex items-center gap-2">
                    <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                        GET · wiidgets/api/v1
                    </span>
                </div>
                <span className="font-mono text-xs tracking-[0.18em] text-brand-peach">
                    200 · 87ms
                </span>
            </div>
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800 font-mono text-[12px]">
                {sampleEndpoints.map((url) => (
                    <li key={url} className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300 whitespace-nowrap overflow-hidden text-ellipsis">
                        <span className="text-zinc-500 dark:text-zinc-400">$</span> {url}
                    </li>
                ))}
            </ul>
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 font-mono text-xs tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                <span>cache · stale-while-revalidate</span>
                <span>svg · readme-safe</span>
            </div>
        </div>
    )
}
