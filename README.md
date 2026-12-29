# joshcoles.com

Josh Coles's personal site: a Next.js app on Firebase App Hosting. It has two pages (home and
`/work`) and a custom 404. The content is in Postgres on Neon, and pages are prerendered from it.
There's a sign-in-protected `/admin` to edit all of its text. Photo uploads come next (see
[`ROADMAP.md`](ROADMAP.md)).

If you're coming back to this after a while, read [Coming back to it](#coming-back-to-it) first.

## Quick start

Needs Node 24 and npm. The Firebase CLI (`npm i -g firebase-tools`) is only needed for managing
App Hosting from the terminal; deploys happen on push.

The site needs a database to run or build. `neon checkout <branch>` points `.env.local` at one (see
[Database](#database)).

```sh
npm install
npm run dev          # http://localhost:3000, with hot reload
```

To see exactly what will be deployed:

```sh
npm run build        # production build in .next/
npm start            # serves it at http://localhost:3000, as App Hosting would
```

## Scripts

| Script                 | What it does                                                             |
| ---------------------- | ------------------------------------------------------------------------ |
| `npm run dev`          | Dev server with hot reload.                                              |
| `npm run auth`         | Runs a local stand-in for Google sign-in (see [Admin](#admin)).          |
| `npm run build`        | Production build. Its route table shows which pages are prerendered (○). |
| `npm start`            | Serves the last build.                                                   |
| `npm run lint`         | ESLint.                                                                  |
| `npm run typecheck`    | Generates route types (`next typegen`), then runs TypeScript, no output. |
| `npm run db:migrate`   | Applies new database migrations (see [Database](#database)).             |
| `npm run db:check`     | Compares the database with `site.ts`. Changes nothing.                   |
| `npm run test:e2e`     | Browser tests (see [Tests](#tests)).                                     |
| `npm run format`       | Prettier over the repo (tabs, single quotes, sorted Tailwind classes).   |
| `npm run format:check` | Prettier without writing, as CI runs it.                                 |

CI (`.github/workflows/ci.yml`) runs the format check, lint, typecheck and build on every push
and pull request. It sets up a Postgres of its own first, which also tests the migrations, the seed
and the queries.

## Stack

- **Next.js 16** (App Router) with Cache Components (`cacheComponents`): pages are prerendered at
  build time and served by a Next.js server. Anything that reads the current time (the sitemap,
  the footer's year, the share card's files) is wrapped in `'use cache'` so it doesn't force a
  page to render on every request.
- **React 19**, **TypeScript**, **Tailwind CSS 4** (configured in CSS, not a config file).
- **Firebase App Hosting** (project `portfolio-site-5672a`, region `us-east4`) builds and runs
  the site from `main`. Instance settings are in `apphosting.yaml`.
- **DM Sans** from `next/font/google`.

This Next version postdates most tutorials and AI training data. The docs that match the
installed version are in `node_modules/next/dist/docs/`: check there before reaching for a pattern
from memory. `AGENTS.md` says the same for AI agents.

## Where things live

```
src/
  content/
    getSite.ts     ← reads all content from Postgres, cached. Components call this.
    types.ts       ← the shape of the content
    schemas.ts     checks the JSON in the `sections` table
    site.ts        starting content for a new database. The live site doesn't read it.
  auth/            sign-in, the session cookie, and who counts as an admin
  proxy.ts         sends signed-out visitors from /admin to the sign-in page
  admin/           what each form edits, and the rules for its fields
  instrumentation.ts  runs once when a server starts
  db/
    queries.ts     every query the public site makes, turning rows into the types above
    sections.ts    reads and saves any section for the admin
    contentChanges.ts  notices content changed elsewhere
    pool.ts        the shared connection pool
  app/             ← routes and Next.js file conventions
    layout.tsx       fonts and page metadata
    (site)/          the public pages, inside the header and footer
      page.tsx         home page: stacks the sections below
      work/page.tsx    /work
    admin/           /admin and /admin/sign-in, with their own layout
    not-found.tsx    404 page
    sitemap.ts       /sitemap.xml (list of routes is in here)
    robots.ts        /robots.txt
    opengraph-image.tsx  the share card for LinkedIn, Slack etc. (/opengraph-image)
    icon.svg, favicon.ico, apple-icon.png  browser and home-screen icons
    globals.css      Tailwind import and the colour tokens (@theme)
  components/
    sections/      one file per home page section (Hero, RightNow, ThingsIDo...)
    layout/        Header, MobileMenu, Footer, Analytics, ServiceWorkerCleanup
    ui/            small shared pieces (Button, Container, ImageFrame, Pill...)
public/
  images/          optimized photos used on the site (served as-is)
  service-worker.js  kill switch for the old site's service worker (see Known quirks)
e2e/               browser tests
db/
  migrations/      numbered .sql files, applied in order
  migrate.mts      the runner behind `npm run db:migrate`
  seed.mts         loads site.ts into an empty database (`npm run db:seed`)
  connect.mts      connection and production guard shared by both
assets/            files read on the server, not served directly (the share card photo)
photos-raw/        original photos, full size. Git-ignored; keep your own backup.
.github/workflows/ CI
```

## Common changes

### Edit text

Everything a visitor reads is in the database, including the 404 page. Edit it at `/admin`. Changes
show up within a minute or two (see
[How a change reaches visitors](#how-a-change-reaches-visitors)).

SQL works too, in the Neon console's **SQL Editor** with the `production` branch selected. An
apostrophe inside SQL text is typed twice: `'I''m'`.

### Add or swap a photo

1. Put the original in `photos-raw/` (ignored by git, so originals stay private and the repo stays
   small).
2. Make a web copy in `public/images/`: WebP, about twice the widest size it displays at (1,100 px
   wide for the "Things I do" tiles, 880 px for the hero, 800 px for the small photos), with
   metadata stripped. Images aren't resized at request time, so a bigger file is just wasted
   download. Phone photos carry the GPS location they were taken at, and that must not
   be published. `sharp` is already installed with Next:

    ```sh
    node -e "require('sharp')('photos-raw/NAME.jpg').rotate().resize({width:1100,withoutEnlargement:true}).webp({quality:70}).toFile('public/images/NAME.webp')"
    ```

    `.rotate()` applies the phone's orientation, and sharp drops EXIF and GPS data by default.

3. Merge and deploy the file, then update the photo's row in the `media` table: `src` is
   `/images/NAME.webp`, and `alt` says what the photo shows, for people using screen readers. If the
   crop cuts off the subject, set `position` (CSS `object-position`, e.g. `60% 40%`) to move the
   focus.

A spot whose `media_id` is null shows a dashed placeholder naming the shot it wants.

Browsers cache files in `/images/` for a week. If you replace a photo but keep its file name,
returning visitors may see the old one for up to a week; give the new file a new name if that
matters.

### Add a page

Create `src/app/(site)/<name>/page.tsx` with a `metadata` export, then add the route to the list in
`src/app/sitemap.ts`, and add a row to the `links` table if it needs a nav link.

### Add a field to an admin form

Every form is made from the descriptions in `src/admin/sections.ts`: the inputs, the checks and the SQL
that saves it. Add the field to `types.ts` and `queries.ts` (and `schemas.ts` if it lives in the
section's JSON), then add one entry to the section's list of fields.

If the site needs the field, add it to existing databases in a migration, and run that before
deploying the code.

### Change the share card

Edit `src/app/opengraph-image.tsx` (JSX with inline styles, rendered to a PNG at build time). The
photo is `assets/og-photo.jpg`, 460×630. To preview it, run `npm run dev` and open
`/opengraph-image`.
LinkedIn caches cards: after deploying, re-scrape with the
[LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/).

### Colours and fonts

Colour tokens are in the `@theme` block of `src/app/globals.css` (`canvas`, `surface`, `ember`,
`line`, `accent`, `label`, `cream`, `sand`, `linen`) and are used as Tailwind classes such as
`bg-surface` and `text-cream`. The icon and share card hard-code the same hex values.

## Deploying

**Live:** merge to `main`. The App Hosting backend `joshcoles-com` (region `us-east4`) builds
and deploys it; watch progress in the Firebase console under App Hosting. Roll back from the
same page by choosing an earlier rollout. Its own address is
https://joshcoles-com--portfolio-site-5672a.us-east4.hosted.app/.

**Instance settings** are in `apphosting.yaml`: scale to zero, at most two instances.

**Headers:** Next sets a year-long cache on `/_next/static/` (file names change on every build).
`next.config.ts` adds a week-long cache for `/images/`.

**Domain:** joshcoles.com and `www` are connected to the App Hosting backend. The project's
original static Firebase Hosting site is retired. Firebase doesn't allow deleting a project's default
Hosting site, so it stays listed in the console but shouldn't be deployed to.

## Database

Postgres on Neon. `getSite()` reads everything in one go and caches it for an hour, so visitors never
wait for the database, and the site stays up if the database is down. A build does need it: if it
can't be reached, the build fails and the previous version stays live.

On App Hosting, `DATABASE_URL` comes from the `database-url` secret (`apphosting.yaml`).

To change the schema, add the next numbered file to `db/migrations/` (`0002_add_something.sql`).
Never edit one that has been applied: the runner notices and stops. Try it on a throwaway branch
before production:

```sh
neon checkout schema-test --create      # new branch; points .env.local at it
npm run db:status                       # which branch, what's pending; changes nothing
npm run db:migrate
neon checkout production                # points .env.local back
npm run db:migrate:production           # the only command that touches production
```

New branches delete themselves after 7 days (`neon.ts`).

`npm run db:seed` loads `site.ts` into an empty database (`db:seed:production` for production). It
stops if any table already has content, so it can't overwrite edits.

### How a change reaches visitors

Pages are saved copies, kept in three places, and each finds out about a change its own way:

1. **The server that handled the save** clears its copy right away (`updateTag`).
2. **Any other server** checks the `content_changes` table when it starts and every 30 seconds after.
   Triggers update that table whenever content changes, so this covers SQL too.
3. **App Hosting's CDN** can't be told, so it keeps a page for only a minute (`next.config.ts`). After
   that it may hand out the old page once while it fetches the new one, but never one more than a day
   old.

If the second part ever broke, servers would still refresh within the hour.

## Tests

`npm run test:e2e` uses the site in Chrome with [Playwright](https://playwright.dev): the public pages,
who can get into the admin, and every form. CI runs them on every push and pull request. When one
fails there, its recording is attached to the run as `playwright-report`.

- `e2e/sections.spec.ts` goes through every section in `src/admin/sections.ts`, so a new one is covered
  as soon as it's described.
- They need Chrome and a Postgres on the same machine, and **delete everything in it**. They refuse to
  run on Neon. With Docker:

    ```sh
    docker run --rm -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:18
    npm run test:e2e
    ```

- Stop `npm run dev` first. Next only runs one dev server per project.
- They don't cover Google's sign-in window or the CDN, which only exist for real on the live site.

## Admin

`/admin` is for the Google accounts listed in `src/auth/admins.ts`. Firebase Auth handles the Google
sign-in, then the server swaps it for a five-day session cookie. Every admin page and Server Action
starts with `requireAdmin()`, which checks the session again: that's the lock. `proxy.ts` and the
layouts only make things tidy.

Locally, sign-in uses Firebase's emulator, so there are no keys to set up. In a second terminal:

```sh
npm run auth         # needs the Firebase CLI
```

Then open http://localhost:3000/admin, choose **Add new account**, and use an address from
`admins.ts`. It's a made-up account that only exists in the emulator.

In production, Google must be on in the Firebase console (Authentication → Sign-in method), and
the site's domain listed under Authentication → Settings → Authorized domains.

## Analytics

Google Analytics 4, using the measurement ID in the `meta` section (`analyticsId`). `src/components/layout/Analytics.tsx` loads gtag.js directly rather than
the Firebase SDK, and **only on joshcoles.com**, so local dev and preview channels don't
pollute the numbers. Reports are in the Firebase console (Analytics) or at
[analytics.google.com](https://analytics.google.com). Remove the ID to turn analytics off.

## Known quirks

- **Images aren't optimized at request time** (`images.unoptimized`), which is why photos are
  resized by hand. The upload pipeline in Phase 5 of the roadmap replaces this.
- **Old service worker.** The previous site (Create React App) registered a service worker that
  could keep serving the old site to returning visitors. `public/service-worker.js` replaces it
  with one that clears caches and removes itself, and `ServiceWorkerCleanup.tsx` unregisters any
  leftovers. Both can go about a year after launch.
- **Node warning.** `next build` prints "Importing JSON modules is an experimental feature".
  It comes from Node and is harmless.

## Coming back to it

1. `git pull` and `npm install`.
2. Check whether Next has a new major version (`npm outdated`). If you upgrade, read the upgrade
   guide in `node_modules/next/dist/docs/` and rebuild. The Cache Components settings in
   `next.config.ts` are the things most likely to change.
3. `npm run dev` and look at the site. The "Right now" section is the part most likely to be
   stale.
4. Push a branch, open a pull request, let CI pass, then merge to deploy.

## History and plans

- `v2-final` (git tag) is the last version of the old React site (`git checkout v2-final` to
  look at it). `v3.0` is the launch of this one.
- Planned: a sign-in-protected `/admin` page to edit the content, so "Right now" can be updated from
  a phone. The plan, its progress and the decisions behind it are in [`ROADMAP.md`](ROADMAP.md).
- Working on this with Claude Code: `CLAUDE.md` has the rules and the facts that matter, and
  `.claude/skills/` holds the commit and handoff skills, so sessions on any device behave the same.
