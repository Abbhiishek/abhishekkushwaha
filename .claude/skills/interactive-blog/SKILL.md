---
name: interactive-blog
description: Turn a blog idea into a detailed, story-driven explainer post for this portfolio, with live interactive widgets (React + framer-motion) embedded in the Markdown. Plans the story and widgets, scaffolds and registers widget slots, runs one agent per post in parallel, then reviews everything in the browser. Use when the user asks to write, plan or build a blog post or a series of posts here, e.g. "write a post on Redis", "turn this idea into a blog", "add a chapter to the Tiffin series". Not for editing an existing post's wording, or for other pages.
---

# Interactive blog

Turns an idea ("Redis 101", "how CDNs work", "vector databases") into a post that matches the "Building Tiffin" series: a story with a fictional cast, precise teaching, and three or four widgets the reader plays with. The bar is set by the series' existing posts and their widgets. Read one post and two widgets before planning anything new.

- Posts: `content/blog/*.md` (Markdown, flat frontmatter).
- Widgets: `components/blog/widgets/<folder>/*.tsx`, registered in `components/blog/widgets/index.ts`.
- A paragraph that is exactly `{{widget:name}}` becomes the widget (`components/blog/PostBody.tsx`).
- Series order: `lib/series.ts`. Editorial boundaries: `content/editorial/blog-ledger.md`.
- Shared widget parts: `components/blog/widgets/Frame.tsx` (`Frame`, `Control`, `Label`) and `events.ts`.

## Workflow

### 1. Check the idea against the ledger
Read `content/editorial/blog-ledger.md`. A new post must own a different reader problem, thesis and angle from every row. If it overlaps one, narrow it or say so before going on.

Decide the home:
- **A Tiffin chapter:** it fits the story of the fictional food-delivery app growing up. Add its slug to `lib/series.ts` in story order.
- **A standalone post:** it lands in "Also in the notebook".

### 2. Plan the post (before any code)
Write a short plan and show it to the user when the idea is new or ambiguous. The plan covers:

- **Slug and title.** Punchy and specific; a metaphor title works well ("The post office and the diary").
- **The story.** One inciting failure that a reader can picture (a time, a customer, a symptom), then one concept per beat, and a resolution that replays the opening with the fix.
  - Reuse the cast: Asha, Ben and Chen as customers; checkout, email, kitchen and analytics as services.
  - Fiction is said once, lightly. No invented personal anecdotes about the author, and no real metrics.
- **One metaphor** that carries the whole post: doorman and receptionist, post office and diary, night-shift manager.
- **Three or four widgets.** Each teaches exactly one idea through direct manipulation: the reader changes X and sees Y happen. Name each one: a PascalCase component plus a kebab-case widget name. See `references/widget-ideas.md` for patterns that worked.
- **The rule of thumb** the post ends on.

### 3. Scaffold the widget slots
Create placeholder components and register them before any agent starts, so parallel agents never touch shared files:

```bash
node .claude/skills/interactive-blog/scripts/scaffold.mjs <folder> <Component>=<widget-name> [...]
# e.g.
node .claude/skills/interactive-blog/scripts/scaffold.mjs redis RedisDataTypes=redis-data-types RedisEviction=redis-eviction RedisPersistence=redis-persistence
```

The script creates `components/blog/widgets/<folder>/<Component>.tsx` placeholders (export names fixed) and adds imports and entries to `index.ts`. It is idempotent.

### 4. Build: one agent per post
Spawn one general-purpose agent per post. Several posts run in parallel, in the background. Each agent writes the post AND builds its widgets, so the words and widgets stay in step.

The prompt for each agent contains:
1. "Read and follow exactly:" plus the absolute path of `references/brief.md` in this skill.
2. The slug, the file path, the widget folder, and the exact component and widget names from step 3.
3. The story seed, metaphor and rule of thumb from step 2.
4. A spec for each widget: its UI, its interactions, what it teaches, and its reduced-motion still frame.
5. The facts to verify, with the official docs to verify them against.
6. For AI-related posts: "Read `~/.claude/skills/applied-ai-engineering/SKILL.md` and its references as the fact base."

Agents own only their own post file and widget folder. You, the lead, own everything shared: `index.ts`, `lib/series.ts`, the ledger and the post page. Agents return their ledger row instead of editing the ledger.

While they work, don't duplicate their work. Collect each ledger row as it arrives.

### 5. Review every post yourself
An agent's report is not proof. Run `references/review-checklist.md` in full. That means:
- every widget at phone width (375 px), in light and dark mode
- watching each widget's autoplay advance for at least 10 seconds
- checking console errors
- running lint and both builds

Fix what you find directly. Small fixes are faster than a round trip to an agent.

### 6. Finish
- Add the ledger rows to `content/editorial/blog-ledger.md`.
- Update `lib/series.ts` if the post is a chapter.
- Tell the user what shipped, what you fixed, and anything unverified.
- Commit and push only when asked.

## Keep in mind
- **Words over widgets when in doubt.** A widget that needs a paragraph to explain itself is teaching too many things.
- **Consistency across a series** (runtime versions, the cast, the palette) is the lead's job. Grep the whole series before finishing.
- **Labels on made-up numbers.** Prices, latencies and sizes in widgets are illustrative and labelled so.
