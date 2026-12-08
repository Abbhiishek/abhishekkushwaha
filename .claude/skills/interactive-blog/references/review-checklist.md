# Lead review checklist

Run this for every post before calling it done. The dev server is `pnpm dev` (the preview config in `.claude/launch.json`).

## Content
- [ ] The opening hook is a concrete scene: a time, a person, a symptom. It is not a definition.
- [ ] Each widget has a "try this" line before it and a "what you saw" line after it.
- [ ] Each term is defined once, at first use. No hype words. The rule of thumb is memorable.
- [ ] Fiction is stated once. There are no invented anecdotes about the author and no real metrics.
- [ ] Facts that depend on a version are cited, and anything the agent wasn't sure about is softened or removed.
  - Check services the agent flagged. Remove any that might be retired.
- [ ] Shared details are consistent across the series: runtime versions (`grep -rn "node:" content/blog components/blog`), cast names and the palette.
- [ ] The References links open. Some docs sites block scripts with a 403; a 403 alone is not proof the link is broken.

## Widgets
Set the browser to the mobile preset (375 × 812) so screenshots are real pixels. Scroll each `figure` into view and wait about 5 to 8 seconds.
- [ ] The page never scrolls sideways: `document.documentElement.scrollWidth === innerWidth`.
- [ ] Autoplay **advances**. Take two screenshots about 8 seconds apart and confirm the state changed. A stall usually means a timer effect is missing its step dependency.
- [ ] The demo stops on the first press, and the controls do what their labels say.
- [ ] Nothing overlaps during transitions. For an `AnimatePresence` swap in a fixed box, use `mode="wait"`, not `popLayout`.
- [ ] Dark mode reads well. To set it: `localStorage.setItem('theme','dark'); location.reload()`.
- [ ] Colour meaning holds: red only for errors or failures, never for a neutral marker.
- [ ] No labels are cut off at 375 px. If one is, reduce padding before shrinking text.

## Wiring
- [ ] Each `{{widget:name}}` in the post has a matching entry in `components/blog/widgets/index.ts`. Check the server HTML for leftover `{{widget:` text.
- [ ] The slug is in `lib/series.ts` if it is a chapter, and the chapter number shows correctly on `/blog`.
- [ ] "Keep reading" at the bottom of the post shows the right next and previous chapters.

## Build
- [ ] `pnpm lint`
- [ ] `pnpm build` (type-checks; Vercel runs this) and the post shows as `●` (SSG).
- [ ] `pnpm build:vinext` (the Cloudflare build)
- [ ] There are no console errors on a fresh load of each post. Ignore messages marked "from an earlier page load".

## Finish
- [ ] The ledger row is added to `content/editorial/blog-ledger.md`.
- [ ] The summary to the user says what shipped, what was fixed and what is unverified. Commit only when asked.
