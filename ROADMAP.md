# Roadmap: from static site to web app

Goal: turn joshcoles.com from a static export into a full-stack Next.js app with a Postgres
database and a self-built admin panel. The admin lets copy, images and files (like the résumé
PDF) be changed without a code deploy. It's also a deliberate learning project, so it should
look well built to someone reading the code.

## Now

_The handoff between sessions and devices. The `handoff` skill rewrites it at the end of each
session._

- **Branch:** `test/browser` (PR open): permanent browser tests, run by CI.
- **Last done (2026-12-29):** all of the site's text can be edited at `/admin` (PR #14). Wrote the browser
  tests, and checked that they fail when the sign-in check, the conflict check or the list handling
  is broken.
- **Next:** merge it, then Phase 5, uploads, on a branch named `admin/uploads`: photos, the résumé PDF,
  and adding and deleting "Things I do" tiles.
- **Waiting on Josh:** "Require status checks" in the `main` branch rule, for both `check` and
  `browser`.

## Stack

| Layer            | Choice                                     | Notes                                                                                       |
| ---------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Framework        | Next.js 16 (App Router), no static export  | Server Components read data; Server Actions write it. No separate API server.               |
| Hosting          | Firebase App Hosting                       | Same Firebase project (`portfolio-site-5672a`). Cloud Run underneath. Needs the Blaze plan. |
| Database         | Postgres on Neon                           | Serverless, scales to zero. Database branches for dev and testing.                          |
| Queries          | `pg` (node-postgres) with a pool           | Hand-written SQL, no ORM. Parameterized queries only. App Hosting is a long-running server. |
| Migrations       | Plain `.sql` files + a small runner        | Numbered files in `db/migrations/`, applied in order, tracked in `schema_migrations`.       |
| Neon config      | `neon.ts`, `@neon/config`, `@neon/env`     | Neon project settings in code; `@neon/env` checks the connection strings at startup.        |
| Auth             | Firebase Auth                              | Google sign-in, admin access limited to one allowlisted account.                            |
| File storage     | Cloud Storage for Firebase                 | Uploads go straight from the browser using signed URLs.                                     |
| Image processing | sharp                                      | Resize to WebP and strip EXIF (GPS!) on upload.                                             |
| Validation       | Zod                                        | One schema per form, shared by the client form and the Server Action.                       |
| Testing          | Vitest (unit), Playwright (end-to-end)     |                                                                                             |
| CI               | GitHub Actions                             | Lint, typecheck, test and build on every push.                                              |
| Secrets          | Cloud Secret Manager via `apphosting.yaml` | `DATABASE_URL` and the like never live in the repo.                                         |

## Principles

- **The site never breaks between phases.** Each phase ends with the live site looking the same
  (or better) and deployable.
- **Components don't change shape.** UI components already read only from the types in
  `src/content/types.ts`. The data source changes underneath them; the components stay the same.
- **Public pages stay static-fast.** Pages are cached with `'use cache'` and `cacheTag`. Admin
  saves call `updateTag`, so a change appears immediately without rebuilding the site (see the catch
  in Phase 4).
- **Check auth in every Server Action.** `proxy.ts` (Next 16's name for middleware) redirects
  signed-out visitors away from `/admin`, but each action verifies the session itself too.
  The Next docs warn that proxy alone isn't enough.
- **SQL lives in one place.** Every query is in `src/db/`, written as plain parameterized SQL
  (never built by joining strings). Each query function maps rows to the types in `types.ts`
  itself, so the rest of the app never sees a raw row.
- **Check the installed Next docs first.** Next 16 postdates most tutorials:
  `node_modules/next/dist/docs/`.

## Phase 0: Prep (Josh, about 30 minutes)

Things only the account owner can do:

- [x] Upgrade the Firebase project to the Blaze (pay-as-you-go) plan and set a budget alert.
      Done: `portfolio-site` is on Blaze. A $5/month budget on the whole billing account emails
      at 50%, 90% and 100% (alerts only; it doesn't stop charges).
- [x] Create a Neon account and a project. Done 2026-12-08: project "portfolio-site"
      (`purple-meadow-73313520`), AWS US East (Ohio) `aws-us-east-2`, Postgres 18. Linked with
      `neon init` (connection strings in `.env.local`, `.neon` git-ignored).
- [x] Turn on branch protection for `main` on GitHub (block force pushes and deletion).
      Done 2026-12-11: a rule on `main` with no boxes ticked, which blocks force pushes and
      deletion. Add "Require status checks" once CI exists in Phase 1.
- [x] Decide the App Hosting region. Done 2026-12-11: `us-east4` (Northern Virginia), the
      closest to the database in Ohio (`aws-us-east-2`). Pages are cached, so this mostly
      affects admin saves and cache misses.

## Phase 1: Move to a server (no visible change)

Goal: the current site runs on App Hosting instead of static Hosting.

- [x] Add GitHub Actions CI: `npm ci`, format check, lint, typecheck, build.
- [x] Remove `output: 'export'`, re-enable `cacheComponents`, delete the `postbuild` export
      workaround (`scripts/fix-export-segments.mjs`). The sitemap, footer year and share card
      read the time or files, so each is cached with `'use cache'` to stay prerendered.
- [x] Check every route still renders, including `/opengraph-image`, `sitemap.xml`, `robots.txt`
      and the 404 page. Move the cache headers from `firebase.json` to `next.config.ts`. Next
      sets the `/_next/static/` cache and the share card's content type itself.
- [x] Add `apphosting.yaml` (instance settings, env vars). Scale to zero, at most two
      instances.
- [x] Create an App Hosting backend connected to the GitHub repo. Done 2026-12-12:
      `joshcoles-com` in `us-east4`, root `/`, the "Joshcoles.com v2" web app. Its live branch
      was `infra/app-hosting` for testing.
- [x] Test on the App Hosting URL. Done 2026-12-12: every route checked, and on a phone. A few
      503s while the first instance started, then none.
- [x] Set the backend's live branch to `main` and turn on automatic rollouts. Done 2026-12-12;
      no required or ignored paths, so every push to `main` deploys.
- [x] Move the custom domain from Hosting to App Hosting. Confirmed 2026-12-27, for both
      `joshcoles.com` and `www`.
- [x] Delete `firebase.json`, which only configured static Hosting.
- [x] Disable the old static Hosting site and remove its custom domains. Done 2026-12-27. It's the
      project's default site, which Firebase doesn't allow deleting, so it stays listed.
- [ ] Turn on "Require status checks" (the CI job) in the `main` branch rule.
- [x] Match Node versions. Done 2026-12-27: `engines.node` is `24.x`, matching App Hosting
      (`nodejs24`). CI reads it from `package.json`.
- [ ] Watch cold starts after the domain moves. The first rollout gave a few 503s while its
      instance started. If visitors see slow or failed first loads, set `minInstances: 1` in
      `apphosting.yaml` (a monthly cost).
- [x] Update the README: how deploys work now (push to `main`).

## Phase 2: Database (no visible change)

Goal: every page reads its content from Postgres instead of `site.ts`.

- [x] Add `pg` and `@types/pg`.
- [x] One shared pool in `src/db/pool.ts`. Production's `DATABASE_URL` is in Secret Manager as
      `database-url`; local work uses `.env.local`.
- [x] Design the schema from `types.ts`:
    - Tables for repeating content: `roles`, `role_highlights`, `activities`, `activity_tags`,
      `status_cards`, `employers`, `links`, `media`, `section_images`. Lists have a `sort_order`
      column for reordering.
    - A `sections` table for one-off section copy (hero, contact, footer...), one row per
      section, its fields stored as `jsonb`. The Zod schemas come with the data layer.
    - `created_at` and `updated_at` columns everywhere, with a trigger keeping `updated_at`
      current.
    - Real constraints: foreign keys, `not null`, and a unique sort order within each list.
- [x] Write `db/migrations/0001_init.sql` and a runner (`npm run db:migrate`) that applies new
      files inside a transaction over `DATABASE_URL_UNPOOLED`. The pooled connection breaks
      schema changes in confusing ways. CI runs it against an empty Postgres 18.
- [x] Try the first migration on a throwaway Neon branch (`neon checkout <name> --create`), then
      apply it to production. Do the same for every later one.
- [x] Write a seed script (`npm run db:seed`) that loads the current `site.ts` into the
      database.
- [x] Add a data layer (`src/db/queries.ts`) that returns the same `SiteContent` shape the
      components use. Pages call `getSite()`, cached with `'use cache'`. The JSON in `sections` is
      checked with Zod.
- [ ] Neon branches: `production` for the live site, `dev` for local work. Later, a throwaway branch for
      each CI run.
- [x] Keep `site.ts` only as seed data.

## Phase 3: Auth and the admin shell

Goal: Josh can sign in to `/admin`; nobody else can.

- [x] Firebase Auth with Google sign-in on the client. After sign-in, the server exchanges the
      ID token for a Firebase session cookie (`firebase-admin`).
- [x] An allowlist of admin emails (`src/auth/admins.ts`), checked on the server. Nobody else gets a
      session.
- [x] `proxy.ts` redirects signed-out visitors from `/admin/*` to `/admin/sign-in`.
- [x] A `requireAdmin()` helper that every admin Server Action and page calls first.
- [x] An admin layout: sidebar listing each section, a sign-out button, `noindex` metadata. Each
      section shows its content read-only until Phase 4.
- [x] Turn on Google sign-in in the Firebase console and sign in on the live site.

## Phase 4: Editing content

Goal: every piece of copy on the site can be changed from the admin.

- [x] A form for every section, using Server Actions with Zod validation and field-level errors.
- [x] Lists (roles, activities, cards, links): add, edit, delete and reorder. "Things I do" tiles can't be
      added or deleted until Phase 5, because each one needs a photo.
- [x] A save shows on the site within a minute or two, whichever server handles it.
- [ ] Longer copy in Markdown, rendered safely on the public site.
- [x] A "view on site" link and an unsaved-changes warning.
- [ ] Nice to have: draft and publish states, so changes can be reviewed before going live.

## Phase 5: Uploads

Goal: images and PDFs can be added and swapped without touching the repo.

- [ ] Upload flow: the server creates a signed upload URL, the browser uploads the original to a
      private `originals/` folder in Cloud Storage, then a Server Action processes it.
- [ ] Image processing with sharp: strip all metadata (GPS), convert to WebP, create the sizes
      the site uses (880, 1100, 800 px wide), save to a public `media/` folder and record it in
      the `media` table (path, width, height, alt text, focal point).
- [ ] PDFs (résumé): stored as-is with a stable public URL, so `person.resumePdf` can point to
      the latest version.
- [ ] Media library in the admin: browse, upload, replace, delete (blocked if still in use).
- [ ] Image pickers in the section forms, with the crop focus (`position`) set by clicking on
      the image.
- [ ] Cloud Storage security rules: public read for `media/`, no direct writes from clients.
- [ ] Move the existing `public/images/` photos into Cloud Storage through the new pipeline.

## Phase 6: Polish

- [x] Playwright tests: public pages render, admin sign-in is blocked for non-admins, editing a
      section updates the public page. Done early, on 2026-12-29, before uploads.
- [ ] Vitest tests for the data layer and Zod schemas.
- [ ] Error monitoring (Sentry) and structured logs (Cloud Logging).
- [ ] Edit history: an `audit_log` table recording who changed what and when, with restore.
- [ ] Database backups: confirm Neon's point-in-time restore window; add a scheduled export if
      needed.
- [ ] README "Architecture" section with a diagram, for anyone reviewing the code.

## Decisions

Newest first. Record the reason, so later sessions don't reopen settled questions.

- **2026-12-29: Browser tests run against `next dev`.** Only that signs in against the Auth emulator, and
  letting a production build do it would be a way in. So caching across servers isn't covered.
- **2026-12-29: One description per section drives its form, checks and SQL.** Separate code for each
  would have been about eleven copies of the same save, conflict check and list handling.
- **2026-12-29: The site's address and Analytics ID aren't in the admin.** A typo in either would quietly
  break shared links or tracking, and neither ever needs to change.
- **2026-12-29: Styles go in the page (`inlineCss`), not a separate file.** The CDN can serve a page from
  before a deploy, and that page's stylesheet is gone. It adds about 12 KB to a page and saves a
  request. Scripts can still go missing that way, but the public pages only need them for the phone
  menu and analytics.
- **2026-12-29: The CDN keeps pages for a minute, then a day of "serve old while refreshing".** App
  Hosting has no way to clear its CDN. A shorter day would mean more visitors waiting for a sleeping
  server to start; a longer one, more chance of old text.
- **2026-12-29: A table records content changes, rather than a rollout after every save.** A rollout
  takes minutes and rebuilds everything to change one line.
- **2026-12-29: Saving fails if the section changed since the form was opened.** Otherwise an old tab
  on the PC could silently undo an edit made on the phone.
- **2026-12-29: Buttons to reorder, not dragging.** They work with a thumb, a keyboard and a screen
  reader, and need no library.
- **2026-12-29: The admin allowlist is in code, not an `ADMIN_EMAILS` variable.** Changing either needs
  a deploy, the address is already public on the site, and code can't be missing at runtime.
- **2026-12-29: `npm run dev` always signs in against the Auth emulator.** Creating real sessions
  locally would need a service account key on the PC.
- **2026-12-28: One cached read for all content, with one tag (`site`).** The first plan was a tag per
  section, but the whole site is about 50 rows and one person edits it.
- **2026-12-28: Cached content refreshes hourly and lasts a year.** The refresh happens in the
  background, so a visitor never waits for the database, and an outage only means older text.
- **2026-12-28: The site reads `DATABASE_URL` directly.** `@neon/env` would bundle Neon's management
  library into the server to read one variable. The scripts in `db/` still use it.
- **2026-12-27: The seed only fills empty tables.** Once the admin exists, re-running it could wipe
  real edits. To start over while testing, make a fresh Neon branch.
- **2026-12-27: A photo and the spot it fills are stored separately.** `media` holds the file, alt
  text and crop. The brief and placeholder colour sit on `activities` or `section_images`, so a
  spot can be empty and a photo can be swapped. A photo in use can't be deleted.
- **2026-12-27: `links` holds only lists of links** (nav and the 404 page). A card's or activity's
  link is columns on its own row, since it's never shared and should go when the row goes.
- **2026-12-27: Role dates stay as display text.** The site only ever prints them. Real date columns
  can come in a later migration if something needs to sort or calculate with them.
- **2026-12-27: `db:migrate` refuses to touch production; `db:migrate:production` is separate.** `neon
checkout` decides which database `.env.local` points at, which is easy to forget.
- **2026-12-12: Merge PRs with a merge commit.** Matches PR #2 and keeps each commit's message.
  `gh pr merge <n> --merge --delete-branch`.
- **2026-12-12: Photos stay unoptimized (`images.unoptimized`) on App Hosting.** They're already
  resized by hand; the Phase 5 upload pipeline makes the sizes. Avoids paying for on-demand
  resizing now.
- **2026-12-12: App Hosting scales to zero, at most two instances** (`apphosting.yaml`). Pages are
  prerendered, so a cold start only slows the first request after a quiet spell; the cap limits
  cost.
- **2026-12-11: App Hosting region `us-east4`** (Northern Virginia), the closest to the Neon
  database in `aws-us-east-2` (Ohio).
- **2026-12-11: `main` branch rule blocks force pushes and deletion only.** No required PRs,
  because small fixes may go straight to `main` (`CLAUDE.md`). Add required status checks
  once the domain has moved.

- **2026-12-08: Default branch renamed from `master` to `main`.** It's the current convention,
  and nothing depended on the old name yet (no CI, branch protection or App Hosting). An older
  clone (such as one on the MacBook) needs `git branch -m master main`, `git fetch origin`,
  `git branch -u origin/main main` and `git remote set-head origin -a`.

- **2026-12-08: No ORM.** Queries are hand-written SQL with `pg`, and migrations are plain `.sql`
  files. Josh wants to learn Postgres directly. (The first draft of this roadmap used Drizzle.)
- **2026-12-08: Keep Neon's config packages.** `neon.ts`, `@neon/config` and `@neon/env` came
  with `neon init`. They hold the Neon project settings in code and check the connection strings.
- **2026-12-08: Postgres on Neon, not Firestore.** The README's earlier plan said Firestore.
  Relational content with ordering and foreign keys fits Postgres, and learning SQL is a goal.

## Open questions

- Markdown or a WYSIWYG editor (TipTap) for longer copy? Starting with Markdown; revisit in
  phase 4.
- Is a staging environment worth it? Possibly a second App Hosting backend deploying from a
  `staging` branch, with its own Neon branch.
