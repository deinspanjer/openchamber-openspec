# Proposal

## Why

Archiving a completed change takes several agent turns that rarely change the outcome. `Archive`
prepares a prompt for `openspec-archive-change`, and the skill stops to ask whether to sync specs
first. `Archive all` starts a session whose prompt loops the same skill, with the same questions for
every change. `openspec archive <name> --yes --json` already syncs and archives in one step,
archives an already-synced change cleanly and returns an error code for anything it refuses. An
agent is needed only when that command does not archive cleanly.

## What Changes

- `Archive` on board cards and in the change detail runs the CLI archive through the extension
  service. It syncs specs and archives in one step, with no prompt and no agent turn. Success shows
  a toast and reloads the board.
- Before running the CLI, the service refuses a change that is no longer listed or is no longer
  Complete (tasks or required planning artefacts unfinished), because `--yes` also skips the CLI's
  own task check. A refusal shows an error toast and prepares no prompt.
- When the CLI does not confirm the archive (a refusal, output the extension cannot decode, a
  timeout or a lost response), the extension puts an unsent fallback prompt in the open composer.
  The prompt carries the command and the raw output and asks the agent to load
  `openspec-archive-change`, check whether the archive already happened, fix the cause and archive.
- `Archive`'s arrow menu gains `Archive without sync`, which archives with `--skip-specs`. Its
  failure is reported in a toast, without a prompt. `New chat` still hands the archive to an agent.
- `Archive all` archives each available Complete change through the same path, one at a time, after
  the existing confirmation. It starts one session only when some archives were not confirmed, with
  one fallback prompt listing each of them. When every archive succeeds, it starts no session.
- **BREAKING** for `Archive all` users: the bulk prompt and its per-change sync questions are gone.
  When two changes touch one capability, the CLI applies them in archive order; a later delta that
  no longer applies fails and goes to the failure session.

## Capabilities

### New Capabilities

- `change-archiving`: archiving changes through the OpenSpec CLI from the board, the skip-sync
  variant, `Archive all`, and the agent fallback for archives that are not confirmed.

### Modified Capabilities

- `change-workflows`: `Archive` in the current chat archives instead of composing, its arrow menu
  adds `Archive without sync`, the composition rules gain the archive exception, and `Archive all`
  starts a session only for failures. The bulk prompt requirement is removed.

## Impact

- Service: a private `/archive` route in `src/service/http.ts` and `archiveChange` in
  `src/service/openspec.ts`. `src/contracts.ts` decodes the result and `src/panel/client.ts` calls
  it. The request reserves the CLI's shutdown time before dispatch.
- Panel: `src/panel/controller.ts` (single archive, `Archive all` and its failure session),
  `src/panel/archive-all.ts` (sequential run and outcome aggregation), `src/panel/archive-prompt.ts`
  (the fallback prompt replaces the bulk prompt), `src/panel/primary-action.ts` and
  `src/panel/workflow-button.ts` (`Archive without sync` and the archive arrow's name) and
  `src/panel/archive-dialog.ts` (dialogue text).
- Work Status rows archive the same way: `Archive` runs the CLI and More offers
  `Archive without sync`. The service runs one archive at a time across the board and Work Status.
- Docs: README and AGENTS.md describe the archive exception to draft-only workflow actions.
- No manifest change: `exec: openspec`, `prompt` and `sessions` are already granted.
