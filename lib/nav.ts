
import { BookOpen, BriefcaseBusiness, Code, Flame, Home, PenLine, User } from "lucide-react";

// Pages still being reworked: listed in development, hidden in production.
export const DEV_ONLY = new Set(["/tech"]);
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
        name: "Tech",
        slug: "/tech",
        icon: Flame,
    },
    {
        name: "Work",
        slug: "/work",
        icon: BriefcaseBusiness,
    },
];

export const NavbarItems = allNavbarItems.filter((item) => isDev || !DEV_ONLY.has(item.slug));
