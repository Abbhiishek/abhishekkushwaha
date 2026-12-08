import { ArrowUpRight, BriefcaseBusiness, Mail } from "lucide-react"
import Link from "next/link"

export default function BlogCTA() {
    return (
        <section
            className="mt-4 flex w-full max-w-3xl mx-auto flex-col items-center gap-7 text-center"
            aria-label="Contact"
        >
            <div className="flex flex-col items-center gap-3">
                <h2 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-zinc-950 dark:text-white">
                    Building something with agents, evaluation, voice, or AI infrastructure?
                </h2>
                <p className="max-w-2xl text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                    I write about the parts of AI products that survive production: latency, reliability,
                    evaluation quality, guardrails, tenant safety, and cost control.
                </p>
            </div>

            <div className="flex flex-col items-center justify-center gap-2 sm:flex-row">
                <a
                    href="mailto:abhishekkushwaha1479@gmail.com?subject=Senior%20AI%20engineering%20conversation"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                    <Mail size={16} />
                    Start a conversation
                </a>
                <Link
                    href="/work"
                    className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-zinc-800 ring-1 ring-zinc-900/10 transition-colors hover:ring-zinc-900/30 dark:text-zinc-200 dark:ring-white/10 dark:hover:ring-white/30"
                >
                    <BriefcaseBusiness size={16} />
                    See work proof
                    <ArrowUpRight size={14} />
                </Link>
            </div>
        </section>
    )
}
