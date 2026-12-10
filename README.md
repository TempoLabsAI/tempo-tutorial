# Havn — Tempo Tutorial Workspace

A fully built travel booking app (Airbnb-style, guest side) designed to show you what a mature Tempo workspace looks like.

## Where the demo PRDs & issues live (`demo-assets` branch)

> **`main` intentionally has no `demo-assets/` folder.** The seed PRDs and
> issues live on the dedicated permanent **[`demo-assets`](../../tree/demo-assets/demo-assets)**
> branch instead.
>
> During onboarding, Tempo fetches that branch and seeds its
> `demo-assets/{prds,issues}` into the cloud (the Docs and Issues tabs) — so
> the agent working in your cloned workspace sees them as real cloud
> docs/issues, **not** as duplicate markdown files sitting in the repo (which
> previously confused the agent). Nothing needs to be auto-deleted from your
> clone because `main` never carried them.
>
> To browse the raw seed markdown, check out the `demo-assets` branch.

## Start here

After onboarding, open the **[Start here] Welcome** doc in the Docs tab (seeded
from `demo-assets/prds/tutorial/01-welcome.md`), or pin the **[Start here]
Welcome** ticket on the kanban board.

## What's in this workspace

| Surface | Count | Location |
|---|---|---|
| PRDs | 15 | `demo-assets/prds/` (on the `demo-assets` branch) |
| Issues | 8 | `demo-assets/issues/` (on the `demo-assets` branch) |
| Canvases | 14+ | `tempo/designs/canvases/` |
| Pages | 7 | `src/pages/` |
| Design system | 14 components | `src/design-system/` |

## Running the app

```bash
npm install
npm run dev
# → http://localhost:5173
```

### This project uses npm, on purpose

Tempo opens this project for every new user, and Tempo ships its own copy of
npm but not pnpm, yarn or bun. Many new users have none of those installed, so
any other package manager breaks the first canvas they see.

Keep it on npm:

- Lockfiles are `package-lock.json` and `tempo/package-lock.json`. Do not add
  `pnpm-lock.yaml`, `yarn.lock` or a bun lockfile.
- Do not add a `packageManager` field to either `package.json`.
- `scripts.install` in `tempo/tempo.config.json` must use npm.

The `npm only` check in `.github/workflows/npm-only.yml` fails a change that
breaks any of these, and installs the project with npm alone on Linux, macOS
and Windows, with npm 10 and npm 11.

When dependencies change, regenerate both lockfiles with npm 10
(`npx npm@10 install` in the project root and in `tempo/`, after deleting
`node_modules` and the lockfile). npm 11 accepts a lockfile npm 10 wrote
unchanged; the reverse is not true.

### Keeping tempo-sdk current

Both `package.json` and `tempo/package.json` ask for `"tempo-sdk": "latest"`,
and both lockfiles pin the exact version npm's `latest` tag points at. Tempo
checks this when it opens the project. If the spec says anything other than
`latest`, or the locked version is older than npm's `latest`, Tempo rewrites
the files and runs extra installs on the user's first open, leaving their
fresh clone with changes they did not make.

So whenever a new tempo-sdk is published, move both lockfiles to it. Keep
`"tempo-sdk": "latest"` in both `package.json` files exactly as it is. Write
the lockfiles with npm 10, in a fresh clone (no `node_modules` folders; a
lockfile written over an existing `node_modules` can lose other platforms'
packages):

```bash
npm view tempo-sdk dist-tags.latest
npx --yes npm@10 update tempo-sdk --package-lock-only --ignore-scripts --prefer-online
(cd tempo && npx --yes npm@10 update tempo-sdk --package-lock-only --ignore-scripts --prefer-online)
```

npm prints "up to date" even when it changed the lockfile. Check the result
instead: both commands below must print the version from the first line.

```bash
node -p "require('./package-lock.json').packages['node_modules/tempo-sdk'].version"
node -p "require('./tempo/package-lock.json').packages['node_modules/tempo-sdk'].version"
```

`git diff` should show only the `version`, `resolved` and `integrity` of
`node_modules/tempo-sdk` in each lockfile (plus that package's own
dependencies, if the new release changed them).

Then confirm an install changes nothing, once with npm 10 and once with npm
11, from a clean checkout of your change. This is what the `npm only` check
runs:

```bash
node .github/scripts/check-npm-only.mjs
npm ci && (cd tempo && npm ci)
npm install && (cd tempo && npm install)
git diff --exit-code -- package-lock.json tempo/package-lock.json
npx vite build
```

Use `npx --yes npm@10 ...` and `npx --yes npm@11 ...` for the install lines
if your default npm is something else. Avoid npm 11.6.1 and 11.6.2 (bundled
with Node 24.10 to 24.13): they rewrite these lockfiles on install.

## Routes

| Route | Page |
|---|---|
| `/` | Homepage — hero + featured listings |
| `/search` | Search results with filter chips |
| `/listing/:id` | Listing detail + booking widget |
| `/trips` | Your trips (upcoming + past) |
| `/trips/:id` | Trip itinerary + cancellation flow |
| `/messages` | Messaging inbox + thread view |
| `/wishlists` | Saved listings |

## Design system

All components are in `src/design-system/`. The canvases in `designs/pages/` import from the same files — so editing a component in code updates the canvas storyboards immediately.

### Tokens (`src/design-system/`)

| Token | Value | Usage |
|---|---|---|
| `--ink` | `#1a1815` | Primary text, dark backgrounds |
| `--paper` | `#f7f3ee` | Background, light surfaces |
| `--terracotta` | `#c75d3f` | Accent, primary buttons, hearts |
| `--moss` | `#5c6f4a` | Success, positive refund amounts |
| `--stone` | `#b8afa3` | Secondary text, muted UI |

### Fonts

- **Display:** Fraunces (variable serif, italic, warm) — headlines, hero text
- **Body:** Geist (clean modernist sans) — all UI copy
- **Mono:** Geist Mono — confirmation codes, inline code

## PRD structure

```
demo-assets/prds/
├── tutorial/       # 3 tutorial PRDs (start here)
├── discover/       # Parent + 3 children (search, map, wishlists)
├── book/           # Parent + 3 children (listing, booking, reviews)
└── trips/          # Parent + 3 children (itinerary, messaging, cancellation)
```

## Issue states

| # | Title | Status | Linked PRD | Linked Canvas |
|---|---|---|---|---|
| 1 | [Tutorial] Welcome | Pinned | Tutorial PRDs | Start here |
| 2 | [Tutorial] Edit a component | Pinned | How everything links | Design system |
| 3 | Add price range filter | In Progress | Search & filters | Search experience |
| 4 | Booking confirmation modal | In Review | Booking widget | Listing detail |
| 5 | Add map view | Todo | Map view | *(design pending)* |
| 6 | Refresh messaging inbox | In Design | *(spec WIP)* | Messaging |
| 7 | Wishlist heart animation | Done | Wishlists | Wishlists |
| 8 | Bug: itinerary mobile overflow | Todo (Bug) | Trip itinerary + Cancellation | Trip itinerary |

## Canvases

Open any canvas in Tempo to see storyboards rendered live from the source code.

| Canvas | What's in it |
|---|---|
| Start here | Tour of the workspace — sample storyboards from each area |
| Design system | All primitives and components; great for the "edit a component" tutorial |
| Search experience | List view, filter chip states, search bar variants |
| Listing detail | Full listing, booking modal, mobile bottom bar |
| Trip itinerary | Trips list, booking cards, itinerary, cancellation flow |
| Messaging | Inbox (unread/read), thread view, mobile |
| Wishlists | Grid, empty state, heart button states |

## Tech stack

- **React 18** + **TypeScript** + **Vite**
- **Tailwind CSS** with custom design tokens
- **Radix UI** (Dialog, Popover, Tabs — accessible primitives)
- **Motion** (Framer Motion v11) — animations, spring physics
- **Lucide** — icons
- **React Router v6** — routing
- **Recharts** — price histogram (filter chip)

## Sample data

- 8 listings across 7 countries (`src/data/listings.ts`)
- 4 trips in mixed states (`src/data/trips.ts`)
- 3 conversations with sample messages (`src/data/messages.ts`)
# Prebuilt canvas libraries

`tempo/prebuilt/` contains portable ES modules for the tutorial's libraries.
Tempo can use them to show and edit the canvases while the ordinary npm install
runs in the background. Tutorial source files remain live; they are never bundled
here. Older Tempo releases ignore this directory.

Run `npm ci` in both the root and `tempo/`, then `npm run prebuilt:generate` after
changing library dependencies. `npm run prebuilt:check` verifies the committed
files. Every pull request runs `npm run prebuilt:generate` and commits the result
(see `CLAUDE.md`); PR checks on Linux, macOS and Windows fail when the committed
files are out of date, and `main` is checked again after each push. Nothing pushes
to `main` automatically. The manifest records only
bundled packages, so an SDK-only update does not invalidate the libraries. The
matching SDK and canvas build tools come from Tempo. npm install remains the
source of truth for running the app and project commands.


The manifest also pins `tempo/vite.config.ts`; a user-edited host config uses the
ordinary installed host. Source checks reject libraries and subpaths missing
from the committed bundle. Generated files are marked for GitHub and excluded
from agent code search; Tailwind explicitly excludes their directory.
