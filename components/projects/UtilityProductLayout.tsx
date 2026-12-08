"use client"

import { AnimatedPage } from "@/components/AnimatedList"
import { BackLink, ExternalLinks, ProjectChallenges } from "@/components/projects/ProjectChrome"
import { FadeIn, FadeInView, StaggerContainer, StaggerItem } from "@/components/ui/motion"
import { SectionHeading } from "@/components/ui/section-heading"
import type { ProjectDetail } from "@/lib/project-details"
import type { Project } from "@/lib/types"
import { cn } from "@/utils/cn"
import { adlam_display } from "@/utils/font"
import {
    BarChart3,
    FileText,
    GitBranch,
    GitPullRequest,
    ImageIcon,
    Link2,
    Lock,
    Mic,
    PenLine,
    QrCode,
    Scissors,
    ShieldCheck,
    TerminalSquare,
    Zap,
} from "lucide-react"
import Image from "next/image"

interface Props {
    project: Project
    detail: ProjectDetail
}

const utilityHighlights: Record<
    string,
    {
        eyebrow: string
        metrics: { value: string; label: string }[]
        features: { title: string; body: string; icon: React.ReactNode }[]
    }
> = {
    nuvyam: {
        eyebrow: "Desktop workspace for coding agents",
        metrics: [
            { value: "7+", label: "agent CLIs" },
            { value: "1/task", label: "Git worktree" },
            { value: "Win", label: "desktop app" },
        ],
        features: [
            {
                title: "Isolate every task",
                body: "Start each piece of work on its own Git branch and worktree so parallel agents do not compete for one checkout.",
                icon: <GitBranch size={18} />,
            },
            {
                title: "Run agents natively",
                body: "Use supported or custom coding-agent commands in real PTYs, with Skills, prompts, and MCP servers nearby.",
                icon: <TerminalSquare size={18} />,
            },
            {
                title: "Review and ship in context",
                body: "Keep files, diffs, commits, pushes, pull requests, and process-level resource use attached to the task.",
                icon: <GitPullRequest size={18} />,
            },
        ],
    },
    vaaniflow: {
        eyebrow: "Windows voice workflow",
        metrics: [
            { value: "Win", label: "system-wide" },
            { value: "Local", label: "app data" },
            { value: "MIT", label: "open source" },
        ],
        features: [
            {
                title: "Dictate anywhere",
                body: "Hold a global shortcut, speak in the Windows app already open, and release to insert text at the cursor.",
                icon: <Mic size={18} />,
            },
            {
                title: "Shape the transcript",
                body: "Optionally clean up speech, apply app-aware writing styles, and expand saved dictionary terms or snippets.",
                icon: <PenLine size={18} />,
            },
            {
                title: "Keep control",
                body: "Store settings and history locally while sending provider requests to the Azure OpenAI deployments you configure.",
                icon: <ShieldCheck size={18} />,
            },
        ],
    },
    "pdf-kabootr": {
        eyebrow: "Local PDF workspace",
        metrics: [
            { value: "0", label: "uploads" },
            { value: "12+", label: "PDF tools" },
            { value: "PWA", label: "installable" },
        ],
        features: [
            {
                title: "Organize documents",
                body: "Merge, split, reorder, rotate, delete, and number pages from one grouped workspace.",
                icon: <FileText size={18} />,
            },
            {
                title: "Protect private files",
                body: "Compress, protect, unlock, sign, and edit PDFs without making server upload the default path.",
                icon: <ShieldCheck size={18} />,
            },
            {
                title: "Convert common formats",
                body: "Move between PDF, images, text, Word, HTML, and presentation workflows from the browser.",
                icon: <Zap size={18} />,
            },
        ],
    },
    "pixel-kabootr": {
        eyebrow: "Private image bench",
        metrics: [
            { value: "7", label: "formats" },
            { value: "ZIP", label: "batch export" },
            { value: "100%", label: "client-side" },
        ],
        features: [
            {
                title: "Convert formats",
                body: "Convert PNG, JPG, WebP, GIF, SVG, ICO, and TIFF without signup or artificial file quotas.",
                icon: <ImageIcon size={18} />,
            },
            {
                title: "Prepare assets",
                body: "Resize, compress, crop, adjust color, and export favicons from the same workspace.",
                icon: <Scissors size={18} />,
            },
            {
                title: "Keep files local",
                body: "Image data stays in the browser, which makes speed and privacy part of the architecture.",
                icon: <Lock size={18} />,
            },
        ],
    },
    "linky-kabootr": {
        eyebrow: "Edge link platform",
        metrics: [
            { value: "<10ms", label: "edge redirect" },
            { value: "QR", label: "per link" },
            { value: "D1", label: "edge data" },
        ],
        features: [
            {
                title: "Smart short links",
                body: "Create branded short links with custom slugs, targeting, expiration, and password controls.",
                icon: <Link2 size={18} />,
            },
            {
                title: "QR studio",
                body: "Generate QR codes from the same link object so print and digital sharing share analytics.",
                icon: <QrCode size={18} />,
            },
            {
                title: "Deep analytics",
                body: "Track clicks, geography, devices, referrers, and UTM attribution with privacy-first handling.",
                icon: <BarChart3 size={18} />,
            },
        ],
    },
}

export default function UtilityProductLayout({ project, detail }: Props) {
    const highlights = utilityHighlights[project.slug]

    return (
        <AnimatedPage className="w-full flex flex-col items-center gap-16 lg:gap-20 mt-16 lg:mt-10 mb-20 px-2 lg:px-4 text-center">
            <section className="w-full flex flex-col items-center gap-10">
                <div className="mx-auto max-w-3xl flex flex-col items-center gap-6">
                    <BackLink />

                    <FadeIn delay={0.2}>
                        <h1
                            className={cn(
                                "text-zinc-900 dark:text-white text-[clamp(2.6rem,5.4vw,5rem)] leading-[1.02] tracking-tight",
                                adlam_display.className
                            )}
                        >
                            {project.title}
                        </h1>
                    </FadeIn>

                    <FadeIn delay={0.28}>
                        <p className="mx-auto text-lg sm:text-xl text-zinc-700 dark:text-zinc-300 max-w-3xl leading-relaxed">
                            {project.tagline}
                        </p>
                    </FadeIn>

                    <FadeIn delay={0.34}>
                        <p className="mx-auto text-base text-zinc-700 dark:text-zinc-300 max-w-3xl leading-relaxed">
                            {project.description}
                        </p>
                    </FadeIn>

                    <FadeIn delay={0.4}>
                        <ExternalLinks project={project} />
                    </FadeIn>
                </div>

                <FadeIn delay={0.3} className="w-full">
                    <div className="mx-auto max-w-xl grid grid-cols-3 gap-3 justify-items-center">
                        {(highlights?.metrics ?? []).map((metric) => (
                            <div
                                key={metric.label}
                                className="w-full flex flex-col items-center text-center rounded-xl ring-1 ring-zinc-900/10 dark:ring-white/10 p-4"
                            >
                                <div className="text-lg sm:text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                                    {metric.value}
                                </div>
                                <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 first-letter:uppercase">
                                    {metric.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </FadeIn>
            </section>

            <FadeInView className="w-full">
                <div className="relative w-full rounded-2xl overflow-hidden ring-1 ring-zinc-200 dark:ring-zinc-800 bg-zinc-100 dark:bg-zinc-900 aspect-[3/2] sm:aspect-[16/9]">
                    <Image
                        src={project.image}
                        alt={`${project.title} product screenshot`}
                        fill
                        className={cn(project.slug === "nuvyam" ? "object-contain bg-[#080d1c]" : "object-cover")}
                        priority
                    />
                </div>
            </FadeInView>

            <section className="w-full flex flex-col items-center gap-8" aria-label="Product highlights">
                <SectionHeading title="How it's used" />
                <p className="mx-auto max-w-2xl text-base sm:text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {detail.vision}
                </p>

                <StaggerContainer className="mx-auto w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-4 justify-items-center">
                    {(highlights?.features ?? []).map((feature) => (
                        <StaggerItem key={feature.title} className="w-full">
                            <article className="flex h-full flex-col items-center gap-4 text-center rounded-xl ring-1 ring-zinc-900/10 dark:ring-white/10 p-5">
                                <div className="grid h-10 w-10 place-items-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
                                    {feature.icon}
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">{feature.title}</h2>
                                    <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                                        {feature.body}
                                    </p>
                                </div>
                            </article>
                        </StaggerItem>
                    ))}
                </StaggerContainer>
            </section>

            <section className="w-full flex flex-col items-center gap-8" aria-label="Goals">
                <SectionHeading title="Goals" />
                <StaggerContainer className="mx-auto w-full max-w-4xl grid grid-cols-1 sm:grid-cols-2 gap-4 justify-items-center">
                    {detail.goals.map((goal, i) => (
                        <StaggerItem key={i} className="w-full">
                            <div className="flex h-full items-center justify-center text-center rounded-xl ring-1 ring-zinc-900/10 dark:ring-white/10 p-5">
                                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{goal}</p>
                            </div>
                        </StaggerItem>
                    ))}
                </StaggerContainer>
            </section>

            <FadeInView className="w-full">
                <ProjectChallenges detail={detail} title="Product and engineering decisions" />
            </FadeInView>

            <section className="w-full flex flex-col items-center gap-8" aria-label="Build notes">
                <SectionHeading title="Build notes" />
                <StaggerContainer className="mx-auto w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-4 justify-items-center">
                    {detail.vlog.map((v) => (
                        <StaggerItem key={v.title} className="w-full">
                            <article className="flex h-full flex-col items-center gap-3 text-center rounded-xl ring-1 ring-zinc-900/10 dark:ring-white/10 p-5">
                                <span className="text-xs text-zinc-600 dark:text-zinc-400">{v.date}</span>
                                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{v.title}</h3>
                                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{v.body}</p>
                            </article>
                        </StaggerItem>
                    ))}
                </StaggerContainer>
            </section>

            <section className="w-full flex flex-col items-center gap-8" aria-label="Lessons">
                <SectionHeading title="What I learned" />
                <ul className="mx-auto max-w-5xl list-none grid grid-cols-1 md:grid-cols-3 gap-6 justify-items-center">
                    {detail.learnings.map((learning, i) => (
                        <li
                            key={i}
                            className={cn(
                                "text-center text-base sm:text-lg leading-snug text-zinc-900 dark:text-zinc-100",
                                adlam_display.className
                            )}
                        >
                            {learning}
                        </li>
                    ))}
                </ul>
            </section>
        </AnimatedPage>
    )
}
