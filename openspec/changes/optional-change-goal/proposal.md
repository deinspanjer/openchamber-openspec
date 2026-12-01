# Proposal

## Why

The New change dialogue requires a goal. Changes made by the OpenSpec skills or the CLI often have
none, and the board already handles a missing goal everywhere it reads one: cards omit the row,
detail shows the empty Goal field with its placeholder, and prompts include `Goal:` only when one is
recorded. A user who knows the name but not yet the goal must invent text to create a scaffold.
Clearing a goal in detail also writes `goal: ""` instead of removing it, so a cleared goal and a
missing goal are stored differently.

## What Changes

- The New change dialogue accepts a name alone. The Goal field stays, marked optional by its
  placeholder; a blank or whitespace-only goal is treated as no goal.
- The panel omits `goal` from the create request when it is blank. The service accepts a create
  request with no goal or an empty goal and runs `openspec new change <name>` without `--goal`, so
  no goal is recorded.
- Saving an empty goal in detail removes the `goal` key from `.openspec.yaml` instead of writing an
  empty string. The service reads a blank recorded goal as no goal.
- Unchanged: editing the goal later, generating it with the Small Model, showing it when present,
  and prompts, which already handle a missing goal.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-workflows`: creation no longer requires a goal.
- `change-metadata-editing`: clearing the goal removes it rather than recording an empty one.

## Impact

`src/panel/create-dialog.ts`, `src/panel/client.ts`, `src/service/http.ts`,
`src/service/openspec.ts`, tests in `test/panel.test.mjs` and `test/service.test.mjs`. The private
create request's `goal` becomes optional. A new panel posting a name-only create to a service that
has not been restarted gets `400 Missing goal.` before any write; disabling and enabling the
extension restarts the service.
