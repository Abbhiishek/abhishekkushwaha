---
title: 'Docker 101: Pack the Whole Lunch'
description: 'An imaginary food app hires its third engineer and ships to its first server, and three live widgets show what an image and a container really are.'
date: '2026-12-08'
tags: docker, containers, devops, linux, backend
coverImage: /me.webp
featured: true
---

Tiffin is a small food-delivery app, and it does not exist. I made it up so we have somewhere concrete to stand. Its customers are Asha, Ben and Chen; its code is a Node.js server, a Postgres database, and a little service that turns each order into a PDF receipt. In an earlier chapter its first two engineers learned to stop overwriting each other's work. This chapter is about what happens when the code has to run somewhere other than their laptops.

## Day one, spent installing things

Tiffin hires its third engineer, Dev. Dev is good. Dev is also, for the whole of day one, a person installing software.

The README says "Node 24". Dev's laptop has Node 20 from an old project, so out comes a version manager. The README says "Postgres", without a version, so Dev installs the newest one, and the migrations fail on a setting the team's older Postgres never complained about. The PDF library builds a native module during `npm install`, which needs a C++ compiler and a couple of system libraries that nobody remembers installing on their own machines. By five o'clock Dev has a working setup and a page of notes titled "things the README forgot".

Nothing here is anyone's fault. Every laptop drifts. Each one is a pile of decisions made months apart: which Node, which Postgres, which version of OpenSSL the operating system shipped that year. The code is the same on every machine. Everything around the code is different.

## Friday: the first real server

Two weeks later Tiffin is ready to leave the laptops. You rent a Linux server, install Node from the operating system's package manager, copy the code over, run `npm install` and start it.

It crashes before serving a single order. The package manager's Node is older than 22, and the server uses a JavaScript feature that version does not have. You install the right Node by hand. It starts this time, and then the first receipt request kills it: the PDF library's native module was built against a different major version of OpenSSL than the one this server has, and it cannot load.

It worked on your laptop. It worked on Dev's laptop. "Works on my machine" is a true statement, and it is no help at all, because the machine is the part you did not ship.

Here is the real lesson of Friday: **an application is not just its code.** It is the code, plus a runtime, plus system libraries, plus configuration, plus a particular layout of files. Copying only the code to a server is like sending someone a recipe and hoping their kitchen has the same spices, the same stove and the same pans.

A tiffin, the real kind, is the other approach. You cook the meal at home, pack all of it into a stacked steel lunchbox, and it arrives the same wherever it is opened. That is what Docker does for software.

## Pack the whole lunch

Docker gives you two things to think about.

An **image** is a packaged, read-only snapshot of everything the app needs to run: a minimal operating system userland, the Node runtime, the installed dependencies, your code, and a note saying which command to start. It is the packed lunchbox, sealed.

A **container** is a running instance of an image: the image's files, plus a process started from them. If the image is the packed lunch, a container is that lunch opened and being eaten. You can run many containers from one image, just as one recipe card can feed many lunches.

You describe how to build an image in a **Dockerfile**, a plain text file of instructions that run top to bottom. Tiffin's first one is six lines:

```dockerfile
FROM node:24-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
CMD ["node", "server.js"]
```

`FROM` picks a **base image** to start from, here the official Node 24 image on a slim Debian Linux. `WORKDIR` sets the folder later instructions run in. `COPY` brings files in from your project. `RUN` executes a command during the build, here `npm ci`, which installs exactly what `package-lock.json` lists. `CMD` records the command a container should start with.

Then two commands:

```bash
docker build -t tiffin:1.0 .
docker run tiffin:1.0
```

The first builds the image and tags it `tiffin:1.0`. The second starts a container from it. The PDF library now compiles inside the image, against the image's own OpenSSL, during `npm ci`. Your laptop, Dev's laptop and the server all run that same image, so they all have the same Node, the same OpenSSL and the same compiled module. The mismatch from Friday has nowhere left to happen. To get the image onto the server, you push it to a **registry**, a server that stores images (Docker Hub, or your cloud provider's), and pull it on the other side.

## Layers, and why the second build is fast

An image is not one big blob. It is a stack of **layers**: each instruction that changes files produces one layer, a record of the files it added, changed or deleted, and once a layer is created it never changes. Docker shows the stack to a container as a single filesystem, with upper layers covering lower ones.

Layers make builds fast because of the **build cache**. When you rebuild, Docker walks the Dockerfile from the top and asks, for each instruction, "has anything this step depends on changed?" For a `COPY`, that means the files being copied. If nothing changed, it reuses the layer from last time. The moment one step does change, that step and every step after it have to run again, even if they would produce the same result, because each layer is built on top of the one before.

That is why the Dockerfile above copies `package*.json` on its own before running `npm ci`, and only then copies the rest of the code. You edit code twenty times a day and dependencies twice a month. Put the slow, rarely changing step early and the fast, constantly changing step late.

Change the app code and rebuild. Then change the dependencies and rebuild. Then flip the order so `COPY . .` comes before `npm ci`, and change only the code again.

{{widget:docker-layers}}

With the dependency files copied first, a code change reuses every layer up to and including the `npm ci` layer and rebuilds only the cheap ones after it. Copy everything first, and the same one-line code change invalidates the `npm ci` layer too, so every edit pays for a full reinstall.

The build cache is handled by **BuildKit**, the build engine that is now the default for Docker Desktop and Docker Engine. You do not need to switch it on. If an old tutorial tells you to set `DOCKER_BUILDKIT=1`, that advice is from before it was the default.

## One image, many containers

So what happens when you run the image three times?

Each container gets the image's layers, shared and read-only, plus its own thin **writable layer** on top. When a process in the container writes a file, the write lands in that container's writable layer. When it changes a file that came from the image, the file is copied up into the writable layer first and changed there. The image itself is never touched.

This has a consequence that surprises everyone once. When you remove a container, its writable layer is deleted with it. If Postgres had been keeping Tiffin's orders in its writable layer, they would be gone.

The fix is a **volume**, a piece of storage that Docker manages outside any container's layers and mounts into a container at a path you choose. Writes to that path go to the volume. Remove the container, start a new one with the same volume, and the data is still there.

Run a few containers, write a file in one of them, and remove it. Then switch on the volume, start a new container, and do the same.

{{widget:docker-containers}}

A file written in one container never appears in another, because each has its own writable layer, and removing a container throws that layer away while the image stays exactly as it was. Files written to a mounted volume live outside the container, so they survive its removal.

## Ports, volumes and settings

A container has its own network stack, which means Tiffin listening on port 3000 inside the container is not reachable from your browser by default. You **publish** the port when you start it:

```bash
docker run -p 8080:3000 tiffin:1.0
```

The left side is the host's port, the right side is the container's. Now `localhost:8080` on the host reaches port 3000 in the container. (The `EXPOSE` instruction in a Dockerfile only documents which port the app uses; it does not publish anything.)

Volumes are attached the same way, with a name and a path inside the container:

```bash
docker run -v tiffin-receipts:/app/receipts tiffin:1.0
```

Settings come in as **environment variables**, so one image can run anywhere with different configuration:

```bash
docker run -e DATABASE_URL=postgres://... --env-file .env.production tiffin:1.0
```

That last point matters more than it looks. Do not bake secrets into the image. Every layer is stored in the image and can be read by anyone who can pull it, and deleting a file in a later layer does not remove it from the earlier layer that added it. Build one image, and hand each environment its own settings when the container starts.

## A Dockerfile you would want to inherit

Tiffin's six-line Dockerfile works. Four habits make it one you would be glad to find in a repository.

**Keep junk out of the build.** When you run `docker build .`, the folder you point at is the **build context**, and it is sent to the builder. A **`.dockerignore`** file lists what to leave out, with the same kind of patterns as `.gitignore`:

```txt
node_modules
.git
.env*
dist
```

This keeps the context small, stops your laptop's `node_modules` (built for your operating system) from overwriting the ones installed inside the image, and keeps `.env` files out of layers.

**Build in one stage, ship from another.** Tiffin is written in TypeScript, so building it needs the compiler and every dev dependency, but running it needs neither. A **multi-stage build** uses several `FROM` lines in one Dockerfile, and later stages copy only what they need from earlier ones with `COPY --from`. The final image is just the last stage.

**Do not run as root.** By default the process in a container runs as root. Namespaces, which we will meet shortly, limit what that root can see, but it is still the same user ID the host kernel treats as root, and a container escape bug is much worse with it. The official Node image already includes an unprivileged `node` user, so switching is one line.

**Pin what you depend on.** `node:24-slim` rather than `node:latest`, and `npm ci` against a lockfile rather than `npm install`, so a rebuild next month produces the same thing.

Put together:

```dockerfile
# Stage 1: build
FROM node:24-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: run
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

The compiler, the TypeScript sources and the dev dependencies stay behind in the build stage. What ships is Node, the production dependencies and the compiled JavaScript, running as `node`.

## The app and its database, together

Dev's day one had a second problem: Postgres. The answer is the same. Postgres has an official image too, so you run it in a container and stop installing it on laptops at all.

Running two containers by hand, with the right network, ports, volumes and environment variables, gets tedious. **Docker Compose** describes a whole set of containers in one YAML file and starts them together. Tiffin's `compose.yaml`:

```yaml
services:
  app:
    build: .
    ports:
      - '3000:3000'
    environment:
      DATABASE_URL: postgres://tiffin:tiffin@db:5432/tiffin
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:18
    environment:
      POSTGRES_USER: tiffin
      POSTGRES_PASSWORD: tiffin
      POSTGRES_DB: tiffin
    volumes:
      - pgdata:/var/lib/postgresql
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U tiffin -d tiffin']
      interval: 5s
      retries: 5

volumes:
  pgdata:
```

A few details are doing real work here. Compose puts both services on one private network where each can reach the other by its service name, which is why the app connects to the host `db`. The database files live in the `pgdata` volume, so `docker compose down` and `up` again keeps Tiffin's orders. (From Postgres 18 the official image expects the volume at `/var/lib/postgresql`; older versions used `/var/lib/postgresql/data`.) And `depends_on` with `service_healthy` matters because, on its own, Compose waits only until a container is running, not until the database inside it is ready to accept connections.

Now Dev's day one is this:

```bash
git clone git@example.com:tiffin/tiffin.git
cd tiffin
docker compose up
```

Note the space: `docker compose` is the current Compose, written in Go and run as part of the `docker` command. The hyphenated `docker-compose` was the original Python version, and you will still see it in older guides. The password in this file is fine for a laptop and nowhere else; real secrets come from the environment.

## What is actually running?

Here is the part most introductions skip. Run Tiffin in a container, then look at the host's process list with `ps`. Your Node server is right there, an ordinary process with an ordinary process ID like 48213, sitting next to `sshd` and the Docker daemon.

A container is not a little computer. **A container is a normal Linux process with a restricted view of the system.** Two kernel features do the restricting.

**Namespaces** decide what a process can see. Each kind of namespace gives the process its own private copy of one part of the system:

- A **PID namespace** gives it its own process numbering, so inside the container Tiffin's server is PID 1 and it cannot see any host process.
- A **network namespace** gives it its own network interfaces, IP address and ports.
- A **mount namespace** gives it its own filesystem tree, built from the image's layers, so `/` is the image, not the host's disk.
- A **UTS namespace** gives it its own hostname.

There are others (for inter-process communication and user IDs), but those four tell the story.

**Control groups**, or **cgroups**, decide how much a process can use. Docker turns flags like `--memory=512m` or `--cpus=1.5` into cgroup limits that the kernel enforces. The two behave differently. A CPU limit slows the process down: once it has used its share of CPU time in a period, it is throttled until the next one. A memory limit is a wall: if the processes in the container need more than the limit, the kernel's out-of-memory killer ends one of them. The container exits with code 137, and `docker inspect` reports `OOMKilled: true`.

Switch the namespaces on one at a time and watch the container's view of the machine shrink. Then set a memory limit and ask Tiffin to render a large PDF.

{{widget:docker-isolation}}

Each namespace hides one more slice of the host until the process sees only itself, its own network, its own files and its own name. The cgroup does not hide anything; it counts, and when the receipt renderer needs more memory than the limit allows, the kernel kills it.

## A container is not a virtual machine

That picture explains the most common confusion about Docker.

A **virtual machine** runs a complete guest operating system, with its own kernel, on virtual hardware provided by a hypervisor. A container runs no kernel of its own. Every container on a host shares the host's Linux kernel; run `uname -r` inside one and you get the host's kernel version.

That one difference explains a lot:

|                    | Virtual machine               | Container                             |
| ------------------ | ----------------------------- | ------------------------------------- |
| What it is         | A whole computer, emulated    | A process with namespaces and cgroups |
| Kernel             | Its own guest kernel          | The host's kernel, shared             |
| Starts in          | Seconds to minutes (it boots) | About as long as starting the process |
| Size               | Usually gigabytes             | Often tens to hundreds of megabytes   |
| Isolation boundary | The hypervisor                | The kernel                            |

It also answers a question Mac and Windows users eventually ask. If containers need a Linux kernel, how does Docker run Linux containers on a Mac? Docker Desktop quietly runs a small Linux virtual machine, and your containers run inside it.

And it is why containers and VMs are not rivals. A shared kernel makes containers light, but it also makes the kernel the wall between them, which is a thinner wall than a hypervisor. In practice most cloud servers are VMs, and the containers run on top of them.

## Back to Friday

If you remember one line, make it this one:

> Ship the environment with the code: build the image once, run it everywhere, and keep anything you cannot lose outside the container.

At Tiffin it looks like this. The `Dockerfile` copies dependency files before code, so rebuilds take seconds. A `.dockerignore` keeps `node_modules` and `.env` out. Two stages leave the compiler behind, and the app runs as `node`. `compose.yaml` brings up the app and Postgres, with the orders in a volume.

The next engineer starts on a Monday. By lunch they have run `docker compose up` and placed a test order as Asha. On Friday you deploy again: the server pulls `tiffin:1.1`, starts it with the production environment variables, and the first receipt renders as a PDF. It is the same image that ran on three laptops that week, with the same Node and the same OpenSSL.

Soon Tiffin will have more containers than anyone can start by hand, on more servers than anyone can watch, and something will fall over at 3 am. That is the next chapter.

## References

- [Docker: Understanding image layers](https://docs.docker.com/get-started/docker-concepts/building-images/understanding-image-layers/)
- [Docker: Build cache](https://docs.docker.com/build/cache/)
- [Docker: BuildKit](https://docs.docker.com/build/buildkit/)
- [Docker: Multi-stage builds](https://docs.docker.com/build/building/multi-stage/)
- [Docker: Resource constraints](https://docs.docker.com/engine/containers/resource_constraints/)
- [Docker: Control startup order in Compose](https://docs.docker.com/compose/how-tos/startup-order/)
- [Docker: History and development of Compose](https://docs.docker.com/compose/intro/history/)
- [Docker Hub: Official postgres image](https://hub.docker.com/_/postgres)
- [Linux man pages: namespaces(7)](https://man7.org/linux/man-pages/man7/namespaces.7.html)
