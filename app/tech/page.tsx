import { AnimatedPage } from "@/components/AnimatedList"
import { FadeInView, StaggerContainer, StaggerItem } from "@/components/ui/motion"
import { SectionHeading } from "@/components/ui/section-heading"
import { pageSocialMetadata } from "@/lib/og-metadata"
import { gadgets, stack, tools, type TechItem, type TechSection } from "@/lib/tech"
import { cn } from "@/utils/cn"
import { adlam_display } from "@/utils/font"
import { ArrowUpRight } from "lucide-react"
import { Metadata } from "next"

export const metadata: Metadata = {
    title: "Tech & gadgets",
    description: "Hardware, software, and the daily tooling I use to build AI product systems.",
    keywords: "tech, gadgets, tools, ai tools, llm tools, vector databases, tech stack",
    ...pageSocialMetadata({
        page: "tech",
        title: "Tech & gadgets",
        description: "Hardware, software, and the daily tooling I use to build AI product systems.",
    }),
}

const groups: { id: string; label: string; blurb: string; sections: TechSection[] }[] = [
    {
        id: "gadgets",
        label: "Gadgets",
        blurb: "The physical kit on my desk.",
        sections: gadgets,
    },
    {
        id: "tools",
        label: "Tools",
        blurb: "AI, LLM infra, vector databases, and daily-driver software.",
        sections: tools,
    },
    {
        id: "stack",
        label: "Stack",
        blurb: "The product, backend, and infra choices I keep reaching for.",
        sections: stack,
    },
]

export default function TechPage() {
    return (
        <AnimatedPage className="w-full min-h-screen h-full p-4 lg:p-8 flex flex-col items-center text-center relative">
            <section className="flex flex-col items-center text-center w-full max-w-5xl mx-auto mt-16 lg:mt-0 gap-16 lg:gap-20 mb-20">
                <header className="flex flex-col items-center text-center gap-4 max-w-3xl mx-auto">
                    <SectionHeading
                        as="h1"
                        title="Tech & gadgets"
                        intro="A living list of the hardware and software I use to build, ship, and ship again. I update this when something earns a permanent spot — not when a new launch happens."
                    />
                    <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 pt-2">
                        {groups.map((g) => (
                            <a
                                key={g.id}
                                href={`#${g.id}`}
                                className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                            >
                                {g.label}
                            </a>
                        ))}
                    </nav>
                </header>

                {groups.map((group) => (
                    <TechGroup key={group.id} group={group} />
                ))}
            </section>
        </AnimatedPage>
    )
}

function TechGroup({ group }: { group: (typeof groups)[number] }) {
    return (
        <section id={group.id} className="flex flex-col items-center text-center w-full gap-10 scroll-mt-10">
            <FadeInView>
                <SectionHeading title={group.label} intro={group.blurb} />
            </FadeInView>

            <div className="flex flex-col items-center w-full gap-12">
                {group.sections.map((section) => (
                    <TechSubsection key={section.id} section={section} />
                ))}
            </div>
        </section>
    )
}

function TechSubsection({ section }: { section: TechSection }) {
    return (
        <FadeInView className="w-full">
            <div className="flex flex-col items-center text-center w-full gap-6">
                <header className="flex flex-col items-center text-center gap-2 max-w-2xl mx-auto">
                    <h3
                        className={cn(
                            "text-2xl sm:text-3xl text-zinc-900 dark:text-zinc-100 tracking-tight",
                            adlam_display.className
                        )}
                    >
                        {section.title}
                    </h3>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{section.blurb}</p>
                </header>
                <StaggerContainer className="grid w-full grid-cols-1 sm:grid-cols-2 justify-items-center gap-3 lg:gap-4">
                    {section.items.map((item) => (
                        <StaggerItem key={item.name} className="w-full h-full">
                            <TechCard item={item} />
                        </StaggerItem>
                    ))}
                </StaggerContainer>
            </div>
        </FadeInView>
    )
}

function TechCard({ item }: { item: TechItem }) {
    const Wrapper: React.ElementType = item.url ? "a" : "div"
    const wrapperProps = item.url ? { href: item.url, target: "_blank", rel: "noopener noreferrer" } : {}
    const Icon = item.icon
    return (
        <Wrapper
            {...wrapperProps}
            className={cn(
                "group flex flex-col items-center text-center gap-2 p-5 rounded-xl ring-1 ring-zinc-900/10 dark:ring-white/10 h-full w-full",
                item.url && "hover:ring-zinc-900/20 dark:hover:ring-white/20 transition-colors"
            )}
        >
            {Icon && (
                <span className="shrink-0 w-9 h-9 rounded-lg ring-1 ring-zinc-900/10 dark:ring-white/10 flex items-center justify-center text-zinc-700 dark:text-zinc-300">
                    <Icon className="w-4 h-4" />
                </span>
            )}
            <div className="flex items-center justify-center gap-1.5">
                <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">{item.name}</h4>
                {item.url && (
                    <ArrowUpRight
                        size={14}
                        className="text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 shrink-0"
                    />
                )}
            </div>
            {item.detail && <span className="text-xs text-zinc-600 dark:text-zinc-400">{item.detail}</span>}
            {item.purpose && (
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{item.purpose}</p>
            )}
            {item.note && (
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed pt-1 border-t border-dashed border-zinc-900/10 dark:border-white/10 mt-1">
                    {item.note}
                </p>
            )}
        </Wrapper>
    )
}
