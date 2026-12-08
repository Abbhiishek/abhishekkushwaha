import { AnimatedPage } from "@/components/AnimatedList"
import { FadeInView, StaggerContainer, StaggerItem } from "@/components/ui/motion"
import { SectionHeading } from "@/components/ui/section-heading"
import { bookshelf, getBooksByStatus, type BookItem, type ReadingStatus } from "@/lib/bookshelf"
import { pageSocialMetadata } from "@/lib/og-metadata"
import { cn } from "@/utils/cn"
import { adlam_display } from "@/utils/font"
import { ArrowUpRight } from "lucide-react"
import { Metadata } from "next"
import Image from "next/image"

export const metadata: Metadata = {
    title: "Bookshelf",
    description: "Books, blogs, and papers that shape how I think about AI systems, engineering, and the craft.",
    ...pageSocialMetadata({
        page: "bookshelf",
        title: "Bookshelf",
        description: "Books, blogs, and papers that shape how I think about AI systems, engineering, and the craft.",
    }),
}

const sections: { status: ReadingStatus; label: string; sublabel: string }[] = [
    { status: "reading", label: "Reading now", sublabel: "Active on the desk" },
    { status: "completed", label: "Finished", sublabel: "Lessons carried into the work" },
    { status: "want-to-read", label: "Up next", sublabel: "Queued, in order of priority" },
]

const typeBadge: Record<BookItem["type"], string> = {
    book: "Book",
    blog: "Essay",
    paper: "Paper",
}

export default function Bookshelf() {
    return (
        <AnimatedPage className="w-full min-h-screen h-full p-4 lg:p-8 flex flex-col items-center text-center relative">
            <section className="flex flex-col items-center text-center w-full max-w-5xl mx-auto mt-16 lg:mt-0 gap-16 lg:gap-20 mb-20">
                <header className="flex flex-col items-center text-center gap-4 max-w-3xl mx-auto">
                    <SectionHeading
                        as="h1"
                        title="Bookshelf"
                        intro="Books, essays, and papers that shape how I think about AI systems, engineering craft, and the leadership work behind both. The notes are why something stayed — not a review."
                    />
                    <BookCounter />
                </header>

                {sections.map((section) => {
                    const items = getBooksByStatus(section.status)
                    if (items.length === 0) return null

                    return (
                        <FadeInView key={section.status} className="w-full">
                            <section className="flex flex-col items-center text-center w-full gap-8">
                                <div className="flex flex-col items-center gap-2">
                                    <SectionHeading title={section.label} intro={section.sublabel} />
                                    <span className="text-xs text-zinc-600 dark:text-zinc-400">
                                        {items.length} {items.length === 1 ? "item" : "items"}
                                    </span>
                                </div>

                                <StaggerContainer className="grid w-full grid-cols-1 md:grid-cols-2 justify-items-center gap-4 lg:gap-5">
                                    {items.map((item) => (
                                        <StaggerItem key={item.title} className="w-full h-full">
                                            <BookCard item={item} />
                                        </StaggerItem>
                                    ))}
                                </StaggerContainer>
                            </section>
                        </FadeInView>
                    )
                })}
            </section>
        </AnimatedPage>
    )
}

function BookCounter() {
    const reading = bookshelf.filter((b) => b.status === "reading").length
    const finished = bookshelf.filter((b) => b.status === "completed").length
    const queued = bookshelf.filter((b) => b.status === "want-to-read").length
    return (
        <div className="grid grid-cols-3 justify-items-center gap-x-6 gap-y-2 w-full max-w-md mx-auto text-xs pt-3">
            <Stat label="Reading" value={reading} />
            <Stat label="Finished" value={finished} />
            <Stat label="Queued" value={queued} />
        </div>
    )
}

function Stat({ label, value }: { label: string; value: number }) {
    return (
        <div className="flex flex-col items-center">
            <span className="text-zinc-900 dark:text-zinc-100 text-lg">{value}</span>
            <span className="text-zinc-600 dark:text-zinc-400">{label}</span>
        </div>
    )
}

function BookCard({ item }: { item: BookItem }) {
    const Wrapper: React.ElementType = item.url ? "a" : "div"
    const wrapperProps = item.url ? { href: item.url, target: "_blank", rel: "noopener noreferrer" } : {}

    return (
        <Wrapper
            {...wrapperProps}
            className={cn(
                "group flex flex-col items-center text-center gap-4 p-5 rounded-xl ring-1 ring-zinc-900/10 dark:ring-white/10 h-full w-full",
                item.url && "hover:ring-zinc-900/20 dark:hover:ring-white/20 transition-colors"
            )}
        >
            <BookCover item={item} />
            <div className="flex flex-col items-center gap-2 min-w-0 w-full">
                <header className="flex flex-col items-center gap-1 min-w-0">
                    <div className="flex items-center justify-center gap-1.5">
                        <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">
                            {item.title}
                        </h3>
                        {item.url && (
                            <ArrowUpRight
                                size={14}
                                className="text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 shrink-0"
                            />
                        )}
                    </div>
                    <span className="text-sm text-zinc-600 dark:text-zinc-400">{item.author}</span>
                </header>
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                    <span>{typeBadge[item.type]}</span>
                    {item.topic && (
                        <>
                            <span>·</span>
                            <span className="px-2 py-0.5 rounded ring-1 ring-zinc-900/10 dark:ring-white/10">
                                {item.topic}
                            </span>
                        </>
                    )}
                </div>
                {item.note && (
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed italic mt-1">
                        &ldquo;{item.note}&rdquo;
                    </p>
                )}
            </div>
        </Wrapper>
    )
}

function BookCover({ item }: { item: BookItem }) {
    if (item.cover) {
        return (
            <div className="shrink-0 relative w-20 sm:w-24 h-28 sm:h-32 rounded-md overflow-hidden ring-1 ring-zinc-900/10 dark:ring-white/10 bg-zinc-100 dark:bg-zinc-900">
                <Image
                    src={item.cover}
                    alt={`${item.title} cover`}
                    fill
                    sizes="96px"
                    className="object-cover"
                />
            </div>
        )
    }
    // Typographic fallback — show first 1-2 letters of title in a stylized "spine"
    const initials = item.title
        .split(" ")
        .filter((w) => /^[A-Za-z]/.test(w))
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("")
    return (
        <div
            aria-hidden
            className="shrink-0 relative w-20 sm:w-24 h-28 sm:h-32 rounded-md overflow-hidden ring-1 ring-zinc-900/10 dark:ring-white/10 flex flex-col items-center justify-center gap-1"
        >
            <span className="text-xs text-zinc-600 dark:text-zinc-400">{typeBadge[item.type]}</span>
            <span
                className={cn(
                    "text-3xl text-zinc-700 dark:text-zinc-300 tracking-tight",
                    adlam_display.className
                )}
            >
                {initials || "·"}
            </span>
            <span className="absolute left-1 top-1 bottom-1 w-px bg-brand-peach/60" />
        </div>
    )
}
