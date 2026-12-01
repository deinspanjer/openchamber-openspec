# Design

## Context

- `inferredTracking` in `src/panel/tracked-change.ts` returns the first linked session item whose
  change is in the active set, otherwise the session's exact worktree name if active.
- `read()` in `src/panel/status-controller.ts` lists changes, resolves the link and builds rows from
  the listing's counts. The `onSessions` handler re-resolves on each snapshot and reads again when
  the result differs from the selection.
- The service already lists archived changes for the board through `archivedListing` in
  `src/service/openspec.ts`. Folder names are `YYYY-MM-DD-<change>`; undated names occur.
- The manifest's `exec` list contains only `openspec`.

## Decisions

### Landing is "archive folder missing from the base tree"

Git status alone loses the row at commit, before landing. Merge-base diffs need history walks and
still need a base ref. One `ls-tree` of the base's archive folder needs only a base ref.

`pendingArchiveNames` in `src/service/git.ts`:

1. Returns `null` for shared or external planning (`planningRoot` is not `<root>/openspec`), a
   directory outside a work tree, planning outside the work tree, or a missing `git`.
2. Runs `git for-each-ref --format=%(refname)` on `refs/remotes/origin/HEAD`,
   `refs/remotes/origin/main`, `refs/remotes/origin/master`, `refs/heads/main` and
   `refs/heads/master`, and takes the first listed. Otherwise it uses `HEAD`.
3. Runs `git ls-tree -d --name-only -z <ref> -- <prefix>/changes/archive/` and returns the archived
   names missing from it. An unborn `HEAD` counts as an empty tree.

Git runs with cross-spawn like `src/service/cli.ts`: the request deadline, bounded output and
SIGTERM then SIGKILL. Inherited `GIT_*` variables are stripped so the selected checkout is used,
and `--no-optional-locks` and `core.fsmonitor=false` keep the queries read-only.

### One service route, `/pending-archives`

`POST /pending-archives` takes `{ directory, expectedRoot, expectedPlanning, changes }`, with 1 to
32 change names, and returns `{ root, planning, changes: [{ id, name, completedTasks, totalTasks }] }`
for those changes. It first checks the planning scope and reads the archive folder's names. When no
folder is `<change>` or `YYYY-MM-DD-<change>` for a requested change, it returns no changes without running the CLI or Git. Most links that leave
the listing reach this path: deleted changes and worktree names that are not changes. Otherwise it
resolves the scope, lists archives with the CLI, asks Git about the matching folders, then
re-checks the planning scope. When Git returns `null` the route returns no changes. CLI faults and
malformed Git output stay errors.

`pendingArchivesById` in `src/model.ts` strips the date prefix and keeps the latest dated archive of
an id; undated archives are oldest. `decodePendingArchives` validates ids, that the name is the id
with an optional date prefix, and unique ids.

### Gate the extra read on the link, not on every read

`linkedCandidates` in `src/panel/tracked-change.ts` lists every scope-matching linked item, then the
exact worktree name; `inferredTracking` picks the first eligible one. `read()` looks up every valid
candidate missing from the active listing (`archiveLookup` in `src/model.ts`, bounded to 32), so an
archived link behind a deleted or landed one is still found. Only when such a candidate exists does
it call `/pending-archives`. It then resolves with the active ids plus the pending ids. A session whose link is active makes no extra call. A link to a long-landed
change still runs the CLI and Git on each read; that is the cost of not storing archive state.

The resolved eligibility set and candidate list are kept for the `onSessions` re-resolve. A
snapshot with the same candidates does not read again; one with different candidates queues a read,
because a new candidate may be an archive that was not looked up. After the lookup, `read()` also
compares the looked-up candidates with the latest snapshot's and reads again when they differ.

`trackedRows` in `src/model.ts` turns ids into rows: an active change wins over an archive of the
same id, an unlanded archive becomes an archived row, anything else drops out.

### Archived row

The row keeps its activity icon, name and progress, adds `Archived · not landed`, and disables Open.
The board's handoff mailbox accepts only active changes, and extending it to the `Archived` view
would touch the board controller for little gain. The display cache keeps `archived: true` so a
stale row keeps its label.

## Risks / Trade-offs

- **Stale remote refs:** landing is noticed only after a fetch, so a row can outlive its merge.
- **Per checkout, not per session:** landing is checked for the checkout's archive folder, not for
  the session that archived the change.
- **Main checkout with a remote:** archives committed but not pushed count as not landed.
- **Re-approval:** adding `git` to `exec` makes existing installations approve the service again.
