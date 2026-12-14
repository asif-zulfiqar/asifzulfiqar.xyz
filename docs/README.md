# docs/ — how this project is built

This folder is the project's memory. Chats end; the repo stays. Any person or AI can open it
cold and know what was built, why, and what is next.

## The loop (one task = one fresh Claude Code session)
1. Owner opens a NEW Claude Code session in the repo root (fresh context every task).
2. Owner pastes the one-line prompt for the task (below).
3. Claude reads `CLAUDE.md` (auto) + `docs/STATE.md`, shows a plan, builds, verifies.
4. Claude fills the task's **Handoff** and ends with a **review packet**.
5. Owner pastes the review packet (and the repo link) to the senior-engineer chat for review.
6. Review verdict: commit as is, or a short fix list. The owner makes every commit and push himself. Then the next task.

## The prompt (same shape every time)
```
Read CLAUDE.md and docs/STATE.md, then do docs/tasks/T00-foundation.md exactly.
One task only. Follow its Verify and Handoff sections. Show your plan before editing.
```
Only the task filename changes. Everything else lives in the files, so the prompt stays tiny
and the repo history shows exactly which spec produced which code.

## File roles
| File | Rule |
|---|---|
| `STATE.md` | Current snapshot. **Replaced** (not appended) at the end of every task. |
| `LOG.md` | **Append-only** history. One entry per task, newest at the bottom. |
| `DECISIONS.md` | ADR-lite. One entry per non-obvious choice: context, decision, why, trade-off. |
| `00-brief.md` ... `quality-bar.md` | Stable reference. Changed only by an explicit decision. |
| `tasks/Txx-*.md` | The work orders. Never edited after the task merges, except to fix a typo. |
| `reference/` | Visual/motion references only. Not production code. Never copy from it blindly. |

## Review packet (what the owner pastes back)
1. The task's Handoff block from `docs/LOG.md`.
2. Output of `git status --short` and `git diff --stat` (the owner commits; Claude never does).
3. Results of the Verify steps (Lighthouse scores, test output, axe result).
4. A 20-30 second screen recording of the new behavior (desktop; mobile when relevant).
5. Anything Claude could not verify, listed plainly.

## Rules that keep docs honest
- "Update docs" is part of Definition of Done. A task with stale STATE.md is not done.
- No secrets, client names, employer information or private data in this folder. The repo is public.
- If code and docs disagree, the code is wrong or the docs are: fix one in the same PR.

## Task order and dependencies
T00 foundation → T01 design system shell → T02 motion foundation → T03 content layer →
T04 hero agent (needs T01, T02) → T05 home sections (needs T02, T03) → T06 work pages (needs T03) →
T07 services/about/contact → T08 SEO → T09 perf + a11y → T10 QA + launch.
T03 can run in parallel with T02. Everything else runs in order.
