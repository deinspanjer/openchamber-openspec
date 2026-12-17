# Tasks

Service tests use the real CLI against disposable roots in `test/service.test.mjs`, plus a fake
runner for timeouts and budget. Panel tests use the fake SDK host in `test/panel.test.mjs`. Rebuild
the required bundle before each focused run, for example `npm run build:service` then
`node --test --test-name-pattern='archive' test/service.test.mjs`.

## 1. Service archive route

- [x] 1.1 Add `archiveChange` in `src/service/openspec.ts`, the `/archive` branch in
      `src/service/http.ts` with a shutdown reserve before dispatch, and `ArchiveResult`,
      `archiveCommand` and `decodeArchiveResult` in `src/contracts.ts`.
- [x] 1.2 Real CLI tests: a complete change archives with its ADDED requirement synced; `skipSpecs`
      archives and leaves the main specs absent; unfinished, taskless, unplanned and unlisted
      changes are refused without running `archive`; a reworded existing requirement returns
      `failed` with the CLI's `archive_spec_update_failed` output and keeps the change active.
- [x] 1.3 Fake runner test: a CLI timeout and undecodable success output return `failed` with status
      200, and a request without shutdown budget is refused before dispatch.

## 2. Panel archive

- [x] 2.1 Add `client.archive`, turning unknown outcomes into `failed`. Replace the bulk prompt with
      `archiveFallbackPrompt` in `src/panel/archive-prompt.ts`.
- [x] 2.2 Route `archive:current` and `archive:skip-specs` to a direct archive in
      `src/panel/controller.ts`, and add `Archive without sync` to the Archive arrow menu in
      `src/panel/primary-action.ts` and `src/panel/workflow-button.ts`.
- [x] 2.3 Panel tests: a card archive sends one request, reloads the board once and leaves the
      composer; failed and unknown results compose the fallback prompt and track the change, a
      refusal and a warning do not; `Archive without sync` sends `skipSpecs` and reports failure
      without composing; a session switch while pending suppresses feedback and reload.

## 3. Archive all

- [x] 3.1 Archive each available Complete change one at a time through `archiveSequentially` in
      `src/panel/archive-all.ts`, reload once, and start one failure session through
      `startArchiveSession`. Update the confirmation text in `src/panel/archive-dialog.ts`.
- [x] 3.2 Panel tests: all succeeding starts no session; a run with one failure and one refusal
      starts one session naming only the failure, with requests sent one at a time; a context change
      stops the run without feedback; failure-session launch outcomes are reported without retry.
      Confirm the one-at-a-time assertion fails when archives run in parallel.

## 4. Work Status and one archive at a time

- [x] 4.1 Archive tracked Complete rows in Work Status through the same route, with
      `Archive without     sync` in More, and test both with the fake host.
- [x] 4.2 Refuse a second `/archive` in the service while one runs, and test the refusal and the
      next archive after release.

## 5. Docs and verification

- [x] 5.1 Update README and AGENTS.md for the archive exception to draft-only workflow actions and
      the board reload after the panel's own archive.
- [x] 5.2 Update the integration test, which no longer prepares an archive prompt from the card.
- [x] 5.3 Run `openspec validate archive-through-cli --strict` and `npm run check`.
