---
title: 'Kubernetes 101: The Night-Shift Manager'
description: 'A server dies at 3:07 am and nobody wakes up. Desired state, pods, Services, probes, rollouts and the scheduler, with three live widgets.'
date: '2026-12-08'
tags: kubernetes, containers, devops, distributed-systems, system-design
coverImage: /me.webp
featured: true
---

Tiffin is a small food-delivery app that does not exist. I made it up so we have somewhere concrete to stand, and this is the third chapter of its growth. If you read the Docker post, you saw Tiffin pack each service into a container so it runs the same everywhere. That fixed "works on my machine". It also made shipping so easy that the containers multiplied.

Today Tiffin runs about a dozen of them: three copies of checkout, plus kitchen, email, analytics, search and a few helpers. They live on three rented servers called node-1, node-2 and node-3. A deploy script SSHes into each server and runs `docker run` with the right flags. A wiki page lists which container lives where. It is mostly up to date.

## 3:07 am

Chen has just finished a night shift and wants dumplings. He opens Tiffin and taps **Place order**. The spinner spins, then fails.

At 3:04 am node-2 stopped answering. Maybe a disk filled up, maybe the host had a bad night; it does not matter yet. One of the three checkout containers was on node-2, and so was the only email container. The load balancer in front of checkout still lists node-2's address, so roughly one request in three goes nowhere.

At 3:07 am your phone buzzes. You are on call.

You open a laptop in the dark. You SSH into node-1 and node-3 to see what is still alive. You check the wiki to work out what was on node-2. You start a new checkout container on node-3, then remember it needs the production environment variables, and start it again. You edit the load balancer config to swap node-2's address for the new one and reload it. You start email on node-1. At 3:51 am the alerts go quiet and you lie awake wondering what else was on node-2.

Nothing you did was clever. You compared what *should* be running with what *was* running, and fixed the difference, one step at a time. A computer could have done that, and it would not have needed the wiki.

## Write down what should be true

That is the whole idea behind Kubernetes, and it is worth slowing down for.

Your deploy script is **imperative**: it is a list of steps. "Start this container on that server with these flags." Once the steps have run, the script forgets about them. If node-2 dies an hour later, the script has no idea anything is wrong.

Kubernetes is **declarative**: you describe the end result and let the system work out the steps. You do not say "start a checkout container on node-3". You say "there should be three copies of checkout running, and here is how to run one." That description is the **desired state**. What is really happening on the servers right now is the **actual state**.

Kubernetes is built out of **controllers**: small programs that each watch one kind of thing and run the same loop forever.

```txt
loop:
  desired = what the spec says       # "3 checkout pods"
  actual  = what is really running   # "2 checkout pods"
  if actual != desired:
    take one step to close the gap   # "create 1 pod"
```

This is the **reconciliation loop**: observe, compare, act, repeat. A thermostat works the same way. You do not tell it "run the heater for twelve minutes"; you set 21 degrees and it keeps nudging the room toward that number, however many times someone opens a window.

The name fits. *Kubernetes* comes from the Greek for helmsman: the person who keeps correcting the course while the sea pushes the boat around. For Tiffin, think of it as a night-shift manager who never sleeps, holds the list of what should be running, and walks the floor every few seconds checking it.

## The cluster in one breath

A **cluster** is a set of machines that Kubernetes treats as one pool. It has two halves.

The **control plane** is the brain. The **API server** is the front desk: every change, from you or from a controller, goes through it. **etcd** is the key-value store where the desired and observed state is kept. The **scheduler** decides which machine each new piece of work should run on. The **controller manager** runs the built-in controllers, including the ones that keep your copy counts right.

The **nodes** are the machines that do the work. Each runs a **kubelet**, an agent that takes instructions from the API server, starts containers through a container runtime, and reports back what is actually running. Tiffin's node-1, node-2 and node-3 become nodes.

That is enough architecture for today. You will mostly talk to the API server with `kubectl` and YAML files, and let the rest do its job.

## Pods, ReplicaSets and Deployments

Kubernetes does not run containers directly. It runs **pods**: the smallest unit it schedules, usually one container, sometimes a couple of tightly linked ones that share a network address and storage. A pod lands on one node and stays there until it ends. Pods are disposable. When one dies, it is not repaired; it is replaced by a new pod with a new name and a new IP address.

A **ReplicaSet** is the controller that keeps a fixed number of identical pods running. Tell it three, and if one disappears it makes another. If somehow there are four, it deletes one.

A **Deployment** sits on top and manages ReplicaSets for you, which matters when you ship a new version (more on that below). In practice you write Deployments and rarely touch ReplicaSets yourself. Here is Tiffin's checkout:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout
spec:
  replicas: 3
  selector:
    matchLabels:
      app: checkout
  template:
    metadata:
      labels:
        app: checkout
    spec:
      containers:
        - name: checkout
          image: tiffin/checkout:1.4.0
          ports:
            - containerPort: 8080
```

The `template` is the recipe for one pod. `replicas: 3` is the desired state. Apply it with `kubectl apply -f checkout.yaml`, and three pods appear, spread across the nodes.

Now replay 3:07 am. Tap a pod to delete it, or take a whole node down. Then nudge the replica count up and down.

{{widget:k8s-self-healing}}

A deleted pod is replaced almost at once: the ReplicaSet counts two, wants three, and creates one, and the scheduler puts it on a healthy node. A lost node is slower on purpose, because a node that stops answering might only be having a network blip. By default Kubernetes waits five minutes before evicting its pods and replacing them elsewhere. Notice too that when node-2 comes back, nothing moves back to it. The goal is three running pods, not three running pods in their old seats.

## A name that doesn't move

There is a catch hiding in that widget. Every replacement pod has a new IP address. In the old world you edited the load balancer config by hand at 3:30 am. Who updates it now?

Kubernetes answers with labels and Services.

A **label** is a key-value tag you stick on an object, like `app: checkout`. A **selector** is a query over labels, like "everything where `app` is `checkout`". That is how the Deployment above knows which pods are its own, and it is how traffic finds them.

A **Service** gives a group of pods one stable name and virtual IP address that never changes, and forwards traffic to whichever pods match its selector right now:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: checkout
spec:
  selector:
    app: checkout
  ports:
    - port: 80
      targetPort: 8080
```

Other services inside the cluster now just call `http://checkout`. Cluster DNS resolves that name to the Service, and the Service picks a healthy pod behind it. Kubernetes keeps the list of pod addresses behind each Service in objects called **EndpointSlices**, and updates them as pods come and go. Nobody edits a config file. The pods are cattle; the Service is the name on the barn door.

## Running is not the same as ready

The Service sends traffic only to pods that are *ready*. That word deserves a definition, because a container can be running and still useless. Checkout might take ten seconds to warm a cache and open its database pool. Send it orders during those ten seconds and they fail.

Kubernetes lets you describe health with **probes**: checks the kubelet runs against each container, such as an HTTP request to a path, a TCP connection, or a command.

- A **readiness probe** answers "should this pod get traffic right now?" If it fails, the container is *not* restarted. The pod is simply taken out of the Service's EndpointSlices until it passes again. Readiness probes run for the container's whole life, so a pod that becomes overloaded later can step out of rotation and come back.
- A **liveness probe** answers "is this container stuck beyond saving?" If it fails enough times in a row, the kubelet restarts the container. Use it for unrecoverable states, like a deadlock. Be careful: if liveness checks a shared dependency such as the database, one slow database can make every pod restart at once, and the cure becomes the outage.
- A **startup probe** answers "has it finished starting yet?" Until it succeeds, Kubernetes holds off on the liveness and readiness probes, so a slow starter is not killed for being slow.

```yaml
readinessProbe:
  httpGet:
    path: /ready
    port: 8080
  periodSeconds: 5
livenessProbe:
  httpGet:
    path: /healthz
    port: 8080
  periodSeconds: 10
  failureThreshold: 3
```

Readiness is the quiet hero of the next section.

## Shipping v2 at lunchtime

Tiffin's checkout v2 is ready. In the old world a deploy meant a maintenance page, or stopping and starting containers one server at a time while hoping.

With a Deployment, you change the image in the pod template to `tiffin/checkout:2.0.0` and apply it. The Deployment creates a *new* ReplicaSet for v2 and performs a **rolling update**: it scales the new ReplicaSet up and the old one down a few pods at a time. Two settings shape the pace:

- **maxSurge** is how many pods may exist *above* the desired count during the rollout.
- **maxUnavailable** is how many pods may be *missing* from the desired count.

Both default to 25% of the replicas. For a percentage, Kubernetes rounds surge up and unavailability down, so with four replicas you get one extra and one missing. They cannot both be zero, or the rollout could never take a step.

The important rule is that an old pod is only removed once enough new ones are *ready*. That is where readiness pays off. Deploy v2 with different settings. Then flip "v2 is broken", deploy again, and watch what happens to the traffic.

{{widget:k8s-rolling-update}}

With a healthy v2, traffic shifts across a pod at a time and nobody sees an error. With a broken v2, the new pods start but never pass readiness, so the Deployment stops removing v1 pods once it hits the `maxUnavailable` floor. The rollout stalls with v1 still serving. A bad release costs you a little capacity, not an outage.

Kubernetes will not roll back on its own, though. If a rollout makes no progress for `progressDeadlineSeconds` (600 by default), the Deployment reports a `ProgressDeadlineExceeded` condition and keeps waiting. Deciding what to do is your job, or your deploy tool's. Because the old ReplicaSet is still there (a Deployment keeps ten old ones by default), rolling back is one command:

```bash
kubectl rollout status deployment/checkout   # exits non-zero when stalled
kubectl rollout undo deployment/checkout     # back to the previous template
```

## Who sits where

One question is left over from 3:07 am: when the ReplicaSet makes a new pod, how does the scheduler choose a node? The honest answer is that it doesn't look at how busy the nodes are. It looks at what each pod *asked for*.

Every container can declare two numbers per resource:

- **Requests** are what the container reserves. The scheduler only places a pod on a node with enough unreserved room for its requests, and the node keeps that room set aside for it.
- **Limits** are the ceiling. A container that hits its CPU limit is throttled, slowed rather than killed. A container that goes over its memory limit can be killed by the kernel's out-of-memory killer, and you will see `OOMKilled`.

CPU is measured in cores, where `500m` (500 millicores) is half a core. Memory is in bytes, usually written as `512Mi` (mebibytes) or `4Gi`.

```yaml
resources:
  requests:
    cpu: 500m
    memory: 512Mi
  limits:
    memory: 512Mi
```

Scheduling a pod takes two passes. First the scheduler filters out every node that cannot fit the pod's requests. Then it scores the survivors; by default it prefers the node with the most room left afterwards, which spreads the load. If no node survives the filter, the pod stays **Pending** with a reason like `0/3 nodes are available: 3 Insufficient cpu`, and the scheduler tries again when something changes.

Press "Schedule next" and read the scheduler's reasoning for each pod. Then look at the last pod in the queue, and at how much CPU the cluster is really using.

{{widget:k8s-scheduler}}

`ml-train` asks for 2 CPU, and it stays Pending even though the cluster has nearly four CPU unreserved and is actually using little more than one. The free room is split across three nodes, and no single node has 2 CPU unreserved. Delete a pod and the scheduler retries, which is exactly how it behaves for real. The lesson to keep is that requests, not usage, decide placement. Set them too high and you pay for idle servers; set them too low and pods get packed onto nodes that cannot really carry them. Measure first, then set requests close to what the service really uses at a busy hour.

## The front door

Services handle traffic inside the cluster. Customers on their phones still need a way in, with a domain name, TLS and rules like "`/api/orders` goes to checkout".

For years that was **Ingress**, a Kubernetes object for HTTP routing, implemented by a controller you install. Ingress still works and is not going away, but the Kubernetes project has frozen it: no new features, and the docs now recommend the **Gateway API** instead, a newer, more expressive set of objects (Gateway, HTTPRoute and friends) that splits the cluster operator's concerns from each app team's routes. The popular ingress-nginx controller was retired in March 2026, which pushed many teams to switch. What actually happens at that front door, from load balancing to rate limits, is the next chapter of Tiffin's story, when the Diwali sale arrives.

## When not to use Kubernetes

Kubernetes is a lot of machinery, and it is fair to ask whether you need it.

It solves a specific problem: many containers, across several machines, that need to be kept running, replaced, updated and connected without someone doing it by hand. If that is not your problem yet, it is a heavy way to solve a lighter one.

- **One app, one server.** A single container with Docker Compose and a restart policy is simpler and easier to debug.
- **A small team with a few services.** A managed platform that runs containers for you, such as Google Cloud Run or Amazon ECS on Fargate, gives you rolling deploys and replacement without a cluster to babysit.
- **Nobody to own it.** Even a managed service like GKE, EKS or AKS takes the control plane off your hands, but you still own upgrades, networking, permissions, resource settings and the YAML. That is a real, ongoing cost.
- **Mostly a database.** Running stateful systems on Kubernetes is possible, but a managed database is usually the calmer choice.

A useful test: if you can list every container and the server it runs on from memory, and 3 am pages are rare, you probably do not need a night-shift manager yet. Tiffin, with a dozen containers, three servers and a wiki page that is "mostly" right, has just crossed that line. Even then, the sensible move is a managed cluster, not building one from scratch.

## Back to 3:07 am

If you remember one line, make it this one:

> Don't tell Kubernetes what to do. Tell it what should be true, and let it keep it true.

Three weeks later, node-2 has another bad night. At 3:04 am it stops answering. The node controller notices, waits its five minutes in case it is a blip, then evicts the pods. The ReplicaSet counts two checkout pods, wants three, and creates one. The scheduler finds room on node-3. The kubelet starts it, the readiness probe passes, and the Service adds it to the rotation. Chen gets his dumplings.

Your phone stays dark. In the morning you read the events over coffee, and the only thing left to do is figure out what is wrong with node-2.

## References

- [Kubernetes: Overview](https://kubernetes.io/docs/concepts/overview/)
- [Kubernetes: Cluster architecture and components](https://kubernetes.io/docs/concepts/architecture/)
- [Kubernetes: Controllers](https://kubernetes.io/docs/concepts/architecture/controller/)
- [Kubernetes: Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
- [Kubernetes: Service](https://kubernetes.io/docs/concepts/services-networking/service/)
- [Kubernetes: Liveness, readiness and startup probes](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/)
- [Kubernetes: Resource management for pods and containers](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/)
- [Kubernetes: Taints and tolerations (taint-based evictions)](https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/)
- [Kubernetes: Scheduler configuration](https://kubernetes.io/docs/reference/scheduling/config/)
- [Kubernetes: Ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/)
- [Gateway API](https://gateway-api.sigs.k8s.io/)
- [Ingress NGINX retirement: what you need to know](https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/)
