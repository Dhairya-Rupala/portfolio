---
title: "Next.js Microfrontends: A Senior-to-Junior Field Guide"
date: 2026-09-25
description: "How to split a Next.js monorepo into independently deployed zones with Multi-Zones: mf-exports, import and export exceptions, and a stage-by-stage migration."
tags: [nextjs, microfrontends, architecture]
---

## How to read this guide

In 2026 the supported way to do microfrontends in Next.js is **route-based composition (Multi-Zones)**, not runtime component sharing. Everything in this guide and in the companion code zip is built on that fact, so it is worth understanding why before anything else.

Think of me as the senior dev sitting next to you. Each numbered section answers one of your questions, in your order. The code zip (`acme-microfrontends.zip`) contains four runnable snapshots of the same monorepo, one per migration stage. The guide explains the *why* and the *how it works*; the zip shows the *what*. Every stage folder has its own README with the exact commands.

| Zip folder | What it shows | Guide section |
| --- | --- | --- |
| `stage-0-monorepo` | Two ordinary Next.js apps sharing packages at build time | 6, Stage 0 |
| `stage-1-account-as-zone` | One whole app (Account) migrated into a microfrontend zone | 6, Stage 1 |
| `stage-2-cart-module-as-zone` | One feature module (Cart) extracted into its own zone | 6, Stage 2 |
| `stage-3-all-modules` | Every feature module is a zone; the Shop app becomes a thin shell | 6, Stage 3 |

### A word on the tooling landscape

Most blog posts about "Next.js microfrontends" show `@module-federation/nextjs-mf`. Be careful with them. The Module Federation maintainers put that plugin in maintenance mode and said it would stay only as functional as it is until mid-to-end of 2026, after which its tests leave CI ([module-federation/core #3153](https://github.com/module-federation/core/issues/3153)). It also never supported the App Router, only the Pages Router ([Module Federation docs](https://module-federation.io/guide/framework/nextjs.html)).

The officially supported paths today are Next.js **Multi-Zones** (built into the framework) and Vercel's **`@vercel/microfrontends`** package, which automates Multi-Zones and supports both App Router and Pages Router ([vercel/microfrontends](https://github.com/vercel/microfrontends/pull/41/files)). The zip uses plain Multi-Zones so it runs anywhere (your laptop, Docker, any cloud), and Stage 3 includes the equivalent `microfrontends.json` in case you deploy on Vercel.

### About three of your terms

"Import exceptions", "export exceptions" and "mf-exports" are **not** official Next.js, Vercel or Module Federation terms. They are team conventions that appear in many microfrontend codebases, usually as part of a boundary-enforcement setup. Section 3–5 defines them the way they are most commonly used, and the zip implements them as a real, runnable boundary checker. If your team uses them slightly differently, the concepts still map one-to-one; check your repo's lint config or `mf.config` files to confirm.

## 1. What microfrontends mean in Next.js

A microfrontend is a slice of the UI that one team owns end to end and can build, test and deploy on its own, while users still experience a single website. It is the frontend version of microservices: the split is organisational first and technical second.

In Next.js the unit of a microfrontend is a **zone**. A zone is a complete, normal Next.js application that owns a set of URL paths. One zone is the **default app** (sometimes called the shell or host). It serves every path nobody else claims, plus a routing table that says "requests to `/cart/*` belong to the Cart zone, `/account/*` to the Account zone", and so on. Next.js calls this **Multi-Zones**.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 384" role="img" font-size="13"><defs><marker id="mz-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--td)"></path></marker></defs><text x="24" y="30" font-size="15" font-weight="600" fill="var(--t)">One domain, five independently deployed Next.js apps</text><g fill="none" stroke="var(--td)" stroke-width="1.25"><path d="M164 174H218" marker-end="url(#mz-arrow)"></path><path d="M420 174H460V76H498" marker-end="url(#mz-arrow)"></path><path d="M460 174V140H498" marker-end="url(#mz-arrow)"></path><path d="M460 174V204H498" marker-end="url(#mz-arrow)"></path><path d="M460 204V268H498" marker-end="url(#mz-arrow)"></path></g><g><rect x="24" y="146" width="140" height="56" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="94" y="170" text-anchor="middle" font-weight="600" fill="var(--t)">Browser</text><text x="94" y="190" text-anchor="middle" font-size="11.5" fill="var(--td)">acme.com/cart</text></g><g><rect x="220" y="130" width="200" height="88" rx="8" fill="var(--accent)" fill-opacity="0.12" stroke="var(--accent)" stroke-width="2"></rect><text x="320" y="160" text-anchor="middle" font-weight="600" fill="var(--t)">Shop zone (default app)</text><text x="320" y="182" text-anchor="middle" font-size="11.5" fill="var(--td)">serves / and the 404 page</text><text x="320" y="200" text-anchor="middle" font-size="11.5" fill="var(--td)">rewrites every other prefix</text></g><g><rect x="500" y="52" width="236" height="48" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="618" y="80" text-anchor="middle" fill="var(--t)">Catalog zone: /products/*</text></g><g><rect x="500" y="116" width="236" height="48" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="618" y="144" text-anchor="middle" fill="var(--t)">Cart zone: /cart/*</text></g><g><rect x="500" y="180" width="236" height="48" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="618" y="208" text-anchor="middle" fill="var(--t)">Account zone: /account/*</text></g><g><rect x="500" y="244" width="236" height="48" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="618" y="272" text-anchor="middle" fill="var(--t)">Orders zone: /orders/*</text></g><text x="466" y="52" font-size="11.5" fill="var(--td)">rewrite by path prefix</text><g><rect x="24" y="312" width="712" height="44" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="380" y="338" text-anchor="middle" fill="var(--t)">Shared at build time, not at runtime: @acme/ui, @acme/utils, @acme/mf-registry</text></g></svg>
</div>
<figcaption>Multi-Zones · the final architecture of the code zip</figcaption>
</figure>

From the browser's point of view there is one domain. Behind it, every zone has its own repository folder, its own build, its own deployment and its own release schedule. The default app forwards ("rewrites") requests to the owning zone, so the URL in the address bar never changes.

### The key rules of Multi-Zones

- **Each zone owns a path prefix.** In the zip each child zone sets a Next.js `basePath` (for example `/cart`), so all of its pages, API routes and static assets live under that prefix and can never collide with another zone's files.
- **Navigation inside a zone is soft; navigation between zones is hard.** Inside a zone, `next/link` does client-side routing with no page reload. Crossing into another zone is a full page load, because the other zone is a different application with a different JavaScript bundle. This is the single most important behaviour to design around.
- **Code is shared at build time, not at runtime.** Zones reuse a design system and utilities through workspace packages. Each zone bundles its own copy at build time. No zone downloads JavaScript from another zone while the page is running.
- **Zones talk through contracts, not imports.** URLs, cookies, HTTP APIs and browser events are the integration surface. Section 3–5 turns this into enforceable rules.

### The three families of microfrontend composition

| Composition style | How pieces are joined | Next.js support in 2026 | Use it when |
| --- | --- | --- | --- |
| Route-based (Multi-Zones) | Different URL paths are served by different apps | Built into Next.js, automated by `@vercel/microfrontends` | Teams own whole pages or sections. This is the default choice. |
| Build-time (packages) | Apps import shared npm or workspace packages | Native (`transpilePackages`) | Sharing design systems and utilities. Not a microfrontend on its own, because a change still needs every consumer to redeploy. |
| Runtime (Module Federation, iframes, Web Components) | A page downloads another team's component while it runs | `nextjs-mf` is end-of-life and Pages Router only | You truly need several teams' widgets on the same page with independent deploys. Consider a non-Next.js host for that part. |

### Vertical vs horizontal splits

A **vertical split** gives each team a whole slice of the product (Cart team owns every Cart page). A **horizontal split** puts several teams' widgets on one page (header from team A, recommendations from team B). Multi-Zones is a vertical-split tool. Vertical splits are much simpler to run, which is why the industry, and this guide, start there.

## 2. Converting a two-app monorepo: the strategy

You do not "convert" a monorepo in one go. You migrate it with the **strangler fig pattern**: carve out one piece, route traffic to it, prove it works, and repeat. At every step the site keeps working and every step can be rolled back by removing one rewrite rule.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 264" role="img" font-size="12.5"><text x="24" y="32" font-size="15" font-weight="600" fill="var(--t)">Migration roadmap: one reversible step at a time</text><g stroke="var(--td)" stroke-width="1.25"><line x1="24" y1="176" x2="736" y2="176"></line></g><g><rect x="24" y="56" width="132" height="92" rx="8" fill="none" fill-opacity="1" stroke="var(--td)" stroke-width="1.25"></rect><text x="90" y="84" text-anchor="middle" font-weight="600" fill="var(--t)">Stage 0</text><text x="90" y="106" text-anchor="middle" fill="var(--t)">Prepare the</text><text x="90" y="124" text-anchor="middle" fill="var(--t)">monorepo</text></g><g><rect x="168" y="56" width="132" height="92" rx="8" fill="var(--accent)" fill-opacity="0.12" stroke="var(--accent)" stroke-width="2"></rect><text x="234" y="84" text-anchor="middle" font-weight="600" fill="var(--t)">Stage 1</text><text x="234" y="106" text-anchor="middle" fill="var(--t)">Account app</text><text x="234" y="124" text-anchor="middle" fill="var(--t)">becomes a zone</text></g><g><rect x="312" y="56" width="132" height="92" rx="8" fill="none" fill-opacity="1" stroke="var(--td)" stroke-width="1.25"></rect><text x="378" y="84" text-anchor="middle" font-weight="600" fill="var(--t)">Stage 2</text><text x="378" y="106" text-anchor="middle" fill="var(--t)">Cart module</text><text x="378" y="124" text-anchor="middle" fill="var(--t)">becomes a zone</text></g><g><rect x="456" y="56" width="132" height="92" rx="8" fill="none" fill-opacity="1" stroke="var(--td)" stroke-width="1.25"></rect><text x="522" y="84" text-anchor="middle" font-weight="600" fill="var(--t)">Stage 3</text><text x="522" y="106" text-anchor="middle" fill="var(--t)">Catalog, Orders</text><text x="522" y="124" text-anchor="middle" fill="var(--t)">become zones</text></g><g><rect x="600" y="56" width="132" height="92" rx="8" fill="none" fill-opacity="1" stroke="var(--td)" stroke-width="1.25"></rect><text x="666" y="84" text-anchor="middle" font-weight="600" fill="var(--t)">Operate</text><text x="666" y="106" text-anchor="middle" fill="var(--t)">CI per zone,</text><text x="666" y="124" text-anchor="middle" fill="var(--t)">monitoring</text></g><g><polygon points="152,176 162,166 172,176 162,186" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></polygon><text x="162" y="206" text-anchor="middle" font-size="11.5" fill="var(--td)">ownership map</text><text x="162" y="222" text-anchor="middle" font-size="11.5" fill="var(--td)">agreed</text></g><g><polygon points="296,176 306,166 316,176 306,186" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></polygon><text x="306" y="206" text-anchor="middle" font-size="11.5" fill="var(--td)">zone works behind</text><text x="306" y="222" text-anchor="middle" font-size="11.5" fill="var(--td)">the shell proxy</text></g><g><polygon points="440,176 450,166 460,176 450,186" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></polygon><text x="450" y="206" text-anchor="middle" font-size="11.5" fill="var(--td)">boundary check</text><text x="450" y="222" text-anchor="middle" font-size="11.5" fill="var(--td)">passes</text></g><g><polygon points="584,176 594,166 604,176 594,186" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></polygon><text x="594" y="206" text-anchor="middle" font-size="11.5" fill="var(--td)">zero expired</text><text x="594" y="222" text-anchor="middle" font-size="11.5" fill="var(--td)">exceptions</text></g></svg>
</div>
<figcaption>roadmap · 4 stages, 4 gates</figcaption>
</figure>

Each diamond is a gate: do not start the next stage until the previous one meets it. Here is the strategy in the order you would actually do it.

1. **Keep the monorepo.** Microfrontends are about independent *deployment*, not separate repositories. A monorepo with Turborepo or Nx gives you shared tooling, atomic refactors across zones and one place to enforce boundaries. Each app still gets its own build and deploy pipeline.
2. **Draw the ownership map.** List every URL path and every feature module, and write down which team owns it. A module becomes a microfrontend only if it has a clear owner and a clear URL territory. Modules that are used everywhere (design system, formatting helpers) stay as shared packages.
3. **Pick the default app.** Usually the app that serves the home page. It hosts the routing table (rewrites) and the fallback 404. In the zip this is `apps/shop`.
4. **Give each other app a territory.** Set `basePath` in its `next.config` so every route and asset lives under its prefix. Add a rewrite in the default app that forwards that prefix to the zone's origin.
5. **Fix navigation.** Links that cross into another zone must be plain `<a>` tags (hard navigation). The zip ships a `ZoneLink` component that looks up the routing table and picks `next/link` or `<a>` automatically.
6. **Replace code imports with contracts.** Anything one zone used to import from another team's module becomes a contract: a URL, an HTTP API, a cookie name, an event name or a TypeScript type. Each zone publishes these in one file, its `mf-exports`.
7. **Enforce boundaries in CI.** A checker fails the build if a zone reaches into another zone's internals. Temporary violations are allowed only as documented **import exceptions** or **export exceptions** with an owner, reason and expiry date.
8. **Deploy zones independently.** Each zone gets its own pipeline, triggered only when its folder or its dependencies change (Turborepo's `--filter` and affected-graph do this).
9. **Repeat for the next module**, then harden: shared error pages, monitoring per zone, performance budgets for cross-zone navigation.

The order matters. Migrating a whole *app* first (Stage 1) is the easiest step because it already has its own build; you only move it under a path prefix. Extracting a *module* (Stage 2) is harder because you must cut it out of an app and replace imports with contracts. Once you have done one of each, the rest (Stage 3) is repetition.

## 3–5. mf-exports, import exceptions and export exceptions

These three ideas work as a set. **mf-exports** is the public door of a zone. An **import exception** is a documented, temporary permission for a zone to walk around that door. An **export exception** is a documented, temporary permission for a zone to put something unusual through its door. Together they let you migrate gradually without letting the architecture silently rot.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 360" role="img" font-size="13"><defs><marker id="bd-good-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--g)"></path></marker><marker id="bd-bad-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--r)"></path></marker></defs><text x="24" y="30" font-size="15" font-weight="600" fill="var(--t)">A zone is a sealed box with one public door: mf-exports</text><g><rect x="24" y="64" width="220" height="200" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="134" y="92" text-anchor="middle" font-weight="600" fill="var(--t)">Catalog zone</text><text x="134" y="112" text-anchor="middle" font-size="11.5" fill="var(--td)">the consumer</text><text x="134" y="150" text-anchor="middle" font-size="11.5" fill="var(--t)">import from</text><text x="134" y="168" text-anchor="middle" font-size="11.5" fill="var(--t)">@acme/cart/mf-exports</text><text x="134" y="222" text-anchor="middle" font-size="11.5" fill="var(--t)">import from</text><text x="134" y="240" text-anchor="middle" font-size="11.5" fill="var(--t)">@acme/cart/src/lib/db</text></g><g><rect x="400" y="56" width="336" height="232" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="568" y="80" text-anchor="middle" font-weight="600" fill="var(--t)">Cart zone (the provider)</text></g><g><rect x="420" y="96" width="296" height="84" rx="8" fill="var(--accent)" fill-opacity="0.12" stroke="var(--accent)" stroke-width="2"></rect><text x="568" y="120" text-anchor="middle" font-weight="600" fill="var(--t)">mf-exports.ts (public contract)</text><text x="568" y="142" text-anchor="middle" font-size="11.5" fill="var(--t)">routes, cookie and event names,</text><text x="568" y="160" text-anchor="middle" font-size="11.5" fill="var(--t)">types, addToCart() API helper</text></g><g><rect x="420" y="200" width="296" height="68" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="568" y="228" text-anchor="middle" font-weight="600" fill="var(--t)">Internals</text><text x="568" y="250" text-anchor="middle" font-size="11.5" fill="var(--td)">pages, components, lib, data access</text></g><g fill="none" stroke="var(--g)" stroke-width="1.5"><path d="M244 160H418" marker-end="url(#bd-good-arrow)"></path></g><g fill="none" stroke="var(--r)" stroke-width="1.5" stroke-dasharray="6 4"><path d="M244 232H418" marker-end="url(#bd-bad-arrow)"></path></g><text x="330" y="150" text-anchor="middle" font-size="11.5" fill="var(--t)">always allowed</text><text x="330" y="222" text-anchor="middle" font-size="11.5" fill="var(--t)">fails CI unless it is</text><text x="330" y="252" text-anchor="middle" font-size="11.5" fill="var(--t)">an import exception</text><g><rect x="24" y="300" width="712" height="40" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="380" y="325" text-anchor="middle" font-size="12.5" fill="var(--t)">A React component placed in mf-exports breaks the contract rules: it needs an export exception</text></g></svg>
</div>
<figcaption>boundary rules · one allowed path, one exception path</figcaption>
</figure>

In the zip, the rules live in one config file per zone (`apps/<zone>/mf.config.json`) and are enforced by a small dependency-free Node script (`tools/mf-boundaries/check.mjs`) that runs as `pnpm mf:check` and in CI.

### 5. mf-exports: the public contract of a zone

`mf-exports` is a single file in each zone (`src/mf-exports.ts`) that lists everything other zones are allowed to depend on. Nothing else in the zone is public. In the zip each zone's `package.json` has an `exports` field that exposes **only** the `./mf-exports` subpath. That means Node, TypeScript and the bundler will physically refuse a deep import such as `@acme/cart/src/lib/cart-store`, before the checker even runs.

What belongs in mf-exports:

- **Route constants**: the zone's base path and important URLs (`CART_ROUTES.checkout`), so other zones never hard-code strings.
- **Integration names**: cookie names, `localStorage` keys, browser event names (`CART_EVENTS.updated`) and their payload types.
- **API helpers**: tiny framework-free functions that call the zone's HTTP API, such as `addToCart(productId)`. The function is shared; the implementation behind the URL stays private and can change freely.
- **Types**: the shape of data the zone returns (`CartLine`, `OrderSummary`).

What does *not* belong in mf-exports: React components, hooks, database clients, anything importing `react` or `next`, and `export *` re-exports. The reason is independence. A constant or a type is a promise that rarely changes. A component is a chunk of UI that, when you change it, forces every consumer to rebuild and redeploy, which is exactly the coupling microfrontends exist to remove.

If you have used Module Federation, mf-exports plays the role of the `exposes` map, with one key difference: MF exposes code that is loaded at runtime, while mf-exports exposes contracts that are compiled in at build time.

### 3. Import exceptions

An import exception is an **allow-listed violation of the import rules, recorded in the importing zone's config**. The checker enforces three import rules:

| Rule | What it forbids | Example violation |
| --- | --- | --- |
| `zone-internals` | Importing another zone by anything other than its `/mf-exports` subpath | `import { db } from '@acme/cart/src/lib/db'` |
| `owned-module` | Importing a feature package that belongs to another zone (the package declares its owner in `package.json`) | Shop importing `@acme/orders` after Orders became Account-owned |
| `relative-escape` | Relative paths that climb out of the zone folder | `import x from '../../apps/cart/...'` |

During a migration you often *cannot* fix every violation on day one. In Stage 1 of the zip, the Shop home page still shows a "recent orders" teaser by importing the `@acme/orders` module, which is now owned by the Account team. Rather than blocking the migration, the Shop zone records an import exception with four required fields: which import, why it exists, who owns the clean-up, and an **expiry date**. The checker passes while the exception is valid, fails once it expires, and warns if an exception is no longer used (so stale entries get deleted). In Stage 3 the teaser is rebuilt on top of an HTTP contract and the exception is removed.

### 4. Export exceptions

An export exception is an **allow-listed violation of the export rules, recorded in the exporting zone's config**. The checker enforces three export rules on every `mf-exports` file:

| Rule | What it forbids | Why |
| --- | --- | --- |
| `no-components` | Exporting React components (PascalCase functions or re-exports) | Components couple release cycles |
| `no-framework-imports` | `mf-exports` importing `react`, `react-dom` or `next` | Contracts must be cheap and framework-free to consume |
| `no-star-exports` | `export * from ...` | The public surface must be explicit and reviewable |

In Stage 2 of the zip the Cart zone temporarily exports a `CartBadge` component through its mf-exports so that the header can keep showing the item count while the rest of the extraction happens. That breaks `no-components`, so the Cart zone lists `CartBadge` as an export exception, again with reason, owner and expiry. In Stage 3 the badge moves into the shared design system (`@acme/ui`) and reads the count through the cart contract, so the exception disappears.

### The life cycle of an exception

1. A developer hits a boundary error in CI.
2. If the right fix is quick, they fix it. If not, they add an exception entry with a reason and an expiry no more than one quarter away, and the owning team approves it in code review (tip: put `mf.config.json` under CODEOWNERS).
3. The checker reports all live exceptions on every run, so they stay visible.
4. On expiry the build fails, forcing either the clean-up or a conscious, reviewed extension.

The healthy end state is **zero exceptions**. A growing exception list is the earliest warning sign that your zone boundaries are drawn in the wrong place.

## 6. Step-by-step migration, stage by stage

The zip contains the same fictional shop, "Acme", at four points in time. Each stage folder is a complete pnpm + Turborepo monorepo you can install and run on its own, so you can diff two folders to see exactly what a migration step changed.

### Stage 0: the starting monorepo

Two Next.js App Router apps live in `apps/`: **Shop** (home page, product listing, product detail, cart) and **Account** (profile and order history). Five packages live in `packages/`. Two are common modules used by everyone (`@acme/ui` for the header and styles, `@acme/utils` for price formatting). Three are feature modules: `@acme/catalog` and `@acme/cart` used by Shop, and `@acme/orders` used by Account.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 340" role="img" font-size="13"><defs><marker id="s0-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--td)"></path></marker></defs><text x="24" y="30" font-size="15" font-weight="600" fill="var(--t)">Stage 0: two apps, two domains, build-time sharing only</text><g fill="none" stroke="var(--td)" stroke-width="1.25"><path d="M220 134L90 230" marker-end="url(#s0-arrow)"></path><path d="M220 134L235 230" marker-end="url(#s0-arrow)"></path><path d="M220 134L380 230" marker-end="url(#s0-arrow)"></path><path d="M220 134L525 230" marker-end="url(#s0-arrow)"></path><path d="M560 134L380 230" marker-end="url(#s0-arrow)"></path><path d="M560 134L525 230" marker-end="url(#s0-arrow)"></path><path d="M560 134L670 230" marker-end="url(#s0-arrow)"></path></g><g><rect x="100" y="62" width="240" height="72" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="220" y="92" text-anchor="middle" font-weight="600" fill="var(--t)">apps/shop (port 3000)</text><text x="220" y="114" text-anchor="middle" font-size="11.5" fill="var(--td)">shop.acme.com</text></g><g><rect x="440" y="62" width="240" height="72" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="560" y="92" text-anchor="middle" font-weight="600" fill="var(--t)">apps/account (port 3001)</text><text x="560" y="114" text-anchor="middle" font-size="11.5" fill="var(--td)">account.acme.com</text></g><g><rect x="24" y="232" width="132" height="52" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="90" y="262" text-anchor="middle" fill="var(--t)">@acme/catalog</text></g><g><rect x="169" y="232" width="132" height="52" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="235" y="262" text-anchor="middle" fill="var(--t)">@acme/cart</text></g><g><rect x="314" y="232" width="132" height="52" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="380" y="262" text-anchor="middle" fill="var(--t)">@acme/ui</text></g><g><rect x="459" y="232" width="132" height="52" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="525" y="262" text-anchor="middle" fill="var(--t)">@acme/utils</text></g><g><rect x="604" y="232" width="132" height="52" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="670" y="262" text-anchor="middle" fill="var(--t)">@acme/orders</text></g><text x="380" y="316" text-anchor="middle" font-size="11.5" fill="var(--td)">Arrows are build-time imports. Changing @acme/ui redeploys both apps.</text></svg>
</div>
<figcaption>stage 0 · two apps, five packages</figcaption>
</figure>

This is a perfectly good architecture for small teams. Its limits show when teams grow: both apps live on different domains, so links between them feel like leaving the site; the cookie for the cart cannot be read by Account; and any change to a shared feature module forces a coordinated release. Nothing prevents Shop from importing `@acme/orders` internals, so ownership is only a convention.

### Stage 1: migrate one app (Account becomes a zone)

The goal of this stage is to make Account live at `acme.com/account` instead of on its own domain, while it keeps deploying independently.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 344" role="img" font-size="13"><defs><marker id="s1-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--td)"></path></marker><marker id="s1-bad-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--r)"></path></marker></defs><text x="24" y="30" font-size="15" font-weight="600" fill="var(--t)">Stage 1: Account becomes a zone under /account</text><g fill="none" stroke="var(--td)" stroke-width="1.25"><path d="M144 100H182" marker-end="url(#s1-arrow)"></path><path d="M424 100H494" marker-end="url(#s1-arrow)"></path></g><g fill="none" stroke="var(--td)" stroke-width="1.25"><path d="M260 136L90 234" marker-end="url(#s1-arrow)"></path><path d="M280 136L235 234" marker-end="url(#s1-arrow)"></path><path d="M320 136L380 234" marker-end="url(#s1-arrow)"></path><path d="M350 136L525 234" marker-end="url(#s1-arrow)"></path><path d="M580 136L380 234" marker-end="url(#s1-arrow)"></path><path d="M616 136L525 234" marker-end="url(#s1-arrow)"></path><path d="M660 136L670 234" marker-end="url(#s1-arrow)"></path></g><g fill="none" stroke="var(--r)" stroke-width="1.5" stroke-dasharray="6 4"><path d="M400 136V190H700V234" marker-end="url(#s1-bad-arrow)"></path></g><g><rect x="24" y="72" width="120" height="56" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="84" y="104" text-anchor="middle" font-weight="600" fill="var(--t)">Browser</text></g><g><rect x="184" y="64" width="240" height="72" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="304" y="94" text-anchor="middle" font-weight="600" fill="var(--t)">Shop (default zone, 3000)</text><text x="304" y="116" text-anchor="middle" font-size="11.5" fill="var(--td)">owns / and /products, /cart</text></g><g><rect x="496" y="64" width="240" height="72" rx="8" fill="var(--accent)" fill-opacity="0.12" stroke="var(--accent)" stroke-width="2"></rect><text x="616" y="94" text-anchor="middle" font-weight="600" fill="var(--t)">Account zone (3001)</text><text x="616" y="116" text-anchor="middle" font-size="11.5" fill="var(--td)">basePath /account</text></g><text x="460" y="56" text-anchor="middle" font-size="11.5" fill="var(--td)">/account/*</text><g><rect x="24" y="236" width="132" height="48" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="90" y="264" text-anchor="middle" fill="var(--t)">@acme/catalog</text></g><g><rect x="169" y="236" width="132" height="48" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="235" y="264" text-anchor="middle" fill="var(--t)">@acme/cart</text></g><g><rect x="314" y="236" width="132" height="48" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="380" y="264" text-anchor="middle" fill="var(--t)">@acme/ui, utils</text></g><g><rect x="459" y="236" width="132" height="48" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="525" y="264" text-anchor="middle" fill="var(--t)">@acme/mf-registry</text></g><g><rect x="604" y="236" width="132" height="48" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="670" y="264" text-anchor="middle" fill="var(--t)">@acme/orders</text></g><text x="550" y="182" text-anchor="middle" font-size="11.5" fill="var(--t)">import exception: Shop home teaser</text><text x="380" y="320" text-anchor="middle" font-size="11.5" fill="var(--td)">@acme/orders is now owned by the Account zone; Shop may only use it via an import exception.</text></svg>
</div>
<figcaption>stage 1 · one app migrated</figcaption>
</figure>

What changes, in order:

1. **Add a routing registry.** A new common package, `@acme/mf-registry`, holds one table: each zone's name, the path prefix it owns, its local port and the environment variable that holds its production URL. Everything else (rewrites, links, the checker) reads this table, so there is one source of truth.
2. **Put Account under a base path.** Account's `next.config` sets `basePath: '/account'`. Its pages move from `/` and `/orders` to `/account` and `/account/orders`, and its JavaScript and CSS are now served from `/account/_next/...`, which cannot clash with Shop's `/_next/...`.
3. **Teach the default app to proxy.** Shop's `next.config` gains rewrites generated from the registry: `/account` and `/account/:path*` go to the Account origin. From now on the browser only ever talks to Shop's origin.
4. **Make links zone-aware.** The shared header uses `ZoneLink`. It checks the registry: same zone means `next/link` (soft navigation), different zone means a plain anchor (hard navigation). Before this, a `next/link` to `/account` would try to find an Account page inside Shop and 404.
5. **Give Account a contract.** Account gets `src/mf-exports.ts` (its routes) and an `exports` field in `package.json` that exposes only that file. It also gets `mf.config.json` declaring its owner and routes.
6. **Claim ownership of the orders module.** `@acme/orders/package.json` now declares the Account zone as its owner. Shop's home page still imports it for a teaser, so the checker would fail. Shop's `mf.config.json` records this as an import exception with an expiry date.
7. **Run both.** `pnpm dev` starts both apps; you browse everything on `localhost:3000`. Visit `localhost:3001/account` to see that Account still runs on its own.

Rollback plan: remove the Account rewrite from the registry and point the header link back to the old domain. Nothing else in Shop depends on Account.

### Stage 2: migrate one module (Cart becomes a zone)

Migrating a module is harder than migrating an app because the module is woven into another app. In Stage 1, Shop renders the cart page, reads the cart cookie in its header and calls cart functions from its product page. All three links must be cut and replaced by contracts.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 352" role="img" font-size="13"><defs><marker id="s2-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--td)"></path></marker><marker id="s2-good-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--g)"></path></marker></defs><text x="24" y="30" font-size="15" font-weight="600" fill="var(--t)">Stage 2: the Cart module is cut out of Shop into its own zone</text><g fill="none" stroke="var(--td)" stroke-width="1.25"><path d="M144 150H182" marker-end="url(#s2-arrow)"></path><path d="M404 136H440V96H478" marker-end="url(#s2-arrow)"></path><path d="M440 136V214H478" marker-end="url(#s2-arrow)"></path></g><g fill="none" stroke="var(--g)" stroke-width="1.5" stroke-dasharray="6 4"><path d="M300 196V250H478" marker-end="url(#s2-good-arrow)"></path></g><g><rect x="24" y="122" width="120" height="56" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="84" y="154" text-anchor="middle" font-weight="600" fill="var(--t)">Browser</text></g><g><rect x="184" y="104" width="220" height="92" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="294" y="134" text-anchor="middle" font-weight="600" fill="var(--t)">Shop (default zone)</text><text x="294" y="156" text-anchor="middle" font-size="11.5" fill="var(--td)">owns / and /products</text><text x="294" y="174" text-anchor="middle" font-size="11.5" fill="var(--td)">no longer owns /cart</text></g><g><rect x="480" y="64" width="256" height="64" rx="8" fill="none" stroke="var(--td)" stroke-width="1.25"></rect><text x="608" y="92" text-anchor="middle" font-weight="600" fill="var(--t)">Account zone</text><text x="608" y="112" text-anchor="middle" font-size="11.5" fill="var(--td)">/account/*</text></g><g><rect x="480" y="164" width="256" height="112" rx="8" fill="var(--accent)" fill-opacity="0.12" stroke="var(--accent)" stroke-width="2"></rect><text x="608" y="192" text-anchor="middle" font-weight="600" fill="var(--t)">Cart zone (new, port 3002)</text><text x="608" y="214" text-anchor="middle" font-size="11.5" fill="var(--td)">/cart pages + /cart/api/items</text><text x="608" y="242" text-anchor="middle" font-size="11.5" fill="var(--t)">mf-exports: cookie, events,</text><text x="608" y="260" text-anchor="middle" font-size="11.5" fill="var(--t)">addToCart(), CartBadge</text></g><text x="452" y="52" font-size="11.5" fill="var(--td)">rewrites</text><text x="388" y="270" text-anchor="middle" font-size="11.5" fill="var(--t)">imports mf-exports only</text><g><rect x="24" y="296" width="712" height="36" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="380" y="319" text-anchor="middle" font-size="12" fill="var(--t)">CartBadge is a component inside mf-exports, so the Cart zone records it as an export exception</text></g></svg>
</div>
<figcaption>stage 2 · one module migrated</figcaption>
</figure>

What changes, in order:

1. **Create the new zone.** `apps/cart` is a new Next.js app with `basePath: '/cart'` and its own port. The code from `packages/cart` moves into it: the cart page, the cart store (a cookie holding the cart lines) and a new route handler at `/cart/api/items` that adds and removes items.
2. **Write the contract first.** Before deleting anything from Shop, write `apps/cart/src/mf-exports.ts`: the cookie name, the event name fired when the cart changes, the API path, the `CartLine` type, a pure `parseCartCookie` function and an `addToCart` helper that POSTs to the API. Writing the contract first forces you to name every interaction the rest of the site has with the cart.
3. **Switch consumers to the contract.** Shop's product page stops importing cart internals. Its "Add to cart" button calls `addToCart()` from `@acme/cart/mf-exports`, which sends an HTTP request that Shop's proxy forwards to the Cart zone. After the request succeeds, the button dispatches the cart event so the header badge updates without a reload.
4. **Route the territory.** Add Cart to the registry. Shop's rewrites pick it up automatically, and `ZoneLink` now treats `/cart` as another zone.
5. **Record the temporary shortcut.** The header badge still comes from Cart as a React component (`CartBadge`) exported through mf-exports. That breaks the `no-components` rule, so the Cart zone lists it as an export exception with an expiry date.
6. **Delete the old module.** `packages/cart` is removed. Any forgotten import now fails at install or build time, which is exactly what you want.
7. **Verify.** `pnpm mf:check` passes and lists the two live exceptions (Shop's orders teaser and Cart's badge). Add a product on `localhost:3000/products`, watch the badge change, then open `/cart`: that last click is a hard navigation into another app, yet it feels like one site.

Why a cookie for cart state? Zones are separate apps, so React state and context do not survive a cross-zone navigation. A cookie on the shared domain is readable by every zone on the server (for server rendering) and in the browser, and it is owned and written by exactly one zone.

### Stage 3: migrate all remaining modules

With one app and one module done, the rest is the same recipe applied twice more. `@acme/catalog` becomes the Catalog zone at `/products`, and `@acme/orders` becomes the Orders zone at `/orders`. Shop shrinks into a thin **shell**: it serves the home page, the 404 page and the routing proxy, and owns no feature code at all.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 464" role="img" font-size="13"><defs><marker id="s3-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--td)"></path></marker></defs><text x="24" y="30" font-size="15" font-weight="600" fill="var(--t)">Stage 3: who depends on whose contract (arrows point at mf-exports)</text><g fill="none" stroke="var(--td)" stroke-width="1.25"><path d="M320 116V156H124V198" marker-end="url(#s3-arrow)"></path><path d="M440 116V156H636V198" marker-end="url(#s3-arrow)"></path><path d="M224 226H278" marker-end="url(#s3-arrow)"></path><path d="M480 360H636V256" marker-end="url(#s3-arrow)"></path></g><g><rect x="280" y="60" width="200" height="56" rx="8" fill="var(--accent)" fill-opacity="0.12" stroke="var(--accent)" stroke-width="2"></rect><text x="380" y="84" text-anchor="middle" font-weight="600" fill="var(--t)">Shop shell</text><text x="380" y="104" text-anchor="middle" font-size="11.5" fill="var(--td)">/ and 404 only</text></g><g><rect x="24" y="200" width="200" height="56" rx="8" fill="none" fill-opacity="1" stroke="var(--td)" stroke-width="1.25"></rect><text x="124" y="224" text-anchor="middle" font-weight="600" fill="var(--t)">Catalog zone</text><text x="124" y="244" text-anchor="middle" font-size="11.5" fill="var(--td)">/products/*</text></g><g><rect x="280" y="200" width="200" height="56" rx="8" fill="none" fill-opacity="1" stroke="var(--td)" stroke-width="1.25"></rect><text x="380" y="224" text-anchor="middle" font-weight="600" fill="var(--t)">Cart zone</text><text x="380" y="244" text-anchor="middle" font-size="11.5" fill="var(--td)">/cart/*</text></g><g><rect x="536" y="200" width="200" height="56" rx="8" fill="none" fill-opacity="1" stroke="var(--td)" stroke-width="1.25"></rect><text x="636" y="224" text-anchor="middle" font-weight="600" fill="var(--t)">Orders zone</text><text x="636" y="244" text-anchor="middle" font-size="11.5" fill="var(--td)">/orders/*</text></g><g><rect x="280" y="332" width="200" height="56" rx="8" fill="none" fill-opacity="1" stroke="var(--td)" stroke-width="1.25"></rect><text x="380" y="356" text-anchor="middle" font-weight="600" fill="var(--t)">Account zone</text><text x="380" y="376" text-anchor="middle" font-size="11.5" fill="var(--td)">/account/*</text></g><text x="200" y="146" text-anchor="middle" font-size="11.5" fill="var(--td)">product routes</text><text x="560" y="146" text-anchor="middle" font-size="11.5" fill="var(--td)">recent-orders API</text><text x="124" y="282" text-anchor="middle" font-size="11.5" fill="var(--td)">addToCart() and cart events</text><text x="560" y="350" text-anchor="middle" font-size="11.5" fill="var(--td)">order routes</text><g><rect x="24" y="404" width="712" height="40" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="380" y="429" text-anchor="middle" font-size="12" fill="var(--t)">Every zone renders the same header from @acme/ui, fed with the Cart contract&#x27;s cookie and event names</text></g></svg>
</div>
<figcaption>stage 3 · contract dependencies between five zones</figcaption>
</figure>

The diagram shows only contract dependencies; there are no code dependencies between zones at all. What changes, in order:

1. **Catalog zone.** Product listing and detail pages move to `apps/catalog` with `basePath: '/products'`. Its mf-exports publishes product routes (`productUrl(id)`) and the `Product` type. The "Add to cart" button now lives here and uses the Cart contract exactly as Shop did in Stage 2.
2. **Orders zone.** Order history moves from Account to `apps/orders` at `/orders`, with a small JSON API at `/orders/api/recent`. Its mf-exports publishes routes, the API path and the `OrderSummary` type.
3. **Retire the import exception.** Shop's home teaser now fetches `/orders/api/recent` through the contract instead of importing the module, so the exception is deleted from `mf.config.json`.
4. **Retire the export exception.** The badge becomes a generic `CartCountBadge` in `@acme/ui`. It takes a cookie name and an event name as props and knows nothing about carts. Each zone passes in the values from Cart's mf-exports. `CartBadge` leaves Cart's mf-exports and the exception goes with it.
5. **Delete the feature packages.** `packages/` now holds only common modules: `@acme/ui`, `@acme/utils` and `@acme/mf-registry`. That is the target shape: shared packages for things that are truly generic, zones for everything a team owns.
6. **Optional: Vercel.** `apps/shop/microfrontends.json` expresses the same routing table in Vercel's format. If you deploy on Vercel, swap the hand-written rewrites for `withMicrofrontends()` from `@vercel/microfrontends/next/config` and Vercel routes at the edge instead of through Shop.

### Stage summary

| Stage | Zones | Feature packages left | Exceptions | Hardest part |
| --- | --- | --- | --- | --- |
| 0 | none (2 separate apps) | catalog, cart, orders | n/a | Nothing enforces ownership |
| 1 | shop, account | catalog, cart, orders | 1 import | Base path and cross-zone links |
| 2 | shop, account, cart | catalog, orders | 1 import, 1 export | Replacing imports with a contract |
| 3 | shop, catalog, cart, account, orders | none | 0 | Moving shared UI to the design system |

## 7. Benefits, and the price you pay for them

The main benefit is organisational: each team can ship its part of the site on its own schedule without waiting for, or breaking, anyone else. The technical benefits follow from that.

| Benefit | What it means in practice |
| --- | --- |
| Independent deployments | The Cart team can release five times a day while Catalog releases weekly. A bad Cart release is rolled back without touching Catalog. |
| Smaller blast radius | A runtime error or a slow build in one zone does not take down or block the others. The shell still serves the home page if Orders is down. |
| Faster builds and CI | Each zone builds only its own pages. With Turborepo's cache and affected-graph, a change to Orders rebuilds and tests only Orders. |
| Clear ownership | Every URL and every line of code has exactly one owning team, visible in `mf.config.json` and enforced by CI. |
| Incremental modernisation | You can upgrade Next.js, React or a styling approach one zone at a time, or rewrite a legacy section behind the same URL (strangler fig). |
| Team scalability | New teams get a new zone instead of a slice of a crowded codebase. Onboarding means learning one zone plus the contracts. |
| Smaller client bundles per page | A visitor to `/products` downloads only the Catalog zone's JavaScript, never Account's. |

The costs are real, and a good senior engineer names them up front:

| Cost | Why it happens | How the zip mitigates it |
| --- | --- | --- |
| Cross-zone navigation is a full page load | Each zone is a separate app with its own bundle | Put the pages users hop between most inside one zone; keep the header light; Next.js prefetch still helps within a zone |
| Duplicate dependencies | Each zone bundles its own React and design system | Keep versions aligned with a single lockfile; browsers cache identical files only if hashes match, so do not rely on it |
| Consistency drift | Teams diverge in look, behaviour and versions | One design-system package, shared lint config, version alignment in CI |
| More moving parts | More deployments, environments, URLs and dashboards | One registry drives routing; one checker drives boundaries; Turborepo runs everything with one command |
| Harder end-to-end testing | A user journey spans several deployments | Contract tests per zone plus a small set of cross-zone E2E tests against the shell |

Rule of thumb: microfrontends pay off when you have **three or more teams** working on one product, or when a part of the product needs a release cadence or technology the rest cannot follow. For one or two teams, a well-structured monorepo with good module boundaries (Stage 0 plus the boundary checker) usually gives most of the benefit at a fraction of the cost.

## 8. What to consider before moving a module

Most failed microfrontend projects fail because the boundaries were drawn in the wrong place, not because of tooling. Run every candidate module through these four questions first.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 520" role="img" font-size="12.5"><defs><marker id="dt-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--td)"></path></marker></defs><text x="24" y="30" font-size="15" font-weight="600" fill="var(--t)">Should this module become a zone?</text><g fill="none" stroke="var(--td)" stroke-width="1.25"><path d="M240 112V154" marker-end="url(#dt-arrow)"></path><path d="M240 218V260" marker-end="url(#dt-arrow)"></path><path d="M240 324V366" marker-end="url(#dt-arrow)"></path><path d="M240 430V448" marker-end="url(#dt-arrow)"></path><path d="M350 80H438" marker-end="url(#dt-arrow)"></path><path d="M350 186H438" marker-end="url(#dt-arrow)"></path><path d="M350 292H438" marker-end="url(#dt-arrow)"></path><path d="M350 398H438" marker-end="url(#dt-arrow)"></path></g><g><polygon points="130,80 240,48 350,80 240,112" fill="none" stroke="var(--td)" stroke-width="1.25"></polygon><text x="240" y="84" text-anchor="middle" fill="var(--t)">One owning team?</text></g><g><polygon points="130,186 240,154 350,186 240,218" fill="none" stroke="var(--td)" stroke-width="1.25"></polygon><text x="240" y="190" text-anchor="middle" fill="var(--t)">Owns its own URLs?</text></g><g><polygon points="130,292 240,260 350,292 240,324" fill="none" stroke="var(--td)" stroke-width="1.25"></polygon><text x="240" y="296" text-anchor="middle" fill="var(--t)">Loosely coupled?</text></g><g><polygon points="130,398 240,366 350,398 240,430" fill="none" stroke="var(--td)" stroke-width="1.25"></polygon><text x="240" y="402" text-anchor="middle" fill="var(--t)">Own release pace?</text></g><g><rect x="440" y="56" width="296" height="48" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="588" y="84" text-anchor="middle" fill="var(--t)">Keep it a shared package</text></g><g><rect x="440" y="162" width="296" height="48" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="588" y="190" text-anchor="middle" fill="var(--t)">Package, or a widget inside a zone</text></g><g><rect x="440" y="268" width="296" height="48" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="588" y="296" text-anchor="middle" fill="var(--t)">Merge it into its neighbour&#x27;s zone</text></g><g><rect x="440" y="374" width="296" height="48" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="588" y="402" text-anchor="middle" fill="var(--t)">Not worth it yet: leave it in place</text></g><g><rect x="140" y="450" width="200" height="48" rx="8" fill="var(--accent)" fill-opacity="0.12" stroke="var(--accent)" stroke-width="2"></rect><text x="240" y="478" text-anchor="middle" font-weight="600" fill="var(--t)">Make it a zone</text></g><text x="394" y="72" text-anchor="middle" font-size="11.5" fill="var(--td)">no</text><text x="394" y="178" text-anchor="middle" font-size="11.5" fill="var(--td)">no</text><text x="394" y="284" text-anchor="middle" font-size="11.5" fill="var(--td)">no</text><text x="394" y="390" text-anchor="middle" font-size="11.5" fill="var(--td)">no</text><text x="252" y="138" font-size="11.5" fill="var(--td)">yes</text><text x="252" y="244" font-size="11.5" fill="var(--td)">yes</text><text x="252" y="350" font-size="11.5" fill="var(--td)">yes</text><text x="252" y="443" font-size="11.5" fill="var(--td)">yes</text></svg>
</div>
<figcaption>decision flow · 4 questions</figcaption>
</figure>

"Loosely coupled" means users rarely bounce between this module and its neighbours within a few seconds, and the module rarely needs another module's data synchronously. If users constantly hop between two sections, every hop becomes a full page load, so those sections belong in the same zone.

If the module passes, work through this checklist with the owning team before writing any code.

| Area | Question to answer | Red flag |
| --- | --- | --- |
| Ownership | Which team is on call for it? Who approves its contract changes? | "Everyone" or "nobody" |
| URL territory | Which path prefix will it own? Are there existing URLs to redirect? | Its pages are scattered across unrelated prefixes |
| Data and state | What state does it share with other pages, and how will it travel (cookie, API, URL)? | It needs another zone's React context or store |
| Contract | Can you write its `mf-exports` today in under 50 lines? | The contract needs components or hooks |
| Shared UI | Which parts of the design system does it use? Are they in `@acme/ui`? | It depends on another app's private components |
| Auth and session | Is the session cookie on the shared domain, and does every zone validate it the same way? | Each zone reimplements login |
| SEO | Will titles, canonical URLs, sitemaps and `robots.txt` still be correct under the new prefix? | Old URLs 404 without redirects |
| Performance | How many cross-zone hops does a typical journey add? What is the budget per hop? | The checkout funnel crosses three zones |
| Dependencies | Can it run on the same React and Next.js versions as the others? | It pins a different major version of React |
| Infrastructure | Where will it be deployed? Who owns its environment variables and secrets? | Its origin URL is hard-coded |
| Observability | Will its errors, logs and Web Vitals be tagged with the zone name? | Errors land in one shared, unlabelled bucket |
| Testing | Which contract tests prove it keeps its promises? Which E2E flows cross it? | Only manual testing through the shell |
| Rollback | Can you route traffic back to the old implementation in minutes? | Rollback requires a database migration |
| Team readiness | Does the team have the capacity to own a pipeline and on-call? | The team is one person |

Two more strategic questions are worth asking out loud. First, is the pain you are solving really about deployment coupling, or is it about code quality that better module boundaries would fix? Second, are you prepared for the long tail: every zone needs framework upgrades, security patches and monitoring forever.

## 9. How everything works, end to end

At runtime a Multi-Zones site is just HTTP: one origin in front, a table of path prefixes, and ordinary Next.js apps behind it. Once you can trace one request, you understand the whole system.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 476" role="img" font-size="12.5"><defs><marker id="sq-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--td)"></path></marker></defs><text x="24" y="30" font-size="15" font-weight="600" fill="var(--t)">What happens when a visitor opens acme.com/cart</text><g stroke="var(--border)" stroke-width="1.25" stroke-dasharray="4 4"><line x1="124" y1="88" x2="124" y2="452"></line><line x1="380" y1="88" x2="380" y2="452"></line><line x1="636" y1="88" x2="636" y2="452"></line></g><g><rect x="24" y="48" width="200" height="40" rx="8" fill="none" fill-opacity="1" stroke="var(--td)" stroke-width="1.25"></rect><text x="124" y="72" text-anchor="middle" font-weight="600" fill="var(--t)">Browser</text></g><g><rect x="280" y="48" width="200" height="40" rx="8" fill="none" fill-opacity="1" stroke="var(--td)" stroke-width="1.25"></rect><text x="380" y="72" text-anchor="middle" font-weight="600" fill="var(--t)">Shop zone (proxy)</text></g><g><rect x="536" y="48" width="200" height="40" rx="8" fill="var(--accent)" fill-opacity="0.12" stroke="var(--accent)" stroke-width="2"></rect><text x="636" y="72" text-anchor="middle" font-weight="600" fill="var(--t)">Cart zone</text></g><g fill="none" stroke="var(--td)" stroke-width="1.25"><path d="M124 124H378" marker-end="url(#sq-arrow)"></path><path d="M380 164H634" marker-end="url(#sq-arrow)"></path><path d="M636 204H382" marker-end="url(#sq-arrow)"></path><path d="M380 244H126" marker-end="url(#sq-arrow)"></path><path d="M124 300H378" marker-end="url(#sq-arrow)"></path><path d="M380 340H634" marker-end="url(#sq-arrow)"></path><path d="M636 380H126" marker-end="url(#sq-arrow)"></path></g><text x="252" y="116" text-anchor="middle" fill="var(--t)">1. GET /cart (cookie attached)</text><text x="508" y="156" text-anchor="middle" fill="var(--t)">2. rewrite: forward to Cart</text><text x="508" y="196" text-anchor="middle" fill="var(--t)">3. server-rendered HTML</text><text x="252" y="236" text-anchor="middle" fill="var(--t)">4. HTML, URL unchanged</text><text x="252" y="292" text-anchor="middle" fill="var(--t)">5. GET /cart/_next/static/*</text><text x="508" y="332" text-anchor="middle" fill="var(--t)">6. same rewrite, by prefix</text><text x="380" y="372" text-anchor="middle" fill="var(--t)">7. JS and CSS, returned through Shop</text><g><rect x="24" y="404" width="200" height="40" rx="8" fill="var(--code)" stroke="var(--td)" stroke-width="1.25"></rect><text x="124" y="428" text-anchor="middle" fill="var(--t)">8. hydrate Cart&#x27;s React</text></g></svg>
</div>
<figcaption>request lifecycle · 3 parties, 8 steps</figcaption>
</figure>

In production the proxy is often not Shop itself but a CDN, load balancer or Vercel's edge (with `@vercel/microfrontends`). The steps are identical; only the box doing step 2 changes.

### Routing

The registry maps prefixes to zones. Shop's `next.config` turns it into rewrites: `/cart` and `/cart/:path*` go to the Cart origin. Rewrites run on the server, so the browser never sees the Cart origin and the URL never changes. Anything no zone claims falls through to Shop, which is why Shop owns the site-wide 404 page.

### Static assets

Every zone's HTML references its own JavaScript and CSS. Because each child zone has a `basePath`, those files live at `/cart/_next/...`, `/products/_next/...` and so on, and the same prefix rewrite forwards them to the right zone (steps 5–7). Without a base path you would set a unique `assetPrefix` per zone and add a rewrite for it; `@vercel/microfrontends` generates such prefixes for you. Forgetting this is the number one cause of a blank page with 404s for `.js` files.

### Navigation

Inside a zone, `next/link` fetches only the data for the next page and swaps it in (soft navigation). A link to another zone must be a normal anchor: the browser requests a new document, the proxy routes it, and the new zone boots from scratch (hard navigation). `ZoneLink` in `@acme/ui` makes the choice automatically by checking the registry. `router.push()` to another zone has the same problem as `next/link`, so use `window.location.assign()` for programmatic cross-zone navigation.

### Shared state

React state does not cross zones. The zip uses three channels, from most to least durable:

- **Cookies** on the shared domain for small, server-readable state (the cart lines, the session). Exactly one zone writes each cookie; the others only read it through the owner's contract.
- **HTTP APIs** for anything larger or authoritative (`/orders/api/recent`). They are called through the same origin, so no CORS setup is needed.
- **Browser events** for instant in-page updates (`acme:cart-updated`). A `CustomEvent` on `window` reaches every component on the page; a `BroadcastChannel` would also reach other open tabs.

### Rendering and data fetching

Each zone is a full Next.js app, so it keeps every Next.js feature: Server Components, streaming, route handlers, caching and revalidation, `next/image`. Each zone fetches its own data from its own backend. Server Actions work within a zone; if a form posts to a zone through the proxy, add the public domain to that zone's `serverActions.allowedOrigins`.

### Authentication

Authenticate once and store the session in an HTTP-only cookie scoped to the shared domain. Every zone validates the same cookie with the same shared helper (in a real project, a package such as `@acme/auth`). Each zone can also run its own Next.js middleware (called `proxy.ts` since Next.js 16) to protect its routes.

### Local development

`pnpm dev` runs every zone with Turborepo. You browse through Shop on port 3000, exactly like production. Each zone also works on its own port for focused work. With `@vercel/microfrontends`, a local proxy lets you run one zone locally and send the others to their deployed versions, so nobody needs to run the whole site.

### Build and deploy

Each zone is its own deployable unit: its own build output, environment variables and pipeline. Turborepo decides what to rebuild from the dependency graph. The only coordination point is the registry: adding a zone means deploying the zone first, then deploying Shop with the new rewrite. Removing one goes in the opposite order.

## 10. What else you should know

These are the topics juniors usually discover the hard way, six months into a microfrontend project.

### Testing strategy

Test each zone as if the others did not exist, then test the seams. Unit and component tests stay inside the zone. **Contract tests** check that a zone keeps its promises: that `/orders/api/recent` returns the shape `OrderSummary` describes, and that `parseCartCookie` reads what the Cart zone writes. A **small** set of end-to-end tests (Playwright) runs through the shell against a preview of the whole site and covers only the journeys that cross zones, such as browse, add to cart, open cart. When testing one zone in isolation, mock the other zones at the HTTP level rather than installing their code.

### Versioning and dependency alignment

Keep one lockfile and one version of React and Next.js across all zones unless you have a strong reason. Zones are *allowed* to drift, but drift is expensive: two design-system versions on one site look like two different companies. A CI check that fails on mismatched major versions is cheap insurance. Change mf-exports like a public API: additive changes are safe, removals and renames need a deprecation period because consumers deploy on their own schedule.

### Failure handling

Decide what happens when a zone is down. The shell should return a friendly branded error page for failed proxy requests instead of a raw 502. Pages that call another zone's API (the Shop home teaser) must render without it: show the section as empty or hidden, never crash the page. This is the frontend equivalent of a circuit breaker.

### Observability

Tag every log line, error report and Web Vitals event with the zone name and release version. Most "the site is slow" reports turn out to be one zone. Add a response header such as `x-zone` in each app so you can see in the browser's network tab which zone answered.

### Performance budget

Measure the cost of a cross-zone hop (time to first byte through the proxy plus boot of the new zone) and set a budget for it. Keep the shared header tiny, preload fonts once, and consider `<link rel="prefetch">` for the most likely next zone. Avoid designing journeys that ping-pong between zones.

### Security

Only the proxy should be public; zone origins should accept traffic only from it (private network, firewall rule or a shared secret header). Content Security Policy must allow each zone's asset paths. Treat every contract input as untrusted: a cookie written by the Cart zone can still be edited by the user, so validate it when you parse it, as `parseCartCookie` does in the zip.

### Progressive rollout

Because routing is data, you can route by feature flag or percentage. `@vercel/microfrontends` supports flag-controlled path groups in `microfrontends.json`. Elsewhere, a rewrite condition on a cookie or header does the same. This is how you ship a rewritten zone to 5% of users first.

### Common pitfalls

| Symptom | Cause | Fix |
| --- | --- | --- |
| Page renders, then goes blank; 404s for `.js` files | Zone assets not under a unique prefix, or no rewrite for them | Use `basePath` or `assetPrefix`, and rewrite the prefix |
| Clicking a header link shows Shop's 404 | `next/link` used for a cross-zone link | Use `ZoneLink` or a plain anchor |
| Cart count differs between zones | Two zones write the same cookie | One owner per cookie; others read via the contract |
| Every small UI change needs five deploys | Components shared through mf-exports or a fat shared package | Keep contracts data-only; keep the design system stable and versioned |
| Server Action fails only in production | Request arrives through a different origin | Add the public domain to `serverActions.allowedOrigins` |
| Exception list keeps growing | Zone boundaries drawn around code, not around user journeys | Revisit the ownership map; merge chatty zones |

### Glossary

| Term | Meaning in this guide |
| --- | --- |
| Zone | A standalone Next.js app that owns a set of URL paths |
| Default app, shell | The zone that serves unclaimed paths and proxies the rest |
| Registry | The single table of zones, prefixes and origins (`@acme/mf-registry`) |
| mf-exports | A zone's public, data-only contract file |
| Import exception | Allow-listed, expiring permission to import past a boundary |
| Export exception | Allow-listed, expiring permission to export something the contract rules forbid |
| Hard navigation | Full document load; happens when crossing zones |
| Soft navigation | Client-side route change within one zone |
| Strangler fig | Replacing a system piece by piece behind the same URLs |

### Sources

- [Vercel microfrontends skill and `microfrontends.json` reference](https://github.com/vercel/microfrontends/pull/41/files)
- [Module Federation: Next.js support in maintenance mode (issue #3153)](https://github.com/module-federation/core/issues/3153)
- [Module Federation docs: Next.js, App Router not supported](https://module-federation.io/guide/framework/nextjs.html)
