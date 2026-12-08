export interface BlogPost {
    slug: string
    title: string
    description: string
    date: string
    tags: string[]
    coverImage: string
    featured: boolean
    readingTime: number
}

export interface BlogPostWithContent extends BlogPost {
    html: string
}


export type ProjectStatus = "shipped" | "ongoing" | "archived" | "sunset"

/** Where a project sits on the projects page. */
export type ProjectGroup = "flagship" | "building" | "suite" | "earlier"

export interface Project {
    slug: string
    title: string
    tagline: string
    description: string
    stack: string[]
    group: ProjectGroup
    status: ProjectStatus
    period: string
    /** What I did, when it is not simply "built it". */
    role?: string
    /** A product screenshot, where one exists. */
    image?: string
    logo?: string
    githubUrl?: string
    liveUrl?: string
    /** A blog post that tells the full build story. */
    postSlug?: string
}
