# Design

## Context

- Work Status tracks changes through explicit current-chat links. `trackedChanges` in
  `src/panel/tracked-change.ts` returns the current chat's scope-matching linked changes that are in
  the active listing, in link order.
- `read()` in `src/panel/status-controller.ts` lists changes, resolves the links and builds rows
  from the listing's counts. The `onSessions` handler re-resolves on each snapshot and reads again
  when the result differs from the selection.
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
SIGTERM then SIGKILL. Inherited `GIT_*` variables are stripped so the selected checkout is used, and
`--no-optional-locks` and `core.fsmonitor=false` keep the queries read-only.

### One service route, `/pending-archives`

`POST /pending-archives` takes `{ directory, expectedRoot, expectedPlanning, changes }`, with 1 to
32 change names, and returns
`{ root, planning, changes: [{ id, name, completedTasks, totalTasks }] }` for those changes. It
first checks the planning scope and reads the archive folder's names. When no folder is `<change>`
or `YYYY-MM-DD-<change>` for a requested change, it returns no changes without running the CLI or
Git. Links to deleted changes reach this path. Otherwise it resolves the scope, lists archives with
the CLI, asks Git about the matching folders, then re-checks the planning scope. When Git returns
`null` the route returns no changes. CLI faults and malformed Git output stay errors.

`pendingArchivesById` in `src/model.ts` strips the date prefix and keeps the latest dated archive of
an id; undated archives are oldest. `decodePendingArchives` validates ids, that the name is the id
with an optional date prefix, and unique ids.

### Gate the extra read on the link, not on every read

`linkedChanges` in `src/panel/tracked-change.ts` returns every scope-matching linked change of the
current chat, active or not, in link order. `read()` looks up every linked change missing from the
active listing (`archiveLookup` in `src/model.ts`), in requests of at most 32 links, so an archived
link behind deleted or landed ones is still found. Only when such a link exists does it call
`/pending-archives`. A chat whose links are all active makes no extra call. A link to a long-landed
change still runs the CLI and Git on each read; that is the cost of not storing archive state.

The linked list is kept beside the selection for the `onSessions` re-resolve. A snapshot with the
same links does not read again; one with different links queues a read, because a new link may be an
archive that was not looked up. After the lookup, `read()` also compares the links with the latest
snapshot's and reads again when they differ.

Rows are the active tracked changes, then each unlanded archive of a linked change that is not
active. An active change wins over an archive of the same name. A row whose change just left the
listing stays mounted, stale, until the lookup decides, so the active-to-archived transition keeps
its element, focus and layout. The lookup's result is applied before the active summaries are read,
so a failed summary read cannot keep a landed archive. Each lookup batch stands alone: a failed one
keeps its archived rows already shown as stale and reports the failure in a toast, while other
batches and the active rows still read. When no row remains after a failed lookup, the section shows
`Tracking unavailable` rather than `Nothing tracked`. The lookup result joins the shared rows only
when the summaries settle or fail, so a session snapshot cannot reveal an archived row before the
active rows. A cached archived row is never restored for an active change of the same name.

### Archived row

The row keeps its activity icon, name and progress, adds `Archived · not landed`, disables the name
that opens the board, and has no workflow actions, since there is no active change to act on. The
board's handoff mailbox accepts only active changes, and extending it to the `Archived` view would
touch the board controller for little gain. The display cache keeps `archived: true` so a stale row
keeps its label.

## Risks / Trade-offs

- **Stale remote refs:** landing is noticed only after a fetch, so a row can outlive its merge.
- **Per checkout, not per session:** landing is checked for the checkout's archive folder, not for
  the session that archived the change.
- **Main checkout with a remote:** archives committed but not pushed count as not landed.
- **Re-approval:** adding `git` to `exec` makes existing installations approve the service again.
