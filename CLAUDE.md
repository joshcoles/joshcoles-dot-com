# joshcoles.com: notes for Claude

@AGENTS.md

## Start of every session

1. Read the **Now** section at the top of `ROADMAP.md`. It says which branch is in progress, what
   was done last and what comes next. Sessions don't share chat history, so this is the handoff.
2. If Josh names a branch, check it out and continue there. Otherwise ask before starting new work.
3. `README.md` explains how the site is built and deployed.

At the end of a session, or when Josh is switching devices, run the `handoff` skill.

## Where Josh works

| Setting                                              | Can do                                                                                                                                                      | Can't do                                                           |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Windows PC, VS Code (PowerShell and Git Bash)        | Everything: run the site, the Firebase CLI, the GitHub CLI (`gh`, signed in as `joshcoles`), reach the database (`.env.local`), Neon CLI and Neon MCP tools |                                                                    |
| Claude Code on the web, from an old MacBook or phone | Read and edit code, run `npm` scripts (lint, typecheck, build) in the cloud sandbox, push branches                                                          | Reach the database, deploy, use anything that only lives on the PC |

Anything a future session needs must be committed and pushed: local memory and chat history on
one device are invisible on the others.

## Branches and commits

- `main` is the live site and must stay deployable. Only tiny fixes go straight to it.
- Everything else gets its own branch, named `<area>/<topic>` (for example `db/schema`,
  `infra/app-hosting`, `docs/readme`). If the environment only lets you push `claude/...`
  branches, use `claude/<area>-<topic>`, never a random name.
- Push before a session ends, even unfinished work (as a commit on the feature branch).
- Merge to `main` through a pull request, so Josh can review it, including from a phone.
- Delete branches once merged.
- Commits follow the `git-commit` skill in `.claude/skills/`: one sentence, no trailers.

## Facts that are easy to get wrong

- **Firebase project:** `portfolio-site-5672a` ("portfolio-site") hosts the site and domains,
  on the Blaze plan. An unrelated project called "Joshcoles-dot-com"
  (`project--3958760679028477201`) used to cause mix-ups; Josh deleted it on 2026-12-08. If it
  shows up anywhere, don't use it.
- **App Hosting:** backend `joshcoles-com` in `us-east4`, deploying `main` on every push
  (https://joshcoles-com--portfolio-site-5672a.us-east4.hosted.app/). Settings are in
  `apphosting.yaml`. The Firebase CLI has no `apphosting:rollouts:list`; rollouts are listed in
  the console. joshcoles.com and `www` point here. The old static Hosting site is retired: never
  run `firebase deploy --only hosting`.
- **GitHub CLI on the PC:** if `gh` isn't found, the terminal predates its install; use
  `"/c/Program Files/GitHub CLI/gh.exe"` or restart VS Code.
- **Typecheck needs generated types:** `npm run typecheck` runs `next typegen` first, because
  types like `LayoutProps` only exist after it (or a build).
- **Database:** Postgres on Neon, project "portfolio-site" (`purple-meadow-73313520`) in AWS US East (Ohio), whose main branch is called
  `production`. The repo is linked through `.neon` (git-ignored). Connection strings live in
  `.env.local` on the PC only. Never print, paste or commit them. Web sessions have no database
  access. If one ever needs it, use a Neon dev branch's connection string, never production's.
- **Migrations:** `npm run db:migrate` applies `db/migrations/`. Never edit an applied file; add a
  new one. `neon checkout <branch>` rewrites `.env.local`, so check the branch the runner prints.
  Only run the `:production` commands when Josh asks for that.
- **Content is in Postgres, not `site.ts`.** `site.ts` only seeds new databases, so editing it doesn't
  change the live site. It's edited at `/admin`, where every form is made from `src/admin/sections.ts`.
  Table and column names from there go straight into SQL, so never build one from user input.
- **A new content table needs a `record_content_change` trigger** (`0003_content_changes.sql`), or other
  servers won't notice its changes. `src/db/contentChanges.ts` uses a Next internal, so check it when
  upgrading Next.
- **`npm run dev` and `npm run build` need a database.** A cloud session can use a local Postgres: set
  `DATABASE_URL` and `DATABASE_URL_UNPOOLED` to it, then `npm run db:migrate` and `npm run db:seed`.
- **Admin security:** every admin page calls `requireAdmin()` before anything else. A Server Action
  that saves a form goes through `saveForm()`, which checks `getAdmin()` first instead, so it can say
  "signed out" and keep the text.
  The proxy and layouts don't protect anything. The Auth emulator is only used by `npm run dev`; it
  accepts forged tokens, so never let a production build use it.
- **Browser tests:** a cloud session can run `npm run test:e2e` with `E2E_DATABASE_URL` set to an empty
  local Postgres. Run them after changing the admin, and add to them when adding a feature.
- **No ORM.** Queries are hand-written SQL with `pg`. Josh wants to learn Postgres, so explain the
  SQL you write. Decisions like this are logged in `ROADMAP.md` under Decisions.
- **Next.js 16** postdates most training data: check `node_modules/next/dist/docs/` first.
- **v3 launch checklist** (post-launch tasks) is a Claude Doc:
  https://claude.ai/artifact/NpAU4ZCdGwiF13bfNSev2W. Offer to tick items off when they're done.
