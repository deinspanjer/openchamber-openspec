# Proposal

## Why

When a session archives its linked change, Work Status drops the row as soon as OpenSpec moves the
change into `changes/archive/`. The archive has not landed yet: it is still uncommitted or only on
the worktree's branch. The user loses sight of work the session is still responsible for until the
branch merges.

## What Changes

- A change linked to the current chat that has left the active listing stays in Work Status as
  `Archived · not landed` until its archive folder reaches the base branch. The row shows the
  archive's task counts and a disabled name, without workflow actions.
- "Landed" means the archive folder exists in the first of these refs that exists: `origin/HEAD`,
  `origin/main`, `origin/master`, `main`, `master`, otherwise `HEAD`. With only `HEAD`, a row stays
  until the archive is committed. Landing on a remote is noticed only after a fetch.
- A new service route, `/pending-archives`, lists archived changes and asks Git which have not
  landed. The section calls it only when the linked change is missing from the active listing, on
  the section's existing read triggers. No polling.
- The service manifest adds `git` to `exec`, so existing installations approve the service again.
- Without Git, outside a repository, or with shared planning, the route reports no pending archives
  and the row drops on archive as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `session-change-section`: Keep linked changes that are archived but not landed, decide landing
  with Git, and extend the read rules.

## Impact

Affects `src/service/git.ts` (new), the `/pending-archives` route in `src/service/http.ts` and
`src/service/openspec.ts`, its decoder in `src/contracts.ts`, `src/model.ts`, the Work Status
controller, its display cache, the manifest's `exec` list and `README.md`. The board is unchanged:
archived rows do not hand off to the board's `Archived` view.
