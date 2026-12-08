# Brief: write one interactive, story-driven explainer

You are writing ONE post for Abhishek Kushwaha's portfolio, plus the interactive widgets inside it. The stack is Next.js 16 App Router, React 19, TypeScript, Tailwind 3.4 (`darkMode: "class"`), framer-motion 11, lucide-react and react-icons/si. The repo root is the current project. It runs on Windows and files may be CRLF, so use the Edit and Write tools, not sed.

The owner does not want low-effort posts. Each post must be engaging, told as a story, precise, and carried by widgets that make the idea click.

## The quality bar: read these first
- **Example posts.** `content/blog/kafka-vs-rabbitmq.md` and `content/blog/kubernetes-101.md` show the voice, structure, pacing and honesty to match.
- **Example widgets.** `components/blog/widgets/KafkaLog.tsx` and `components/blog/widgets/kubernetes/K8sSelfHealing.tsx` show code quality, behaviour and look.
- **Shared widget parts.** `components/blog/widgets/Frame.tsx` (`Frame`, `Control`, `Label`) and `components/blog/widgets/events.ts`.
- **Post rendering.** In `components/blog/PostBody.tsx`, a paragraph that is exactly `{{widget:name}}` on its own line, with blank lines around it, becomes the registered widget.
- **Editorial rules.** `content/editorial/blog-ledger.md`. Rule 2 is the important one: no invented personal anecdotes, production metrics or employers. The story world is openly fictional.

## The story world
"Tiffin" is an imaginary food-delivery app. Its customers are Asha, Ben and Chen, and its services are checkout, email, kitchen and analytics. Series chapters follow its growth: Git, Docker, Kubernetes, load balancers, Kafka vs RabbitMQ, AI agents. Reuse the cast where natural. Say lightly, once, that it is made up. Every post must stand alone.

## Files you own (touch NOTHING else)
- **Your post:** `content/blog/<your-slug>.md`.
- **Your widgets:** the placeholder files already created in `components/blog/widgets/<your-folder>/`.
  - Replace each one but keep its export name. They are already registered.
  - Do NOT edit `index.ts`, `Frame.tsx`, `events.ts`, `lib/series.ts`, the ledger, or any other file.
  - You may add helper files inside your own folder.
- **Ledger row:** instead of editing the ledger, put a ready-to-paste ledger table row in your reply.

## Post format
```
---
title: '...'
description: '...'          # one sentence, under 160 characters
date: 'YYYY-MM-DD'           # the date you are told, else today
tags: a, b, c                # comma-separated
coverImage: /me.webp
featured: true
---
```
- **Length.** About 2,000 to 2,800 words of prose, plus any tables and code.
- **Structure.**
  - `##` headings read like story beats, not textbook sections: "3:07 am", "Enter the post office", "Six months later".
  - Each widget gets one line before it, telling the reader what to try ("Make Email slow, then flip to the broker."). After it, one or two sentences say what they just saw.
  - Define each term in one plain sentence the first time it appears.
  - Use short, correct code snippets where they clarify.
- **Ending.** A memorable one-line rule of thumb, a short return to the story, then a References list of official docs.

## Writing bar
- **Voice.** Second person, present tense for the story: a friendly, smart colleague at a whiteboard. Vary sentence length. Use concrete details: a time, a dish, a customer.
- **Teach mechanisms, not slogans.** Avoid "X is faster". Explain the different models and when each one wins.
- **Avoid:**
  - filler, hype and AI clichés: "in today's fast-paced world", "let's dive in", "game-changer", "seamless", "robust", "delve", "unlock", "supercharge"
  - em-dash pileups and rhetorical-question spam
- **Formatting.** `**bold**` only for key terms on first definition. At most two blockquotes. No HTML except the widget lines.
- **Facts.** Verify version-sensitive facts with web search (WebSearch, mode "standard"), preferring official docs. If unsure, say it cautiously or leave it out. Label any invented numbers (costs, latencies, sizes) as illustrative.

## Widget bar
- **Teach one idea.** Each widget teaches ONE idea through direct manipulation: the reader changes something and sees the consequence.
- **Use the shared parts.** `Frame` (title, optional icon, a warm handwritten one-line caption) and `Control` for pill buttons. Segmented choices are radio groups with `role="radiogroup"` and `role="radio"` plus `aria-checked`.
- **Autoplay.**
  - While in view (framer-motion `useInView`) and before the first interaction, run a short scripted or ambient demo. Show a tiny "Playing by itself. Press any button to take over." hint, and stop the demo on first interaction.
  - **If a timer advances a step counter, the effect that schedules it must list that counter (or the derived position) in its dependencies.** Otherwise it fires once and stalls. This bug has shipped before.
- **Off screen.** No timers or animation frames while out of view. Clean up every interval and timeout.
- **Reduced motion.** With `useReducedMotion`: no autoplay and no movement, and show a meaningful, readable still frame (the most telling moment). Controls still work, with instant state changes.
- **Hydration.** Render deterministically on the server. No `Math.random` or `Date` during render. Randomness belongs in effects and handlers; seeded or counter-based "random" is fine.
- **Fit.** Must look right in light and dark mode, and at **320 px of usable width** (a phone) up to about 768 px. Stack on small screens. Never scroll horizontally. Long code or JSON wraps.
- **Colour.**
  - Contrast: small text at least zinc-600 on light and zinc-400 on dark.
  - Look: crafted and calm. Quiet greys, with colour only where it carries meaning. Red means error, so don't use it for neutral things. No gradients, no emoji, no purple-as-AI, no sparkles. Use thin rings and rounded-xl.
  - Brand marks: real logos from `react-icons/si` in their brand colours, with a darker shade for small text on light backgrounds.
- **Accessibility.** Real buttons with labels. An `aria-live="polite"` region announces only results the user triggered.
- **Copy.** Sentence case, short and plain. No ALL CAPS labels.

## Done means
- `pnpm lint` passes (`--max-warnings 0`).
- `npx tsc --noEmit -p .` shows no errors in your files. Ignore stale errors under `.next/` and errors in other agents' folders.
- You have NOT run `pnpm build` or `pnpm dev`, or any browser tool. Other agents may be running, and the lead verifies visually.
- Your reply covers:
  - the title, description and section list
  - each widget's UI, interactions and reduced-motion behaviour
  - the facts you verified, with source URLs
  - your ledger row
  - anything you were unsure about
