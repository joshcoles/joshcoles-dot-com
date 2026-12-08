# joshcoles.com

Josh Coles's personal site: a static Next.js site hosted on Firebase. It has two pages (home and
`/work`), a custom 404, and nothing else that runs on a server.

If you're coming back to this after a while, read [Coming back to it](#coming-back-to-it) first.

## Quick start

Needs Node 22+ and npm. Deploying also needs the Firebase CLI (`npm i -g firebase-tools`).

```sh
npm install
npm run dev          # http://localhost:3000, with hot reload
```

To see exactly what will be deployed:

```sh
npm run build        # writes the static site to out/
npx serve out        # serves out/ like Firebase would
```

## Scripts

| Script              | What it does                                                           |
| ------------------- | ---------------------------------------------------------------------- |
| `npm run dev`       | Dev server with hot reload.                                            |
| `npm run build`     | Static export to `out/`, then runs `postbuild` (see Known quirks).     |
| `npm run lint`      | ESLint.                                                                |
| `npm run typecheck` | TypeScript, no output.                                                 |
| `npm run format`    | Prettier over the repo (tabs, single quotes, sorted Tailwind classes). |

Run `npm run typecheck && npm run lint && npm run build` before deploying.

## Stack

- **Next.js 16** (App Router) with `output: 'export'`: every page is pre-rendered to plain HTML at
  build time. No server, no API routes, no request-time data.
- **React 19**, **TypeScript**, **Tailwind CSS 4** (configured in CSS, not a config file).
- **Firebase Hosting** (project `portfolio-site-5672a`) serves `out/`.
- **DM Sans** from `next/font/google`.

This Next version postdates most tutorials and AI training data. The docs that match the
installed version are in `node_modules/next/dist/docs/`: check there before reaching for a pattern
from memory. `AGENTS.md` says the same for AI agents.

## Where things live

```
src/
  content/
    site.ts        ← ALL copy, links, image paths and the analytics ID. Edit this to change text.
    types.ts       ← the shape of site.ts
  app/             ← routes and Next.js file conventions
    layout.tsx       header, footer, fonts, page metadata, analytics
    page.tsx         home page: stacks the sections below
    work/page.tsx    /work
    not-found.tsx    404 page (exported as out/404.html)
    sitemap.ts       /sitemap.xml (list of routes is in here)
    robots.ts        /robots.txt
    opengraph-image.tsx  the share card for LinkedIn, Slack etc. (built to out/opengraph-image)
    icon.svg, favicon.ico, apple-icon.png  browser and home-screen icons
    globals.css      Tailwind import and the colour tokens (@theme)
  components/
    sections/      one file per home page section (Hero, RightNow, ThingsIDo...)
    layout/        Header, MobileMenu, Footer, Analytics, ServiceWorkerCleanup
    ui/            small shared pieces (Button, Container, ImageFrame, Pill...)
public/
  images/          optimized photos used on the site (served as-is)
  service-worker.js  kill switch for the old site's service worker (see Known quirks)
assets/            files used only at build time (the share card photo)
photos-raw/        original photos, full size. Git-ignored; keep your own backup.
scripts/           build helpers
```

## Common changes

### Edit text

Everything a visitor reads is in `src/content/site.ts`, including the 404 page. Components only
handle layout. Change the text, run `npm run dev` and check it.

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

3. In `site.ts`, set the slot's `src` to `/images/NAME.webp` and write a real `alt`: what the
   photo shows, for people using screen readers. If the crop cuts off the subject, set
   `position` (CSS `object-position`, e.g. `'60% 40%'`) to move the focus.

A slot without `src` shows a dashed placeholder naming the shot it wants.

Browsers cache files in `/images/` for a week. If you replace a photo but keep its file name,
returning visitors may see the old one for up to a week; give the new file a new name if that
matters.

### Add a page

Create `src/app/<name>/page.tsx` with a `metadata` export, then add the route to the list in
`src/app/sitemap.ts`, and add a nav link in `site.ts` if it needs one.

### Change the share card

Edit `src/app/opengraph-image.tsx` (JSX with inline styles, rendered to a PNG at build time). The
photo is `assets/og-photo.jpg`, 460×630. To preview it, build and open `out/opengraph-image`.
LinkedIn caches cards: after deploying, re-scrape with the
[LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/).

### Colours and fonts

Colour tokens are in the `@theme` block of `src/app/globals.css` (`canvas`, `surface`, `ember`,
`line`, `accent`, `label`, `cream`, `sand`, `linen`) and are used as Tailwind classes such as
`bg-surface` and `text-cream`. The icon and share card hard-code the same hex values.

## Deploying

Log in once with `firebase login` (as the Google account that owns `portfolio-site-5672a`).

**Preview** (a private, unguessable URL; doesn't touch joshcoles.com):

```sh
npm run build
firebase hosting:channel:deploy v3-preview --expires 30d
```

Re-running with the same channel name updates the same URL. List channels with
`firebase hosting:channel:list`.

**Live:**

```sh
npm run build
firebase deploy --only hosting
```

Roll back from the Firebase console (Hosting → release history) if something goes wrong.

Hosting config is in `firebase.json`: clean URLs (`/work`, not `/work.html`), no trailing
slashes, a header that serves the extensionless share card as a PNG, and cache headers: a year
for `/_next/static/` (file names change on every build) and a week for `/images/`. Firebase serves
`out/404.html` for unknown paths automatically.

## Analytics

Google Analytics 4, using the measurement ID in `site.ts` (`meta.analyticsId`). `src/components/layout/Analytics.tsx` loads gtag.js directly rather than
the Firebase SDK, and **only on joshcoles.com**, so local dev and preview channels don't
pollute the numbers. Reports are in the Firebase console (Analytics) or at
[analytics.google.com](https://analytics.google.com). Remove the ID to turn analytics off.

## Known quirks

- **Windows export bug (`scripts/fix-export-segments.mjs`).** On Windows, Next 16.5 writes the
  /work prefetch file into a folder instead of a dotted filename, which caused a 404 in the
  browser console. `postbuild` renames the files after every build. Once Next fixes it, the
  script finds nothing to do and can be deleted (check that no `__next.*` folders appear in
  `out/` after a Windows build).
- **Static export limits.** `cacheComponents` and `partialPrefetching` are switched off in
  `next.config.ts` because export doesn't support them yet. Images aren't optimized at request
  time (`images.unoptimized`), which is why photos are resized by hand.
- **Old service worker.** The previous site (Create React App) registered a service worker that
  could keep serving the old site to returning visitors. `public/service-worker.js` replaces it
  with one that clears caches and removes itself, and `ServiceWorkerCleanup.tsx` unregisters any
  leftovers. Both can go about a year after launch.
- **Node warning.** `next build` prints "Importing JSON modules is an experimental feature".
  It comes from Node and is harmless.

## Coming back to it

1. `git pull` and `npm install`.
2. Check whether Next has a new major version (`npm outdated`). If you upgrade, read the upgrade
   guide in `node_modules/next/dist/docs/` and rebuild. The static-export settings in
   `next.config.ts` and the Windows quirk above are the things most likely to change.
3. `npm run dev` and look at the site. The "Right now" section in `site.ts` is the part most
   likely to be stale; update it and its "Updated" date.
4. Deploy to a preview channel, check it on your phone, then deploy live.

## History and plans

- `v2-final` (git tag) is the last version of the old React site (`git checkout v2-final` to
  look at it). `v3.0` is the launch of this one.
- Planned: move the content in `site.ts` into Postgres (on Neon) and add a sign-in-protected
  `/admin` page to edit it (so "Right now" can be updated from a phone). The plan, its progress
  and the decisions behind it are in [`ROADMAP.md`](ROADMAP.md). `site.ts` and `types.ts` are
  shaped so components won't need to change much when that happens.
- Working on this with Claude Code: `CLAUDE.md` has the rules and the facts that matter, and
  `.claude/skills/` holds the commit and handoff skills, so sessions on any device behave the same.
