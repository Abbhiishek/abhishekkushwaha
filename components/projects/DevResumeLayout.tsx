"use client"

import { AnimatedPage } from "@/components/AnimatedList"
import { BackLink, ExternalLinks, ProjectChallenges } from "@/components/projects/ProjectChrome"
import { FadeIn, FadeInView, StaggerContainer, StaggerItem } from "@/components/ui/motion"
import { SectionHeading } from "@/components/ui/section-heading"
import type { ProjectDetail } from "@/lib/project-details"
import type { Project } from "@/lib/types"
import { cn } from "@/utils/cn"
import { adlam_display } from "@/utils/font"
import Image from "next/image"

interface Props {
    project: Project
    detail: ProjectDetail
}

export default function DevResumeLayout({ project, detail }: Props) {
    return (
        <AnimatedPage className="w-full flex flex-col items-center gap-16 lg:gap-20 mt-16 lg:mt-10 mb-20 px-2 lg:px-4 text-center">
            <section className="mx-auto max-w-3xl flex flex-col items-center gap-6">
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

                <FadeIn delay={0.32}>
                    <p className="mx-auto text-base text-zinc-700 dark:text-zinc-300 max-w-3xl leading-relaxed">
                        {project.description}
                    </p>
                </FadeIn>

                <FadeIn delay={0.4}>
                    <div className="flex flex-wrap items-center justify-center gap-5 pt-1">
                        <ExternalLinks project={project} />
                    </div>
                </FadeIn>
            </section>

            <FadeInView className="w-full">
                <div className="relative w-full rounded-2xl overflow-hidden ring-1 ring-zinc-200 dark:ring-zinc-800 bg-zinc-100 dark:bg-zinc-900 aspect-[16/9]">
                    <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        className="object-cover"
                        priority
                    />
                </div>
            </FadeInView>

            <section className="w-full flex flex-col items-center gap-8" aria-label="Vision and goals">
                <SectionHeading title="The vision" />
                <FadeInView>
                    <p
                        className={cn(
                            "mx-auto text-2xl sm:text-3xl lg:text-4xl leading-snug text-zinc-900 dark:text-white max-w-4xl",
                            adlam_display.className
                        )}
                    >
                        {detail.vision}
                    </p>
                </FadeInView>
            </section>

            <section className="w-full flex flex-col items-center gap-8" aria-label="Goals">
                <SectionHeading title="Goals" />
                <StaggerContainer className="mx-auto w-full max-w-4xl grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5 justify-items-center">
                    {detail.goals.map((goal, i) => (
                        <StaggerItem key={i} className="w-full">
                            <div className="flex h-full items-center justify-center text-center p-5 rounded-xl ring-1 ring-zinc-900/10 dark:ring-white/10">
                                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                                    {goal}
                                </p>
                            </div>
                        </StaggerItem>
                    ))}
                </StaggerContainer>
            </section>

            <FadeInView className="w-full">
                <ProjectChallenges detail={detail} />
            </FadeInView>

            <section className="w-full flex flex-col items-center gap-8" aria-label="Vlog">
                <SectionHeading title="Build notes" />
                <StaggerContainer className="mx-auto w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5 justify-items-center">
                    {detail.vlog.map((v) => (
                        <StaggerItem key={v.title} className="w-full">
                            <article className="flex h-full flex-col items-center gap-3 text-center p-5 rounded-xl ring-1 ring-zinc-900/10 dark:ring-white/10">
                                <span className="text-xs text-zinc-600 dark:text-zinc-400">{v.date}</span>
                                <h4 className="font-semibold text-zinc-900 dark:text-zinc-100">{v.title}</h4>
                                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                                    {v.body}
                                </p>
                            </article>
                        </StaggerItem>
                    ))}
                </StaggerContainer>
            </section>

            <section className="w-full flex flex-col items-center gap-8" aria-label="Learnings">
                <SectionHeading title="What I learned" />
                <ul className="mx-auto max-w-5xl list-none grid grid-cols-1 md:grid-cols-3 gap-6 justify-items-center">
                    {detail.learnings.map((l, i) => (
                        <li
                            key={i}
                            className={cn(
                                "text-center text-base sm:text-lg leading-snug text-zinc-900 dark:text-zinc-100",
                                adlam_display.className
                            )}
                        >
                            {l}
                        </li>
                    ))}
                </ul>
            </section>
        </AnimatedPage>
    )
}
