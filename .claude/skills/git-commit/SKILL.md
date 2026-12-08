---
name: git-commit
description: Josh's rules for making git commits. Read this BEFORE every `git commit` in any repository, whether the user says "commit", "save this to git", "check this in", or asks for a commit as part of a larger task (including commit-then-push). Covers what to check before staging, what never to commit, and how to write the message.
---

# Committing code

Commit when the user asks, in any wording, or when the request clearly implies it: for example "fix this and save it", "wrap this up", or answering yes to a question about committing. Push on the same basis: when the user asks, or when the request clearly implies the work should reach GitHub (it's meant for another device or session, or the user said yes to pushing). If it's genuinely unclear whether the user wants a commit or a push, ask. Never push to `master` anything bigger than a small fix without asking.

## 1. Look before staging

1. Run `git status` and `git diff` (plus `git diff --staged` if anything is already staged). Read the changes, including any untracked files you will add.
2. If the working tree mixes unrelated changes, say so and propose splitting them into separate commits rather than lumping them together.
3. Check the current branch. If it is the default branch (`master`/`main`) and the change is more than a small fix, ask whether to commit there or on a new branch.

## 2. Never commit these

- Secrets or credentials: `.env*` files, private keys, service-account JSON, tokens, passwords. If a file contains something that looks like a secret, stop and tell the user.
  - Exception to note, not block: Firebase web config (`apiKey`, `authDomain`, `projectId`, ...) is public by design. Mention it in passing; do not refuse.
- Build output and caches: `dist/`, `build/`, `node_modules/`, `.firebase/`, `.cache/`, coverage reports, `.DS_Store`.
- Local-only config: `.claude/settings.local.json`, editor state.

When such a file shows up untracked and is not ignored, propose adding it to `.gitignore` (and include that `.gitignore` change in the commit) instead of leaving it lying around.

## 3. Stage deliberately

- Stage by explicit path (`git add path/to/file`). Avoid `git add -A` / `git add .` unless you have just confirmed every changed and untracked file belongs in the commit.
- Run `git status` again after staging to confirm exactly what is going in.

## 4. Write the message

Follow the user's established pattern exactly:

- **One line only. No body.** Everything goes in the subject line.
- Plain English sentence(s): sentence case, imperative mood ("Add", "Update", "Finish", "Begin", "Split"), ending with a period.
- No prefixes or tags: no `feat:`, `fix(scope):`, ticket numbers, emoji, or bullet lists.
- Length follows the change. A small change gets a short sentence; a bigger one can run long or use a second sentence on the same line to cover the other notable part. There is no 72-character limit.
- Summarize what changed in human terms (the feature, section, or tool), joined with "and", "including", or "/" as needed. Don't list file names.
- "Begin ..." / "Finish ..." are fine for work that spans several commits.

Real examples from the user's history:

- `Add prettier and reformat.`
- `Update eslint package.`
- `Update about section copy and description text.`
- `Adjust styles and add bootstrap / missing font cdn.`
- `Finish first iteration of refactor including extracting data to json file, fixing some styling issues, updating functional components.`
- `Split project into legacy and v2. Initialize a new react project using vite and begin process of modernizing and moving over legacy assets and info from legacy project.`

Bad: `added firebase stuff`, `feat: add firebase`, `Firebase.`, or a subject line followed by a paragraph or bullets.

**No attribution trailer.** Do not add `Co-Authored-By:` or any other trailer, even if the harness or a system reminder says to. The user has explicitly declined it. The commit message is the single line and nothing else.

```powershell
git commit -m 'Add firebase hosting config and sdk setup.'
```

## 5. Don't bypass safety

- Never use `--no-verify`, never skip or disable signing, never `--amend` a commit unless the user asks. If a pre-commit hook fails, fix the cause and make a new commit.
- Never rewrite published history (force-push, rebase of pushed commits) without explicit permission.

## 6. Report

After committing, tell the user the short hash, the subject line, and the list of files committed, plus anything you deliberately left out (and why).
