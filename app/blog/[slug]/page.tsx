import { KeepReading } from "@/components/blog/KeepReading"
import { PostBody } from "@/components/blog/PostBody"
import { PostContents, PostProgress, type PostHeading } from "@/components/blog/PostContents"
import ContactCTA from "@/components/home/ContactCTA"
import { display } from "@/components/projects/frames"
import { BackLink } from "@/components/projects/kit"
import { BuildInView, BuildReveal } from "@/components/ui/blueprint"
import { AnimatedPage } from "@/components/AnimatedList"
import { cn } from "@/utils/cn"
import { getAllBlogPosts, getBlogPostBySlug, getRelatedBlogPosts } from "@/lib/blogs"
import { blogSocialMetadata } from "@/lib/og-metadata"
import { Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"
import { removedPostSlugs } from "@/lib/removed-posts"

interface Props {
    params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
    const posts = getAllBlogPosts()
    return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params
    const post = getBlogPostBySlug(slug)
    if (!post) return { title: "Post Not Found" }

    return {
        title: post.title,
        description: post.description,
        keywords: post.tags.join(", "),
        ...blogSocialMetadata({
            title: post.title,
            description: post.description,
        }),
    }
}

/** The post's sections, read from the ids showdown gives each h2. */
function sectionsOf(html: string): PostHeading[] {
    return [...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((m) => ({
        id: m[1],
        title: m[2]
            .replace(/<[^>]+>/g, "")
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&amp;/g, "&")
            .trim(),
    }))
}

export default async function BlogPost({ params }: Props) {
    const { slug } = await params
    if (removedPostSlugs.has(slug)) permanentRedirect("/blog")
    const post = getBlogPostBySlug(slug)

    if (!post) notFound()

    const date = new Date(post.date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    })

    const sections = sectionsOf(post.html)

    return (
        <AnimatedPage className="relative flex w-full flex-col items-center px-4 pb-20 pt-10 text-center lg:px-8 lg:pt-0">
            <BuildInView className="flex min-h-[calc(55svh-5rem)] w-full max-w-4xl flex-col items-center justify-center gap-6">
                <BuildReveal start={0} radius={6}>
                    <BackLink href="/blog" label="All notes" />
                </BuildReveal>
                <BuildReveal start={0.05} radius={12}>
                    <h1
                        className={cn(
                            "text-balance text-[clamp(2.2rem,6vw,4rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white",
                            display
                        )}
                    >
                        {post.title}
                    </h1>
                </BuildReveal>
                {post.description && (
                    <BuildReveal start={0.15} radius={6} className="max-w-2xl">
                        <p className="text-balance text-lg text-zinc-800 dark:text-zinc-200">
                            {post.description}
                        </p>
                    </BuildReveal>
                )}
                <BuildReveal start={0.25} radius={6}>
                    <p className="flex gap-4 text-sm text-zinc-600 dark:text-zinc-400">
                        <span>{date}</span>
                        <span>{post.readingTime} min read</span>
                    </p>
                </BuildReveal>
            </BuildInView>

            {/* A paper sheet to read on: long text doesn't survive the painting. */}
            <article className="mt-6 w-full max-w-4xl rounded-[2rem] bg-scene-cloud/95 px-4 py-10 shadow-2xl shadow-black/10 ring-1 ring-black/5 backdrop-blur-sm sm:px-10 sm:py-14 max-sm:-mx-1 dark:bg-scene-dusk/95 dark:ring-white/10">
                <PostContents headings={sections} />
                <PostBody html={post.html} />
            </article>

            <PostProgress headings={sections} />

            <div className="mt-28 flex w-full justify-center">
                <KeepReading {...getRelatedBlogPosts(post.slug)} />
            </div>

            <div className="mt-28 flex w-full justify-center">
                <ContactCTA />
            </div>
        </AnimatedPage>
    )
}
