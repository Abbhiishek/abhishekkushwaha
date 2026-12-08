"use client"

import { AnimatedPage } from "@/components/AnimatedList"
import { BackLink, ExternalLinks, ProjectChallenges } from "@/components/projects/ProjectChrome"
import { FadeIn, FadeInView, StaggerContainer, StaggerItem } from "@/components/ui/motion"
import type { ProjectDetail } from "@/lib/project-details"
import type { Project } from "@/lib/types"
import { cn } from "@/utils/cn"
import { adlam_display } from "@/utils/font"
import { Quote } from "lucide-react"
import Image from "next/image"

interface Props {
    project: Project
    detail: ProjectDetail
}

export default function CommunityMusicLayout({ project, detail }: Props) {
    return (
        <AnimatedPage className="w-full flex flex-col items-center gap-20 lg:gap-24 mt-16 lg:mt-10 mb-24 px-2 lg:px-4 text-center">
            <section className="mx-auto flex flex-col items-center gap-8 max-w-4xl">
                <BackLink />
                <FadeIn delay={0.16}>
                    <h1
                        className={cn(
                            "text-zinc-900 dark:text-white text-[clamp(2.5rem,5.5vw,5rem)] leading-[1.02] tracking-tight",
                            adlam_display.className
                        )}
                    >
                        {project.title}
                    </h1>
                </FadeIn>

                <FadeIn delay={0.24}>
                    <p className="text-lg sm:text-xl text-zinc-700 dark:text-zinc-300 leading-relaxed italic">
                        {project.tagline}
                    </p>
                </FadeIn>

                <FadeIn delay={0.4}>
                    <div className="flex flex-wrap gap-4 items-center justify-center">
                        <ExternalLinks project={project} />
                    </div>
                </FadeIn>
            </section>

            <FadeInView className="w-full">
                <figure className="flex flex-col gap-3">
                    <div className="relative w-full h-64 sm:h-96 rounded-2xl overflow-hidden ring-1 ring-zinc-200 dark:ring-zinc-800 bg-zinc-100 dark:bg-zinc-900">
                        <Image src={project.image} alt={project.title} fill className="object-cover" priority />
                    </div>
                </figure>
            </FadeInView>

            <section className="mx-auto w-full max-w-3xl flex flex-col items-center gap-20">
                <Chapter title="The hypothesis">
                    <p className="text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">{detail.vision}</p>
                    <FadeInView>
                        <blockquote className="mt-6 flex flex-col items-center gap-3">
                            <Quote size={18} className="text-brand-ember dark:text-brand-peach shrink-0" />
                            <p
                                className={cn(
                                    "text-xl sm:text-2xl leading-snug text-zinc-900 dark:text-zinc-100 italic",
                                    adlam_display.className
                                )}
                            >
                                A community project is only real when people can post, discuss, and collaborate.
                            </p>
                        </blockquote>
                    </FadeInView>
                </Chapter>

                <Chapter title="Goals">
                    <StaggerContainer className="flex flex-col items-center gap-4">
                        {detail.goals.map((g, i) => (
                            <StaggerItem key={i}>
                                <p className="text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
                                    {g}
                                </p>
                            </StaggerItem>
                        ))}
                    </StaggerContainer>
                </Chapter>

                <FadeInView className="w-full">
                    <ProjectChallenges detail={detail} title="What broke and what changed" />
                </FadeInView>

                <Chapter title="Notes from the build">
                    <StaggerContainer className="flex flex-col items-center gap-8">
                        {detail.vlog.map((v) => (
                            <StaggerItem key={v.title}>
                                <article className="flex flex-col items-center gap-2">
                                    <span className="text-xs text-zinc-600 dark:text-zinc-400">{v.date}</span>
                                    <h5 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                                        {v.title}
                                    </h5>
                                    <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">{v.body}</p>
                                </article>
                            </StaggerItem>
                        ))}
                    </StaggerContainer>
                </Chapter>

                <Chapter title="What I take with me">
                    <ul className="list-none flex flex-col items-center gap-5">
                        {detail.learnings.map((l, i) => (
                            <li
                                key={i}
                                className={cn(
                                    "text-center text-lg leading-relaxed text-zinc-900 dark:text-zinc-100",
                                    adlam_display.className
                                )}
                            >
                                {l}
                            </li>
                        ))}
                    </ul>
                </Chapter>
            </section>
        </AnimatedPage>
    )
}

function Chapter({
    title,
    children,
}: {
    title: string
    children: React.ReactNode
}) {
    return (
        <section className="w-full flex flex-col items-center gap-6 text-center">
            <h3
                className={cn(
                    "text-3xl sm:text-4xl text-zinc-900 dark:text-white tracking-tight",
                    adlam_display.className
                )}
            >
                {title}
            </h3>
            <div className="flex flex-col items-center gap-4">{children}</div>
        </section>
    )
}
