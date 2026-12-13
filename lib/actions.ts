import { createElement } from "react";
import { Briefcase, Code, Fire, Home, Pencil, Sparkle, User } from "@/components/ui/icons";
import { DEV_ONLY } from "./nav";

const isDev = process.env.NODE_ENV === "development";

const allActions = [
    {
        id: "home",
        name: "Home",
        shortcut: ["h"],
        keywords: "home",
        perform: () => (window.location.pathname = "/"),
        section: "Pages",
        icon: createElement(Home, { size: 16 }),
    },
    {
        id: "about",
        name: "About",
        shortcut: ["a"],
        keywords: "about",
        perform: () => (window.location.pathname = "/about"),
        section: "Pages",
        icon: createElement(User, { size: 16 }),
    },
    {
        id: "projects",
        name: "Projects",
        shortcut: ["p"],
        keywords: "projects",
        perform: () => (window.location.pathname = "/project"),
        section: "Pages",
        icon: createElement(Code, { size: 16 }),
    },
    {
        id: "blog",
        name: "Blog",
        shortcut: ["b"],
        keywords: "writing words article blog",
        perform: () => (window.location.pathname = "/blog"),
        section: "Pages",
        icon: createElement(Pencil, { size: 16 }),
    },
    {
        id: "skills",
        name: "Skills",
        shortcut: ["s"],
        keywords: "skills agent claude code codex mods plugins install",
        perform: () => (window.location.pathname = "/skills"),
        section: "Pages",
        icon: createElement(Sparkle, { size: 16 }),
    },
    {
        id: "tech",
        name: "Tech",
        shortcut: ["t"],
        keywords: "tech stack tools gadgets ai llm vector databases",
        perform: () => (window.location.pathname = "/tech"),
        section: "Pages",
        icon: createElement(Fire, { size: 16 }),
    },
    {
        id: "work",
        name: "Work",
        shortcut: ["w"],
        keywords: "work experience hyrecruitai ai product engineering",
        perform: () => (window.location.pathname = "/work"),
        section: "Pages",
        icon: createElement(Briefcase, { size: 16 }),
    },
];

// Icons match the dock (lib/nav.ts).
// Same rule as the dock: unfinished pages only show in development.
export const actions = allActions.filter((a) => isDev || !DEV_ONLY.has(`/${a.id}`));
