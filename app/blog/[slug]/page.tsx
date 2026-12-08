import { AnimatedPage } from "@/components/AnimatedList"
import BlogCTA from "@/components/blog/BlogCTA"
import { SectionHeading } from "@/components/ui/section-heading"
import { getAllBlogPosts, getBlogPostBySlug } from "@/lib/blogs"
import { blogSocialMetadata } from "@/lib/og-metadata"
import { ArrowLeft, Calendar, Clock } from "lucide-react"
import { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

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

export default async function BlogPost({ params }: Props) {
    const { slug } = await params
    const post = getBlogPostBySlug(slug)

    if (!post) notFound()

    return (
        <AnimatedPage className="w-full flex flex-col items-center text-center gap-10 mb-24 mt-16 lg:mt-10 max-w-[92rem] mx-auto px-2 lg:px-4">
            <header className="flex flex-col items-center gap-6 w-full max-w-4xl mx-auto">
                <Link
                    href="/blog"
                    className="inline-flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors w-fit"
                >
                    <ArrowLeft size={14} />
                    Back to writing
                </Link>

                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-zinc-600 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                        <Calendar size={12} />
                        {new Date(post.date).toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                        })}
                    </span>
                    <span>/</span>
                    <span className="inline-flex items-center gap-1.5">
                        <Clock size={12} />
                        {post.readingTime} min read
                    </span>
                </div>

                <SectionHeading
                    as="h1"
                    title={post.title}
                    intro={post.description || undefined}
                />
            </header>

            <article className="w-full">
                <div
                    className="blog-prose prose prose-lg prose-zinc dark:prose-invert mx-auto w-full max-w-[68ch] text-left"
                    dangerouslySetInnerHTML={{ __html: post.html }}
                />
            </article>

            <BlogCTA />

            <footer className="flex flex-col items-center gap-4 pt-10 w-full max-w-2xl mx-auto border-t border-zinc-900/10 dark:border-white/10">
                <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-2xl">
                    Found something useful or wrong? I&apos;d rather hear about it than not.{" "}
                    <a
                        href="mailto:abhishekkushwaha1479@gmail.com"
                        className="text-brand-ember dark:text-brand-peach hover:underline underline-offset-4"
                    >
                        abhishekkushwaha1479@gmail.com
                    </a>
                    .
                </p>
            </footer>
        </AnimatedPage>
    )
}
