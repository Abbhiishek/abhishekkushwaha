
import { BookOpen, BriefcaseBusiness, Code, Flame, Home, Library, MicVocal, Paperclip, PenLine, User } from "lucide-react";

// Pages still being reworked: listed in development, hidden in production.
export const DEV_ONLY = new Set(["/blog", "/bookshelf", "/tech", "/talks", "/links", "/work"]);
const isDev = process.env.NODE_ENV === "development";

const allNavbarItems = [
    {
        name: "Home",
        slug: "/",
        icon: Home,
    },
    {
        name: "About",
        slug: "/about",
        icon: User,
    },
    {
        name: "Projects",
        slug: "/project",
        icon: Code,
    },
    {
        name: "Blogs",
        slug: "/blog",
        icon: PenLine,
    },
    {
        name: "Bookshelf",
        slug: "/bookshelf",
        icon: Library,
    },
    {
        name: "Tech",
        slug: "/tech",
        icon: Flame,
    },
    {
        name: "Talks",
        slug: "/talks",
        icon: MicVocal,
    },
    {
        name: "Links",
        slug: "/links",
        icon: Paperclip,
    },
    {
        name: "Work",
        slug: "/work",
        icon: BriefcaseBusiness,
    },
];

export const NavbarItems = allNavbarItems.filter((item) => isDev || !DEV_ONLY.has(item.slug));
