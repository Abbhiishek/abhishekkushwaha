# Widget patterns that worked

Each widget teaches one idea. Start from the pattern that fits the concept, then make it specific to the story.

| Pattern | Teaches | Example in the repo |
| --- | --- | --- |
| **Before / after switch.** The same scenario in two modes, so the reader breaks one part and compares. | Why an architecture exists | `TangledCheckout` (direct calls vs a broker) |
| **Router or sorter.** Inputs flow through a rule you can change, and you see where each one lands. | Routing, matching, classification | `RabbitRouter` (exchange types), `AgentRouter` (template vs workflow vs agent) |
| **Log with bookmarks.** Append-only rows with per-reader positions you can move. | Logs, offsets, replay, ordering | `KafkaLog` |
| **Desired vs actual.** The reader breaks the world and the system repairs it toward a target. | Reconciliation, self-healing, scaling | `K8sSelfHealing` |
| **Step-through transcript.** Play, Step and Reset over a scripted run, with meters and a gate. | Loops, pipelines, approval steps | `AgentLoop` |
| **Budget bar.** Segments fill toward a limit, and strategies shrink them. | Capacity, context windows, quotas | `ContextBudget` |
| **Capacity placement.** Items with sizes get placed into bins with limits; the reader sees why something stays pending. | Scheduling, bin packing | `K8sScheduler` |
| **Algorithm switcher with a fault.** The same traffic under different strategies, with one slow or broken part. | Trade-offs between algorithms | `LbAlgorithms` |
| **Rate or bucket.** Tokens drip in and requests spend them, with a burst button. | Rate limiting, backpressure | `RateLimitBucket` |
| **Graph that moves.** Nodes and labels move as you run commands. | Pointers, references, history | `GitGraph`, `GitMergeRebase` |
| **Stack with cache.** Layers build in order; change an input and see what rebuilds. | Caching, invalidation, ordering | `DockerLayers` |
| **Toggles that shrink a view.** Each switch hides part of the world. | Isolation, permissions, scopes | `DockerIsolation`, `LethalTrifecta` |
| **Decision quiz.** A few yes/no/not-sure questions, a balance bar and a verdict with reasons. | "Which one should I pick?" | `BrokerPicker` |

## Shaping a widget
- One idea. If the caption needs "and", split the widget or cut a feature.
- The reader acts first. Show the result of their action within a second.
- Put the lesson in the UI as one short live line ("Acked messages are deleted. Nobody can read them again.").
- The reduced-motion still frame is the most telling moment: the stall, the leak, the Pending pod.
- Use real formats where they teach: actual error strings, real config keys, real command names.
