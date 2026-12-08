---
title: 'Kafka vs RabbitMQ: The Post Office and the Diary'
description: 'One Friday dinner rush at an imaginary food app explains RabbitMQ and Kafka as a post office and a diary, with four live widgets to play with.'
date: '2026-12-08'
tags: kafka, rabbitmq, messaging, distributed-systems, system-design
coverImage: /me.webp
featured: true
---

Meet Tiffin. It is a small food-delivery app, and it does not exist: I made it up so we have somewhere concrete to stand. It has a checkout button, a kitchen dashboard, a confirmation email, and an analytics page someone checks on Monday mornings.

Tonight is Friday, and Tiffin is about to show us why message brokers exist, and why the two most famous ones disagree about what a message is.

## Friday, 8 pm

Asha opens Tiffin and orders two paneer rolls. She taps **Place order**.

Behind that button, the checkout service does four things in a row. It saves the order. It calls the Email service to send a confirmation. It calls the Kitchen service so the restaurant starts cooking. It calls the Analytics service to record the sale. Only when all three calls come back does Asha see "Order confirmed".

On a quiet Tuesday each call takes a few dozen milliseconds and nobody notices.

At 8:02 pm the email provider's API starts to slow down. Every confirmation now takes four seconds instead of forty milliseconds. Checkout is waiting on Email, so Asha waits on checkout. She stares at a spinner. Ben, ordering a biryani across town, stares at the same spinner. Some of them give up and close the app.

At 8:15 pm the analytics database runs out of connections and the Analytics service starts returning errors. Checkout treats any failed call as a failed order. Chen's order for dumplings fails with "Something went wrong".

Read that again: **the analytics page broke checkout.** A dashboard that nobody looks at until Monday just stopped people from buying dinner.

Services are always slow or down somewhere. The real problem is that checkout is holding every other service's hand, so their bad night becomes its bad night.

Make Email slow and watch the customer's wait. Then take Analytics down. Then flip to "Through a broker" and do it all again.

{{widget:tangled-checkout}}

With direct calls, every slow service adds to the customer's wait and every dead one fails the order. With a broker in the middle, checkout hands off one message and returns at once; the slow services build up a backlog and catch up when they recover.

## Put something in the middle

The fix is to stop calling services directly and start announcing facts instead. Checkout no longer says "Email, send this. Kitchen, cook this. Analytics, count this." It says one thing, once: **an order was placed**. Then it goes back to serving customers.

That announcement is an **event**: a small record of something that already happened, like `order.placed`, `order.delivered`, `payment.failed` or `user.signup`. The service that sends it is the **producer**. The services that react to it are **consumers**. The piece of infrastructure in between, which accepts events and gets them to the right consumers, is the **message broker**.

There are two famous ways to build that middle piece. They solve the same Friday-night problem, and they disagree about almost everything else. The easiest way I know to keep them apart is a post office and a diary.

## Enter the post office

RabbitMQ is a post office.

A letter arrives at the counter. A clerk reads the address, follows the sorting rules, and drops the letter into one or more mailboxes. Someone comes by, takes the letter out of their mailbox, and signs for it. Once it is signed for, the post office's job is done and the letter is gone from the building.

Here is the same picture in RabbitMQ's words:

- A **producer** publishes a message to an **exchange**. The exchange is the sorting desk; it never stores messages, it only decides where they go.
- Each message carries a **routing key**, a short label such as `order.placed`.
- A **queue** is a mailbox. It holds messages until a consumer takes them.
- A **binding** is a sorting rule that connects an exchange to a queue: "letters labelled like this go in that mailbox".
- A **consumer** reads from a queue and sends an **acknowledgement** (an *ack*) when it has finished with a message. Only then does RabbitMQ delete it.

The interesting part is the sorting desk. RabbitMQ has a few kinds of exchange, and the kind decides how the routing key is read.

## Three ways to sort a letter

A **direct exchange** delivers a message to every queue whose binding key exactly matches the routing key. Bind the Kitchen queue with `order.placed` and it gets `order.placed`, nothing else.

A **topic exchange** treats routing keys as dot-separated words and lets bindings use two wildcards. `*` matches exactly one word. `#` matches zero or more words, so a binding of `#` on its own matches everything. Tiffin's topic setup might look like this:

```txt
exchange: tiffin.events (type: topic)
  queue email    <- order.*        # order.placed, order.delivered
  queue kitchen  <- order.placed   # only new orders
  queue audit    <- #              # every event, whatever it is
```

A **fanout exchange** ignores the routing key entirely and copies every message to every bound queue. It is the post office photocopying each letter for every mailbox on the street.

(A fourth kind, the headers exchange, routes on message headers instead of the routing key.)

## When the address says "nowhere"

Here is a detail that catches people. If a message matches no binding at all, the exchange drops it. No error, no queue, no trace. A post office that receives a letter for a street that does not exist quietly bins it.

You can change that. Publish with the **mandatory** flag and RabbitMQ returns unroutable messages to the producer, so it can log them or react. Or give the exchange an **alternate exchange**, a fallback where anything unroutable is sent instead of being thrown away. Neither happens by default, so decide on purpose.

Publish each of Tiffin's four events. Switch the exchange between direct, topic and fanout, and watch which mailboxes fill. Then pause a consumer and keep publishing.

{{widget:rabbit-router}}

The same event lands in different mailboxes depending on the sorting rule. `user.signup` on the direct exchange matches nothing and disappears, while on the topic exchange the audit queue's `#` catches it. And a paused consumer does not lose anything: its queue simply grows until it starts reading again, and each acked message leaves for good.

## Signing for the letter

Picking up mail has a few more rules worth knowing, because they are where RabbitMQ earns its keep.

**Work queues.** Several consumers can read from the same queue, and RabbitMQ hands each message to only one of them. If the Kitchen service is falling behind on Friday night, you start three more copies of it and they split the work. One order, one cook.

**Prefetch.** Without a limit, RabbitMQ will push messages to a consumer as fast as it can, and a slow consumer can end up hoarding a pile it cannot get through. Setting a **prefetch** count (via `basic.qos`) caps how many unacknowledged messages a consumer may hold at once. With a prefetch of 1, a cook takes one ticket at a time and the next ticket goes to whoever is free.

**Acks and redelivery.** If a consumer crashes before acking, RabbitMQ puts the message back and delivers it to someone else. That is a gift and a responsibility: your consumers will occasionally see the same message twice, so make them safe to repeat. Sending the same confirmation email twice is annoying; charging a card twice is much worse.

**Dead letters.** Some messages will never succeed. The address on the email is invalid, or the payload is malformed. A consumer can reject a message without requeueing it, and if its queue has a **dead-letter exchange** configured, the rejected message is routed there instead of vanishing. Messages that expire or overflow a length limit can go there too. On modern quorum queues (more on those below), a message that has been redelivered too many times is also dead-lettered when one is configured, which stops one poisoned message from looping forever.

That is the post office model in a sentence: **each message is a job, it goes to the right place, someone does it once, and then it is gone.**

## Six months later

Tiffin survives Friday night. Months pass. The post office hums along.

Then the data team turns up with a reasonable request. They are training a recommendation model, the kind that notices Asha orders paneer rolls every Friday and suggests a mango lassi. They want to feed it every `order.placed` event from last week, in order, to see how it would have performed.

You go to the post office and ask for last week's letters. There are none. Every one was delivered, signed for and thrown away, exactly as promised. The post office was never a record of what happened; it was a system for getting things done.

What the data team wants is not a mailbox. They want a diary.

## Enter the diary

Kafka is a diary.

Every event is written down on the next line, in order, with a line number. Reading the diary does not tear out the page. Anyone can read it, as many times as they like, from wherever they like, and every reader keeps their own bookmark. Pages are only removed when they get old enough, not when someone has read them.

In Kafka's words:

- A **topic** is a named diary, such as `orders`.
- A topic is split into **partitions**. Each partition is an **append-only log**: new records are only ever added at the end, and existing ones are never changed.
- Each record in a partition gets an **offset**, its line number in that partition.
- **Producers** append records to a topic. **Consumers** read them and remember the offset they have reached.

Notice what changed. In the post office, the broker tracks which messages are still waiting and deletes the rest. In the diary, the broker just keeps the log. Keeping track of how far you have read is the reader's job.

## Who writes on which page

Why split the diary? One log on one machine can only be written and read so fast. Partitions spread a topic across machines and let several consumers read it in parallel.

But splitting the diary raises a question: if Asha places three orders, could they end up in three different partitions and be read out of order?

That is what the **key** is for. When a producer sends a record with a key, Kafka's default partitioner hashes the key and uses the result to pick the partition. The same key always lands in the same partition, as long as the number of partitions stays the same. Key every order by customer and all of Asha's orders sit in one partition, in the order she placed them.

This is the most important fact about ordering in Kafka: **ordering is guaranteed within a partition, not across the whole topic.** Asha's orders are in sequence relative to each other, but Asha's and Ben's, in different partitions, have no guaranteed order between them. Usually that is what you want: the kitchen cares that Asha's "cancel" follows Asha's "place", not whether Ben ordered first.

## Bookmarks

Readers in Kafka come in teams called **consumer groups**. A consumer group is a set of consumers sharing one job and one set of bookmarks, identified by a name:

```properties
group.id=billing
auto.offset.reset=earliest
```

(`auto.offset.reset=earliest` tells a brand-new group with no bookmark yet to start from the oldest record still in the log, rather than only new ones.)

Within a group, Kafka assigns each partition to exactly one consumer. With three partitions and one billing consumer, it reads all three. Add a second and they split the partitions between them. Add a third and each gets one. Add a fourth and it sits idle, because there is no partition left to give it. **The number of partitions is the ceiling on parallelism within a group.**

Each time consumers join or leave a group, Kafka reshuffles which consumer owns which partition. That is a **rebalance**, and while it happens the affected consumers pause briefly before carrying on from the group's committed offsets.

The groups are independent of one another. Billing and Analytics both read the `orders` topic, each with its own bookmarks. If Analytics is slow, Billing does not wait for it, and nothing is deleted on Analytics' behalf. A slow reader simply falls further behind; the distance between the end of the log and its bookmark is called **consumer lag**.

Place a few orders as Asha, Ben and Chen, and watch which partition each one lands in. Then add billing consumers one at a time until one is left with nothing to do. Finally, hit "Replay from the start" for Analytics.

{{widget:kafka-log}}

Each customer's key always hashes to the same partition, so their orders stay in sequence. The fourth billing consumer idles because three partitions can only be shared three ways, and every change to the group triggers a short rebalance. Replay moves only the Analytics bookmark back to the beginning; Billing's bookmarks do not move.

## Turning back the pages

So how long does the diary keep its pages? That is **retention**, and it is set by time or size, never by "has anyone read this". A topic might keep seven days of records (Kafka's out-of-the-box default) or the most recent 500 GB, after which the oldest log segments are deleted. Kafka also offers log compaction, which keeps the latest record for each key instead of everything, but plain time-based retention is enough for our story.

This is what saves the data team. As long as last week's orders are within the retention window, they create a new consumer group for the recommendation model, start it from the earliest offset, and let it read the whole week. An existing group can be rewound as well, while its consumers are stopped:

```bash
kafka-consumer-groups.sh --bootstrap-server localhost:9092 \
  --group analytics --topic orders \
  --reset-offsets --to-earliest --execute
```

Nobody planned for this request six months ago. The diary was keeping history all along.

One more change worth knowing if you read older tutorials: Kafka used to need a separate ZooKeeper cluster to manage its metadata. Since Kafka 4.0, released in March 2025, Kafka runs only in **KRaft** mode, where the brokers manage that metadata themselves using a built-in consensus protocol, and ZooKeeper mode has been removed. Older guides that start with "first, install ZooKeeper" are out of date.

## So which one?

Here is the honest comparison. It is not a scoreboard; it is two different promises.

| Aspect | RabbitMQ (the post office) | Kafka (the diary) |
| --- | --- | --- |
| Core model | Exchanges route messages into queues | Topics are partitioned, append-only logs |
| What reading does | Consumer acks; the message is deleted | Consumer moves its offset; the record stays |
| Ordering | FIFO per queue, loosened by multiple consumers and redelivery | Strict within a partition, none across partitions |
| Routing | Rich: direct, topic wildcards, fanout, headers | Simple: producer picks a topic; key picks a partition |
| Replay | Not for classic or quorum queues; streams add it | Built in: reset offsets within retention |
| Retries and dead letters | Built in: requeue, delivery limits, dead-letter exchanges | Usually built by the application, e.g. retry and dead-letter topics |
| Typical load profile | Per-message dispatch of jobs, with fine-grained routing and delivery control | Sustained high-volume event streams, batched and kept for days |
| Operational feel | Think in queues, bindings and consumer health | Think in partitions, retention, disk and consumer lag |

A word on throughput, where most comparisons go wrong: Kafka is built around batching records into a sequential log, which suits a continuous firehose with many readers. RabbitMQ is built around routing and tracking individual messages, which suits work that needs per-message decisions. Both handle serious load; the better question is which model your load looks like.

## The lines are blurring

The post office and the diary do not stay neatly in their lanes.

**RabbitMQ has a diary drawer.** Since version 3.9, RabbitMQ has **streams**: a replicated, append-only log where consuming does not remove messages, and consumers can attach at an offset or a timestamp and read again. If you already run RabbitMQ and need modest replay, streams may be enough.

**RabbitMQ's durable mailboxes changed.** For a replicated, highly available queue, RabbitMQ's documentation now points to **quorum queues** as the default choice. The older mirrored classic queues were removed in RabbitMQ 4.0, so quorum queues and streams are the two replicated options. Plain classic queues still exist and are still the default type unless you ask for another.

**Kafka is learning to hand out tickets.** Classic consumer groups cap parallelism at the partition count, which is awkward for job-style work. **Share groups** (KIP-932, "Queues for Kafka") let several consumers cooperatively read the same partitions and acknowledge records one by one. They arrived as early access in Kafka 4.0, and the Kafka 4.2 release in February 2026 declared them production-ready. The trade-off is that records within a partition can be processed out of order, so they suit work queues rather than ordered streams.

None of this erases the core difference. RabbitMQ is still a router of messages that are meant to be finished, and Kafka is still a log of events that are meant to be kept. That is why plenty of teams run both: RabbitMQ for jobs such as sending email, resizing images or charging cards, and Kafka for the event history that analytics, search and machine learning read at their own pace.

Answer these six questions about a system you are actually building. Say "not sure" when you are not sure; it counts for nothing either way.

{{widget:broker-picker}}

Most real systems tip one way without being unanimous, and a close balance is a useful answer too: it usually means you have two kinds of work and could use one tool for each.

## Back to Friday night

If you remember one line, make it this one:

> Use the post office when each message is a job to be done once. Use the diary when each event is a fact worth keeping.

At Tiffin, that might mean both. The confirmation emails and kitchen tickets go through the post office: routed carefully, handled once, retried when the email provider wobbles, and dead-lettered when an address is hopeless. Every order, delivery and failed payment is also written in the diary, where Billing, Analytics and next year's recommendation model can each read it at their own pace.

It is 8:02 pm on another Friday. The email provider slows down again. Asha taps **Place order** and sees "Order confirmed" straight away. Her email arrives a minute late, and she never notices. Somewhere, a queue grew a little and then shrank. Somewhere else, a new line went into the diary.

## References

- [RabbitMQ: AMQP 0-9-1 model explained](https://www.rabbitmq.com/tutorials/amqp-concepts)
- [RabbitMQ: Quorum queues](https://www.rabbitmq.com/docs/quorum-queues)
- [RabbitMQ: Streams and super streams](https://www.rabbitmq.com/docs/streams)
- [RabbitMQ: Dead letter exchanges](https://www.rabbitmq.com/docs/dlx)
- [RabbitMQ: Alternate exchanges](https://www.rabbitmq.com/docs/ae)
- [Apache Kafka 4.0.0 release announcement](https://kafka.apache.org/blog/2025/03/18/apache-kafka-4.0.0-release-announcement/)
- [Apache Kafka 4.2.0 release announcement](https://kafka.apache.org/blog/2026/02/17/apache-kafka-4.2.0-release-announcement/)
- [KIP-932: Queues for Kafka](https://cwiki.apache.org/confluence/spaces/KAFKA/pages/255070434/KIP-932+Queues+for+Kafka)
