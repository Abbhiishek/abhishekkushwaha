import type { Project } from "./types"

/**
 * Every project, in the order the projects page tells the story. Each one has
 * its own hand-built page in components/projects/pages/ (see registry.ts).
 */
export const projects: Project[] = [
    {
        slug: "mockmentor",
        title: "MockMentor",
        tagline: "An AI coach that helps you crack your exam.",
        description:
            "Original mock tests, answer checks and day-by-day study plans for JEE, NEET, CAT, UPSC and more, right inside ChatGPT. Free for every student.",
        stack: ["MCP", "ChatGPT apps", "Next.js", "Cloudflare Workers", "Postgres", "Capacitor"],
        group: "flagship",
        status: "ongoing",
        period: "2026",
        logo: "/projects/mockmentor-logo.png",
        liveUrl: "https://mockmentor.ai",
    },
    {
        slug: "nuvyam",
        title: "Nuvyam",
        tagline: "A Windows workspace for running coding agents in parallel.",
        description:
            "Every coding-agent task gets its own Git branch and worktree, its own terminal, and its own review, so several agents can work at once without stepping on each other.",
        stack: ["Windows", "Git worktrees", "Agent CLIs", "PTY", "MCP"],
        group: "flagship",
        status: "shipped",
        period: "2026",
        image: "/nuvyam-banner.png",
        liveUrl: "https://nuvyam.com/",
    },
    {
        slug: "vaaniflow",
        title: "VaaniFlow",
        tagline: "Hold a key, speak, and your words appear wherever you were typing.",
        description:
            "Open-source, system-wide dictation for Windows: chunked Whisper transcription, a personal dictionary, optional AI clean-up, and text injected straight into the app you were already using.",
        stack: ["Electron", "Azure OpenAI", "Whisper", "Win32", "PowerShell"],
        group: "flagship",
        status: "shipped",
        period: "2026",
        image: "/vaaniflow.png",
        githubUrl: "https://github.com/Abbhiishek/vaaniflow",
        liveUrl: "https://vaaniflow.vercel.app/",
        postSlug: "vaaniflow-open-source-dictation-windows",
    },
    {
        slug: "hyrecruitai",
        title: "HyrecruitAI",
        tagline: "AI interviews that help companies screen and hire, at scale.",
        description:
            "A hiring platform for companies: AI resume screening, voice and video interviews run by an AI interviewer, live screening, and an evaluation report for every candidate. I co-founded it and led engineering as CTO.",
        stack: ["WebRTC", "Whisper", "LLMs", "pgvector", "Redis", "Azure AI Search"],
        group: "flagship",
        status: "shipped",
        period: "2024",
        role: "Co-founder & CTO",
        logo: "/logos/hyrecruitai_logo.jpg",
        liveUrl: "https://hyrecruitai.com",
    },
    {
        slug: "heymibo",
        title: "HeyMibo",
        tagline: "An Android app that helps creators understand and plan their content, with AI.",
        description:
            "A companion for content creators: see what is working, keep the whole content journey in one place, and let AI help decide what to make next.",
        stack: ["Android", "AI"],
        group: "building",
        status: "ongoing",
        period: "2026",
    },
    {
        slug: "kabootr",
        title: "Kabootr",
        tagline: "Private browser tools for PDFs, images and short links.",
        description:
            "Three tools that do their work in your browser: PDF Tools and PixelMorph never upload your files, and Linky keeps link analytics free of tracking.",
        stack: ["Astro", "React", "Canvas", "WASM", "Cloudflare Workers", "D1"],
        group: "suite",
        status: "ongoing",
        period: "2026",
        image: "/pdf-kabootr.png",
    },
    {
        slug: "devresume",
        title: "DevResume",
        tagline: "Portfolio builder with custom domains for developers.",
        description:
            "A hosted portfolio platform where developers could create a site, manage their resume, projects and posts, and publish on a subdomain or their own domain.",
        stack: ["Next.js", "Prisma", "Postgres", "Clerk", "Vercel DNS"],
        group: "earlier",
        status: "shipped",
        period: "2023",
        image: "/devresume.png",
        githubUrl: "https://github.com/Abbhiishek/dresume",
    },
    {
        slug: "wiidgets",
        title: "Wiidgets",
        tagline: "API endpoints that render GitHub widgets as SVG.",
        description:
            "README and profile widgets served as SVG from a URL: banners, repo cards and Buy Me a Coffee cards, with themes, built on GitHub data.",
        stack: ["Next.js", "SVG", "GitHub API", "Vercel"],
        group: "earlier",
        status: "shipped",
        period: "2023",
        image: "/wiidgets.png",
        githubUrl: "https://github.com/Abbhiishek/Widgets",
    },
    {
        slug: "todoska",
        title: "Todoska",
        tagline: "Python CLI todo tracker with rich terminal tables.",
        description:
            "A pip-installable todo manager with add, show, update, complete and delete commands, categories, status tracking and Rich-rendered tables.",
        stack: ["Python", "Typer", "Rich", "SQLite", "PyPI"],
        group: "earlier",
        status: "shipped",
        period: "2023",
        image: "/todoska.gif",
        githubUrl: "https://github.com/Abbhiishek/Todoska",
    },
    {
        slug: "code-community-music",
        title: "Code Community Music",
        tagline: "A community for developers and musicians, built with React and Django.",
        description:
            "Members could sign in, share projects and ideas, and talk in forums, with Docker running the whole stack locally.",
        stack: ["React", "Next.js", "Django", "Postgres", "Docker"],
        group: "earlier",
        status: "archived",
        period: "2022",
        image: "/ccm.png",
        githubUrl: "https://github.com/Abbhiishek/codecommunitymusic",
    },
]

/** The Kabootr tools used to have pages of their own; they now live on one. */
export const movedSlugs: Record<string, string> = {
    "pdf-kabootr": "kabootr#pdf",
    "pixel-kabootr": "kabootr#pixel",
    "linky-kabootr": "kabootr#linky",
}

export function getProjectBySlug(slug: string): Project | undefined {
    return projects.find((p) => p.slug === slug)
}

/** The project after this one, wrapping round, for "next up". */
export function getNextProject(slug: string): Project {
    const i = projects.findIndex((p) => p.slug === slug)
    return projects[(i + 1) % projects.length]
}
