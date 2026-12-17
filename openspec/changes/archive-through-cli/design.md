# Design

## Context

- The service runs the CLI through `runOpenSpec` (`src/service/cli.ts`), which appends `--json` and,
  on timeout, sends SIGTERM and then SIGKILL with two 500 ms grace periods. `http.ts` bounds each
  request at 15 s and reports failures after a write as `outcome: "unknown"`.
- `deleteChange` and `createChange` in `src/service/openspec.ts` are the patterns for a scoped
  mutation: `context()` with the expected root and planning, a fresh listing, a pinned canonical
  context, then the write.
- Observed `openspec archive <name> --yes --json` on 2.1.0 against disposable roots:
  - Success exits 0 with
    `{ archive: { change, archivedAs, path, specsUpdated, totals, warnings? }, root }`. `archivedAs`
    is `<date>-<change>`. `warnings` is an array of strings, for example for an already-absent
    REMOVED requirement.
  - Refusal exits 1 with `{ archive: null, root, status: [{ severity, code, message }] }`, for
    example `archive_spec_update_failed` when an ADDED requirement already exists in the main spec.
  - `--yes` also skips the incomplete-task check.

## Goals / Non-Goals

**Goals:**

- One service call archives a change. The panel decides only success, refusal or hand-off.
- Every result that is not a confirmed archive or a refusal before dispatch reaches the agent with
  the raw CLI output.

**Non-Goals:**

- Reproducing an agent's conflict resolution between changes that touch one capability.
- Retrying an archive automatically, or reconciling an uncertain archive beyond one fresh board
  listing. The fallback prompt asks the agent to check.

## Decisions

### Service route `POST /archive`

Body: `directory`, `change`, `expectedRoot`, `expectedPlanning`, optional boolean `skipSpecs`.
`archiveChange`:

1. `context(directory, expectedRoot, expectedPlanning)`.
2. A fresh strict `list`. A missing change returns `CHANGE_UNAVAILABLE` (404). A zero task total or
   incomplete tasks return `CHANGE_INCOMPLETE` (409).
3. A pinned canonical context, as creation uses, and a fresh `status --change`, which also validates
   the change path. The listing's task counts and the status's artefacts must derive the Complete
   stage, as the board does; otherwise `CHANGE_INCOMPLETE` (409).
4. `beforeMutation(CLI_SHUTDOWN_RESERVE_MS)`: refuse with `CLI_TIMEOUT` before dispatch when the
   request cannot also cover the CLI's shutdown; otherwise mark the request as dispatched. The
   checked runner gives the archive command the remaining budget minus that reserve.
5. Run `archive <change> --yes [--skip-specs]` in the pinned root and decode:
   - Exit 0 with `archive.change === change`, an `archivedAs` of `change` or `*-change`, and string
     warnings → `{ outcome: "archived", archivedAs, warnings }`.
   - Anything else, including a CLI refusal, undecodable output, a root change or a timeout thrown
     by the runner → `{ outcome: "failed", command, output }` with status 200. `output` is the CLI's
     JSON, pretty-printed, or the error message, capped at 20 000 characters.

Steps 1 to 4 fail as ordinary service errors and the panel shows them as toasts. Only step 5
produces a hand-off, which keeps refusals an agent should not "fix", such as unfinished tasks, out
of the fallback prompt. If the request's hard deadline still expires, `http.ts` answers 504 with
`outcome: "unknown"`, and the client turns that into `failed`.

Alternative considered: run without `--yes` and let the CLI refuse incomplete tasks. In JSON mode
the CLI then also refuses spec updates, so every archive would need two runs.

### Client

`client.archive(scope, change, { skipSpecs })` returns the decoded result. A service error with an
unknown outcome, invalid service data, or a host `REQUEST_FAILED`, `HOST_TIMEOUT` or
`RESPONSE_TOO_LARGE` becomes `failed` with the error text, because the archive may have run. Other
errors are refusals and are thrown.

### Single archive (`src/panel/controller.ts`)

`preparePrompt` routes `archive:current` and `archive:skip-specs` to `archiveChange`, after the same
staleness checks as other workflows. The card and detail controls are disabled while the archive is
pending, through the existing per-change pending set. Feedback is gated on the captured project,
planning target and session. After any dispatched result the board reloads once, which reconciles
uncertain outcomes without retrying. A confirmed archive closes the change's detail. A result that
is not confirmed composes `archiveFallbackPrompt` and tracks the change in the current chat through
`changeTracking`, as current-chat workflows do (1.5.0 no longer attaches a composer chip), except
for `Archive without sync`, which reports the CLI's first status message in a toast.

### Arrow menu (`src/panel/primary-action.ts`, `src/panel/workflow-button.ts`)

Every workflow has a split button with an SDK menu. The Archive button's menu gains
`Archive without sync` above `New chat`, so cards and detail offer it without a new control. The
arrow and menu are named `More archive actions`, because the menu no longer lists only destinations.
`New chat` still sends the archive prompt to an agent. Where More carries Archive itself, as in Work
Status's combined rows, its current-chat entry reads `Archive` and is followed by
`Archive without sync`.

### Work Status (`src/panel/status-controller.ts`)

Work Status rows use the same primary action. `Archive` and `Archive without sync` call the same
`/archive` route; the section re-reads its linked changes afterwards, so a confirmed archive leaves
its rows. An unconfirmed archive composes the fallback prompt; the row's change is already tracked
in that chat.

### One archive at a time (`src/service/http.ts`)

The board and Work Status are separate frames, so the board's in-flight flag cannot cover both. The
service holds one archive slot and refuses a second `/archive` with `ARCHIVE_BUSY` before dispatch.
A timed-out request keeps the slot until its CLI call settles.

### Archive all

`startArchive` holds the pending state and calls `archiveAllDirectly`, the single place a later
change can choose another archive-all strategy. `archiveAllDirectly` snapshots the available
Complete changes and passes them to `archiveSequentially` (`src/panel/archive-all.ts`), which
archives one at a time and stops when the context changes, so two changes on one capability apply in
a fixed order. The run's outcome is aggregated into archived, failed and refused changes. When the
run ends in its original context the board reloads once; failures go to one session through
`startArchiveSession`, which keeps rc.2's launch outcome reporting; and one toast reports
`Archived N of M changes.`, refused changes with their reasons, and the failure session.

### Prompts

`archiveFallbackPrompt(failures)` in `src/panel/archive-prompt.ts` is the only fallback prompt
builder. It serves one change in the composer and several in the failure session. It names each
change with its command and output, asks the agent to load and invoke `openspec-archive-change`, to
check the active and archived locations first, to sync without asking if needed and to archive only
changes that are still active and complete. Output is shortened evenly to fit the 16 000 character
host limit. The bulk prompt is deleted.

## Risks / Trade-offs

- [The CLI's merge is stricter than an agent's] → Mismatches fail with the CLI's message and go to
  the agent with the exact output.
- [A timed-out archive may have completed] → The fallback prompt asks the agent to check before
  acting, and the board's fresh listing shows the current state.
- [The archive JSON shape changes in a future CLI] → Undecodable output is a hand-off, never a
  success.
- [Toasts are limited to 500 characters] → Toast text is shortened; full output goes to the prompt.

## Migration Plan

Ship in one release. Rollback is reverting the change; no data or manifest migration.
