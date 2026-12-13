
import { Briefcase, Code, Fire, Home, Pencil, Sparkle, User } from "@/components/ui/icons";

// Pages still being reworked: listed in development, hidden in production.
export const DEV_ONLY = new Set<string>([]);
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
        icon: Pencil,
    },
    {
        name: "Skills",
        slug: "/skills",
        icon: Sparkle,
    },
    {
        name: "Tech",
        slug: "/tech",
        icon: Fire,
    },
    {
        name: "Work",
        slug: "/work",
        icon: Briefcase,
    },
];

export const NavbarItems = allNavbarItems.filter((item) => isDev || !DEV_ONLY.has(item.slug));
