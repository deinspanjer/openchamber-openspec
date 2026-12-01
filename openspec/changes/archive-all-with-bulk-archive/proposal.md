# Proposal

## Why

OpenSpec's expanded profile installs `openspec-bulk-archive-change`, which archives several changes
in one pass and assesses spec conflicts across them. `Archive all` always loops
`openspec-archive-change` change by change, so projects with the bulk skill installed cannot use it
from the board.

## What Changes

- Use the existing skills read, which since 1.5.0 already reports `openspec-bulk-archive-change`
  (real `SKILL.md` files in the project and server-account skill folders).
- When that read reports the skill, `Archive all` submits a prompt that invokes
  `openspec-bulk-archive-change`, restricted to the same qualifying changes. Otherwise, including
  while the skills read is pending or after it failed, it submits the existing sequential
  `openspec-archive-change` prompt.
- Keep the confirmation dialogue, session launch, feedback and context checks unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-workflows`: The bulk archive prompt chooses the bulk-archive skill when it is installed
  and keeps the sequential prompt otherwise.

## Impact

- Panel prompt selection (`src/panel/archive-prompt.ts`, `src/panel/controller.ts`), with the skill
  name exported from `src/contracts.ts`.
- The bulk skill is optional: the Project view's missing-skills guidance does not name it.
- No new service route, CLI command, permission, polling or dependency.
