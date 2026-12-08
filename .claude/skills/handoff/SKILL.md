---
name: handoff
description: Wrap up a session so it can be picked up on another device (the Windows PC, or Claude Code on the web from the MacBook or a phone). Use when Josh says "handoff", "wrap up", "I'm switching devices", "done for now", or similar. Updates the Now section and checkboxes in ROADMAP.md, records decisions, commits and pushes the current branch, and gives Josh a line to start the next session with.
---

# Handoff

Sessions on different devices share nothing but the GitHub repo. This skill puts everything the
next session needs into the repo and pushes it.

## 1. Take stock

Run `git status`, `git log --oneline @{upstream}.. 2>/dev/null` and look back over the session:
what was finished, what's half done, what was decided, and what's waiting on Josh.

## 2. Update `ROADMAP.md`

- Tick the checkboxes for work that is actually done.
- Rewrite the **Now** section:
    - **Branch:** the branch to continue on.
    - **Last done:** today's date and one to three bullets.
    - **Next:** the next step, concrete enough that a session with no chat history can start on
      it (which file, which command, what "done" looks like).
    - **Waiting on Josh:** account-only tasks (consoles, billing, sign-ins), if any.
- Add an entry under **Decisions** for anything decided this session, with the reason.
- A lasting fact about the setup (a gotcha, an ID, a rule) goes in `CLAUDE.md`, not the roadmap.

## 3. Commit and push

- Commit following the `git-commit` skill. Unfinished code is fine as a commit on a feature
  branch, as long as the message says what state it's in. Never commit `.env*` or other secrets.
- Running this skill is Josh's go-ahead to push the **current feature branch**
  (`git push -u origin <branch>`). If the current branch is `master`, ask first. Never force-push.

## 4. Report

Tell Josh, briefly:

- the branch and the commits pushed;
- the next step from the Now section;
- anything waiting on Josh;
- a line to paste into the next session, for example:
  `Continue on branch db/schema: read CLAUDE.md and the Now section of ROADMAP.md.`
