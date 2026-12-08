---
title: 'Load Balancers and API Gateways: Who Stands at the Door'
description: 'One Diwali sale at an imaginary food app explains load balancers and API gateways as a doorman and a receptionist, with three live widgets.'
date: '2026-12-08'
tags: load-balancing, api-gateway, rate-limiting, system-design, networking
coverImage: /me.webp
featured: true
---

Tiffin is a food-delivery app that does not exist. I made it up for this series so we have somewhere concrete to stand: customers called Asha, Ben and Chen, an orders service, a kitchen, and a small team that keeps adding things. A few months ago Tiffin moved off a single box. It now runs three identical app servers, a mobile app and a website.

Tonight is the Diwali sale. Every order over ₹500 gets 20% off with the code `DIWALI20`, and marketing has sent a push notification to every phone that has ever opened the app. It goes out at 7 pm sharp.

## 7:00 pm

At 6:59 the dashboards are calm. At 7:00 traffic jumps to about twenty times its usual level, all at once, because every notification landed in the same second.

By 7:04 three things are going wrong at the same time.

**One server is melting while two sit half idle.** Server 2 happened to pick up a batch of slow, coupon-heavy requests, and its response times are climbing past ten seconds. Servers 1 and 3 are at 40% CPU. Nothing is sending them the extra work, because the thing in front of the servers hands out requests strictly in turn, and it is still dutifully giving server 2 a third of everything.

**A bot is hammering the coupon endpoint.** Someone has written a script that tries `POST /coupons/apply` hundreds of times a second, guessing codes. Every one of those requests reaches the orders service, which checks each one against the database.

**The mobile app and the website disagree about who is signed in.** Each team wrote its own token check, months apart. The website accepts tokens for a few minutes past expiry to be forgiving; the app does not. Tonight that gap is a support queue full of "the app logged me out but the website didn't".

None of these is a bug in the orders service. They are all problems at the door: who gets in, where they are sent, and who checks them. Two kinds of machine stand at that door, and they are easy to mix up: a **doorman** and a **receptionist**.

## The trip one request takes

Before fixing anything, follow one request. Asha taps **Place order**. Her phone sends `POST /v2/orders` to `api.tiffin.app`.

First, her phone needs an address, not a name. It asks **DNS**, the internet's phone book: a system that turns a name like `api.tiffin.app` into an IP address. The answer comes with a **TTL** (time to live), the number of seconds the phone and the resolvers along the way may cache it, so most requests skip this step entirely.

The address DNS hands back belongs not to any of Tiffin's servers but to the **load balancer**: a machine whose one job is to spread incoming connections across a pool of identical servers. It picks one of the three and passes the request on.

The request then meets the **API gateway**: a server that reads every request, applies the house rules (who are you, are you allowed, are you sending too much), and routes it to the right service. Only then does the **orders service** do the actual work and talk to the **database**. The response climbs back the same way.

Press **Send request** and watch the hops light up. Tap any hop to read its job. Then add an auth failure, and separately take a server down.

{{widget:request-journey}}

With an expired token, the request never gets past the gateway: the gateway answers `401` itself and the orders service never sees it. With a server down, nothing visible changes for Asha at all. The load balancer already knew server 1 had failed its health checks and sent her request to server 2.

That is the whole post in miniature. The load balancer decides **which copy** of a server handles you. The gateway decides **whether** you get in and **which service** you need.

## The doorman

A load balancer is a doorman at a building with three identical lifts. He does not ask your name or where you are going. He looks at the lifts and points you at one.

Doormen come in two kinds, named after the layers of the network model they work at.

A **layer 4 (L4) load balancer** works with connections. It sees IP addresses, ports and the TCP or UDP stream, and forwards bytes without reading them. That makes it fast and protocol-agnostic: it can balance a database connection or a game server as easily as a website. But it cannot see that one request is `GET /menu` and another is `POST /coupons/apply`, because it never opens the envelope.

A **layer 7 (L7) load balancer** works with requests. It speaks HTTP, so it can read paths, headers and cookies. It can send `/images` to one pool and `/api` to another, retry a failed request on a different server, or add a header saying which client the request came from. The price is that it has to understand, and usually decrypt, every request.

In AWS terms, the Network Load Balancer is the L4 kind, picking a target per TCP connection with a hash of the connection's addresses and ports, and the Application Load Balancer is the L7 kind, evaluating rules per request. Other clouds draw the same line with different names.

## Who gets the next request

The interesting question is how the doorman chooses. There are four ideas worth knowing.

**Round-robin** sends each new request to the next server in turn: 1, 2, 3, 1, 2, 3. It is simple, fair on paper, and it is what nginx and many cloud load balancers do by default. Its blind spot is the one that bit Tiffin: it counts turns, not work. A server that has slowed down still gets its turn.

**Weighted** round-robin gives bigger machines a bigger share. A server with weight 2 gets two turns for every one the others get. Weights fix known differences in size; they do nothing for a server that is slow tonight.

**Least connections** sends each new request to the server with the fewest open connections. A slow server holds on to its connections longer, so its count stays high and new work flows elsewhere. It adapts to the moment without anyone measuring latency directly. (Envoy's version, "least request", samples two random hosts and takes the less busy one, which is nearly as good as checking every host and much cheaper.)

**Consistent hashing** sends each request to a server chosen by hashing something about it, such as the customer ID. The same customer lands on the same server every time. That is useful when servers hold something per customer, such as a warm cache or a sticky session. The "consistent" part is what happens when a server leaves: with a naive `hash mod N`, changing N reshuffles almost everyone; with a hash ring, only the keys that lived on the missing server move, and everyone else keeps their warm cache.

Start with round-robin and make server 2 slow. Watch its line. Then switch to least connections. Finally switch to hash by customer and remove a server.

{{widget:lb-algorithms}}

Round-robin keeps feeding the slow server its share, so its queue and the average response time both climb. Least connections notices the long line and routes around it within seconds. Hashing keeps Asha, Ben and Chen pinned to their servers no matter what, which is exactly why it suffers when "their" server slows down; but when a server is removed, only its own two customers move.

In nginx, the whole fix for Tiffin's 7 pm problem is one line in the upstream block:

```nginx
upstream tiffin_app {
    least_conn;
    server 10.0.0.11 max_fails=3 fail_timeout=10s;
    server 10.0.0.12 max_fails=3 fail_timeout=10s;
    server 10.0.0.13 max_fails=3 fail_timeout=10s weight=2;  # the bigger box
}
```

With `least_conn`, nginx still takes the weights into account, and breaks ties in round-robin order. Swap that line for `hash $customer_id consistent;` and you get the ring from the widget.

One honest caveat. Least connections shortens the line, but any request that does land on the slow server is still slow. The slowest few percent of requests, the **tail latency** often reported as **p95** (the time under which 95% of requests finish), will still show it. The real fix for a sick server is to take it out of the pool, which is the next job.

## Taking a sick server out

A doorman who keeps pointing people at a broken lift is worse than no doorman. So every load balancer runs **health checks**: a way of deciding whether each server should receive traffic at all.

There are two styles, and most setups use both.

**Active health checks** probe each server on a schedule, typically an HTTP request to an endpoint such as `/healthz` every few seconds. After a run of failures the server is marked unhealthy and taken out of the pool; after a run of successes it is put back. Cloud load balancers generally work this way.

**Passive health checks** watch real traffic instead. If requests to a server keep failing, it is benched for a while. Open-source nginx does this with the `max_fails` and `fail_timeout` parameters you saw above: by default one failure within ten seconds marks a server unavailable for ten seconds. (Active checks in nginx, the `health_check` directive, are part of the commercial NGINX Plus.) Envoy calls its passive version **outlier detection**, and it **ejects** a host that performs noticeably worse than its peers, for longer each time it happens again.

Two pieces of advice that save real pain. Make the health endpoint answer the question "can this process serve requests?", not "is every dependency perfect?"; if `/healthz` fails whenever the database hiccups, the load balancer will happily mark every server unhealthy at once. And take a server out of the pool before you shut it down, so the requests it is already handling can finish.

## Where the encryption ends

Asha's request arrives encrypted with TLS, the protocol behind the padlock in the browser. Someone has to decrypt it, and that someone needs the certificate and its private key.

**TLS termination** means the load balancer (or gateway) does the decryption. It holds the certificate, finishes the handshake with Asha's phone, and talks to the servers behind it over plain HTTP or a fresh TLS connection. There are good reasons to do it this way: certificates live in one place and are renewed in one place, the servers behind do less work, and an L7 balancer has to see the request in the clear anyway to read its path.

The alternative is **TLS passthrough**: an L4 balancer forwards the encrypted bytes untouched, and each server terminates TLS itself. You lose path-based routing but keep end-to-end encryption, which some compliance rules require. A common middle ground is to terminate at the edge and re-encrypt to the servers, so nothing travels in the clear even inside your own network.

## The receptionist

Back to 7:04 pm. Even with least connections and health checks, two of Tiffin's three problems remain: the bot and the two different auth checks. Neither is the doorman's business. He does not read names.

That is the receptionist's job. An API gateway sits behind the load balancer (or is the L7 load balancer, in some products) and applies the rules every request must pass before it reaches a service.

**Authentication.** The gateway checks the token once, the same way for every client. A missing, forged or expired token gets **401 Unauthorized**, which despite its name means "I do not know who you are". A valid token for someone who may not do this thing gets **403 Forbidden**. The gateway then passes the caller's identity to the service in a header, so the orders service no longer parses tokens at all. Tiffin's app and website stop disagreeing, because neither of them decides anymore.

**Rate limiting.** The gateway counts requests per client and refuses the excess with **429 Too Many Requests**. The bot's thousand guesses a second stop at the door instead of reaching the database.

**Routing and versioning.** The gateway maps public paths to internal services: `/v2/orders` to the new orders service, `/v1/orders` to the old one while older app versions are still out there, `/menu` to the menu service. It can send 5% of traffic to a new version to try it, which is far easier here than inside every client.

**Request shaping.** It adds a request ID that every service logs, strips headers clients should not be able to set, enforces body-size limits, and sometimes reshapes a response for a particular client.

**Observability.** Every request passes through one place, so one place can log its status, latency and caller. On sale night, that is the first dashboard anyone opens.

The cost is real too. A gateway is another hop, another thing to run, and a chokepoint: if it falls over, everything does. And it is tempting to put business logic in it ("just add a discount check here") until it becomes a second, worse application. Keep the gateway about who and how much, and leave what to the services. Also make sure the services cannot be reached without going through it, or every rule it enforces is a suggestion.

## A bucket of tokens

How does the gateway decide that a client has sent too much? The most common answer is a **token bucket**.

Picture a bucket that holds, say, 5 tokens. Tokens drip in at a steady rate, say 1 per second, and stop when the bucket is full. Every request takes one token. If there is no token, the request is turned away with a `429`.

Two numbers, two meanings. The **refill rate** is the sustained rate you allow. The **capacity** is the burst you forgive: a person who opens the app and fires five requests in a second is fine, because the bucket was full. A bot that sends a hundred drains the bucket in the first five and is then held to the drip rate.

Send a few requests at a human pace. Then press **Bot burst**. Then try a bigger bucket and a faster refill.

{{widget:rate-limit-bucket}}

A full bucket absorbs a burst up to its capacity, then everything beyond the drip rate gets a `429`. Raising the capacity lets bigger bursts through; raising the refill rate lets more through for good. The `429` comes with a hint of when to come back, so polite clients can wait instead of hammering.

The implementation is smaller than you might expect, because nothing needs to drip on a timer. You just work out how many tokens would have dripped in since the last request:

```ts
type Bucket = {
  tokens: number;
  last: number;
  capacity: number;
  perSec: number;
};

function allow(b: Bucket, now: number): boolean {
  b.tokens = Math.min(b.capacity, b.tokens + (now - b.last) * b.perSec);
  b.last = now;
  if (b.tokens < 1) return false; // answer 429
  b.tokens -= 1;
  return true;
}
```

A real gateway keeps one bucket per key, such as an API key, a user ID or an IP address, so the bot empties only its own bucket and Asha never notices. With several gateway instances, those buckets live in a shared store such as Redis, or each instance gets its share of the limit.

The `429` status is defined in RFC 6585, and the response may include a `Retry-After` header saying how long to wait. Products differ in the details. AWS API Gateway documents its throttling as a token bucket with a rate and a burst. nginx's `limit_req` uses the closely related leaky bucket, and rejects with `503` unless you set `limit_req_status 429;`, which you should. Check what yours does before you trust the numbers.

## The rest of the doormen

Three more names come up whenever this topic does, so here they are, honestly placed. A **reverse proxy** is any server that accepts requests on behalf of the servers behind it; load balancers and gateways are both reverse proxies with a particular job, which is why nginx, HAProxy and Envoy can each play either role depending on configuration. An **ingress** is Kubernetes' front door: an Ingress resource describes routing rules and an ingress controller (itself a reverse proxy) carries them out. The Ingress API is now feature-frozen, the Kubernetes **Gateway API** is its successor, and the popular community ingress-nginx controller was retired in March 2026, so new clusters should start with Gateway API. A **service mesh** puts a small proxy next to every service to handle traffic between services (mutual TLS, retries, load balancing, metrics), while the gateway handles traffic coming in from outside. A team of Tiffin's size rarely needs a mesh, and should be suspicious of anyone who says otherwise.

## Doorman or receptionist?

Here is the difference side by side.

| Question                     | Load balancer (the doorman)              | API gateway (the receptionist)               |
| ---------------------------- | ---------------------------------------- | -------------------------------------------- |
| Main job                     | Spread traffic across copies of a server | Enforce rules and route to the right service |
| Reads                        | Connections (L4) or requests (L7)        | Requests, always                             |
| Decides                      | Which server                             | Whether you get in, and which service        |
| Knows about users            | No                                       | Yes: tokens, API keys, quotas                |
| Typical failures it handles  | A dead or slow server                    | Bad tokens, abusive clients, old versions    |
| Status codes it sends itself | 502 or 503 when no server can answer     | 401, 403, 429, and 404 for unknown routes    |
| Without it                   | One server melts while others idle       | Every service re-implements auth and limits  |

The lines blur in practice: an L7 load balancer can route by path, every gateway load balances among a service's copies, and many products do both. The jobs are still different, even when one process does them.

If you remember one line, make it this one:

> The load balancer asks which server is free. The gateway asks who you are and whether you may.

## Back to 7 pm

It is Diwali again, a year later. At 6:59 the dashboards are calm, and at 7:00 the notification lands in every pocket at once.

The load balancer, now on least connections, notices server 2 slowing down within seconds and sends new orders to servers 1 and 3. Health checks pull server 2 out entirely when it stops answering, and put it back when it recovers. Nobody pages anybody.

At the gateway, a script starts hammering `/coupons/apply`. Its bucket empties in under a second, and from then on it gets a polite `429` and a `Retry-After`. The orders service never hears about it.

Asha opens the app, adds two paneer rolls and a mango lassi, and types `DIWALI20`. Her token is checked once, at the gateway, the same way it is checked for the website. The order goes through in well under a second, and she has no idea how many people were standing at the door with her.

## References

- [nginx: ngx_http_upstream_module (round-robin, least_conn, hash consistent, max_fails)](https://nginx.org/en/docs/http/ngx_http_upstream_module.html)
- [nginx: ngx_http_limit_req_module](https://nginx.org/en/docs/http/ngx_http_limit_req_module.html)
- [Envoy: Supported load balancers](https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/load_balancers)
- [Envoy: Outlier detection](https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/outlier)
- [AWS: How Elastic Load Balancing works](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html)
- [AWS: Throttle requests to your REST APIs in API Gateway](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html)
- [RFC 6585: Additional HTTP Status Codes (429 Too Many Requests)](https://www.rfc-editor.org/rfc/rfc6585#section-4)
- [Kubernetes: Ingress NGINX retirement](https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/)
- [Kubernetes Gateway API](https://gateway-api.sigs.k8s.io/)
