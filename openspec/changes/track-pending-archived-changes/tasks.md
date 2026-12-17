# Tasks

## 1. Landing decision

- [x] 1.1 Add `pendingArchivesById` to `src/model.ts` with plain-data cases in
      `test/model.test.mjs`: dated and undated names and the latest archive of an id. Run
      `npm run build:model:test && node --test test/model.test.mjs`.
- [x] 1.2 Add `src/service/git.ts` with `pendingArchiveNames`, the `/pending-archives` route and
      adapter method, and `decodePendingArchives`. In `test/service.test.mjs`, with a disposable
      real Git repository and the real CLI, pin an uncommitted archive and a branch-only archive as
      pending until merged into `main`, and no pending archives without Git or outside a repository.
      With a stub runner, pin that a link with no archive folder runs neither the CLI nor Git. Run
      `npm run build:service && node --test test/service.test.mjs`.
- [x] 1.3 Add `git` to the manifest's service `exec` list and document the re-approval in
      `README.md`.

## 2. Work Status rows

- [x] 2.1 Add `client.pendingArchives` and `linkedChanges`. In `status-controller.ts`, call it only
      for linked changes that have left the active listing, append their unlanded archives after the
      active rows, keep the links for session snapshots, and render archived rows with
      `Archived ·     not landed`, a disabled name and no workflow actions. Keep `archived` in the
      display cache.
- [x] 2.2 In `test/panel.test.mjs` (fake SDK host), pin: no `/pending-archives` request while the
      link is active; one request and an archived row after archive; no re-read on a session
      snapshot; the row drops once landed; an archived link behind a deleted link is found; a
      session update during the lookup triggers a re-read. In `test/model.test.mjs`, pin
      `archiveLookup` on plain data. Run `npm run build:panel && npm run build:status` and the
      focused test.

## 3. Verification

- [x] 3.1 Run `openspec validate track-pending-archived-changes --strict` and `npm run check`.
