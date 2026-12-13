# CLAUDE.md

## Project Overview

Personal portfolio for Abhishek Kushwaha, positioned as an **AI product engineer building real-time intelligent systems** (voice agents, LLM evaluation, guardrails, semantic caching, search, multi-tenant SaaS). HyrecruitAI is one proof point, not the whole identity — see `docs/superpowers/specs/2026-05-27-portfolio-ai-systems-lab-design.md` for the design direction.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript 5
- **Alt runtime:** [vinext](https://www.npmjs.com/package/vinext) (Vite-based Next.js) deployed to **Cloudflare Workers** (`vite.config.ts`, `wrangler.jsonc`, `worker/index.ts`)
- **Styling:** Tailwind CSS 3.4 + `@tailwindcss/typography`; custom palette (`navy-blue-*`, `neutrals-*`, `brand-dark`) in `tailwind.config.ts`
- **Animation:** Framer Motion 11 (shared primitives in `components/ui/motion.tsx`)
- **Navigation:** kbar command palette (`components/CMD.tsx`, actions in `lib/actions.ts`), dock + mobile nav
- **Theme:** next-themes, class-based dark mode
- **Sound:** `cuelume` interaction sounds via `components/SoundProvider.tsx`
- **Content:** Local Markdown in `content/`, parsed with a custom frontmatter parser + showdown (`lib/markdown.ts`)
- **Package manager:** pnpm (`pnpm-lock.yaml`)

## Commands

```bash
pnpm dev            # Next.js dev server (port 3000)
pnpm build          # Next.js production build
pnpm lint           # ESLint, --max-warnings 0
pnpm prettier       # Format everything
pnpm dev:vinext     # vinext dev server (port 3000)
pnpm build:vinext   # vinext build -> dist/ (used for Cloudflare)
```

The preview config in `.claude/launch.json` (`portfolio-dev`) runs `pnpm dev`.

## Project Structure

```
app/                 # App Router pages + app/api/og (dynamic OG images)
components/
  home/              # Home sections: Hero, CaseStudies, SelectedWriting, CurrentFocus, ContactCTA, ...
  skills/            # Terminal (copyable commands), parts (agent chips, Mono)
  projects/          # kit, frames, scenes/ (animated product UIs), pages/ (one file per project)
  blog/              # Blog CTA
  ui/                # Motion/visual primitives (bento-grid, wobble-card, noise, ...)
lib/                 # Data + loaders (projects, case studies, work, tech, bookshelf, links, nav, blogs, OG)
content/             # Markdown: about.md, work.md, now.md, blog/*.md
content/editorial/   # Editorial notes (blog-ledger.md) — NOT published
docs/                # Design specs
worker/              # Cloudflare Worker entry (vinext handler + Cloudflare Images)
utils/               # cn() helper, fonts
public/              # Static assets
```

## Content Model

- **Dual content loader — keep in sync.** Code imports `@/lib/content`. Under Next.js it resolves to `lib/content.ts` (reads from disk via `node:fs`). Under vinext, `vite.config.ts` aliases it to `lib/content.vite.ts` (bundles Markdown with `import.meta.glob`, since Workers have no filesystem). Any change to the loader API must be made in both files.
- **Blog posts** live in `content/blog/<slug>.md`; the filename is the URL slug. Frontmatter is parsed line-by-line as flat `key: value` strings:
  ```yaml
  ---
  title: '...'
  description: '...'
  date: 'YYYY-MM-DD'
  tags: llm, evaluation, ai-engineering   # comma-separated, not a YAML list
  coverImage: /me.webp                    # defaults to /me.webp
  featured: true                          # shows on the home page
  ---
  ```
- **Before writing or rewriting a blog post**, read `content/editorial/blog-ledger.md`: each article has a recorded thesis and overlap boundary, and new posts must stay distinct. Update the ledger with any new post.
- **Interactive widgets in posts:** a paragraph that is exactly `{{widget:name}}` renders a client component registered in `components/blog/widgets/index.ts` (see `components/blog/PostBody.tsx`). Widgets live in `components/blog/widgets/<folder>/` and share `Frame.tsx`. The "Building Tiffin" series order is `lib/series.ts`. To write a new post, use the project skill `.claude/skills/interactive-blog/` (plan → scaffold widget slots → one agent per post → lead review checklist).
- Removed posts redirect to `/blog` via `lib/removed-posts.ts`.
- **Projects** are listed in `lib/project.ts` (`Project` type in `lib/types.ts`; `group` places it on the index: flagship, building, suite, earlier). Every project has its own hand-designed page in `components/projects/pages/<Name>.tsx`, registered by slug in `pages/registry.ts`; there is no shared template. Pages compose small parts from `components/projects/kit.tsx` (server) and `frames.tsx` (client-safe: Window, Phone, marker, Badge), and animated product scenes from `components/projects/scenes/` (driven by `useScene`, which jumps to the finished state under reduced motion). Old slugs that moved are redirected via `movedSlugs` in `lib/project.ts`.
- **Skills** (`/skills`, `/skills/[slug]`): `lib/skills.ts` lists the agent skills and Claude Code mods from the `Abbhiishek/skills` GitHub repo. `slug` is the skill's folder name there (also its install name). Unlike projects, every skill page is generated from one template (`app/skills/[slug]/page.tsx`): add an entry (about, use/skip, what's inside, prompts, best practices) and the page, install commands and source links follow. Mods are listed on the index only and link to GitHub.
- **Home case studies:** `lib/case-studies.ts`. **Work:** `lib/work.ts`. **Tech/gadgets:** `lib/tech.ts`. **Books** (the About page's "currently reading"): `lib/bookshelf.ts`.
- `app/blog/[slug]`, `app/project/[slug]` and `app/skills/[slug]` are statically generated via `generateStaticParams`.

## Pages

`/` home · `/about` · `/project` + `/project/[slug]` · `/blog` + `/blog/[slug]` · `/skills` + `/skills/[slug]` · `/work` · `/tech` · `/education` (redirects to `/about`) · `/api/og` (OG image route; use `lib/og-metadata.ts` helpers like `pageSocialMetadata` for page metadata).

## Code Conventions

- **Components:** PascalCase filenames and exports; utilities camelCase
- **Path alias:** `@/*` maps to the project root
- **Styling:** Tailwind only (no CSS modules); dark mode via `dark:`
- **React:** Server components by default; `"use client"` only where interactivity is needed
- **Text on the painting:** content that can land on the bright lower part of the scene before the reader scrolls gets `scene-halo` (in `app/globals.css`): a feathered patch of fog that `SceneBackground` fades out as the page-wide haze fades in. Put it outside `InkIn`, whose mask clips it.
- **Touch targets:** controls are 44px on touch screens via `[@media(pointer:coarse)]:min-h-11`; blog widget buttons get it from the `.blog-widget` rule in `globals.css`. Mouse sizes stay compact.
- **Blog posts:** `components/blog/PostContents.tsx` builds the progress bar, the desktop section rail (1400px and up) and the folded contents list from each post's `h2` ids.
- **Sound:** interactive elements get sounds automatically. Add `data-cuelume-silent` to opt a subtree out, `data-sound-density="dense"` for quieter hover sounds.
- **Formatting:** Prettier — ES5 trailing commas, 2-space indent, single quotes, semicolons (older files use double quotes / no semicolons; don't reformat unrelated code)
- **Commits:** Conventional commits per `commitlint.config.cjs` (lowercase type/scope, header ≤ 100 chars, no trailing period). Note: no Husky hooks are currently installed (`.husky/` only has the `_` folder), so lint/commitlint are not enforced automatically — run `pnpm lint` before committing.

## Deployment Notes

- `lib/site.ts` hardcodes the production URL used for `metadataBase` and OG links (`getSiteUrl()`); keep it in sync with the real domain.
- Remote images: all HTTPS hosts allowed (`next.config.mjs`).
- Generated dirs (`.next/`, `dist/`, `.wrangler/`, `.vinext/`) are gitignored — don't commit them.
