# Proposal

## Why

Work Status cards show up to four chips: the stage action, a secondary action, `sync` and
`validate`. At the section's usual width they wrap to two rows. Several of those chips add little
at their stage. `explore` repeats what the Planning action already covers, since it asks when the
goal is unclear. `sync` before Complete writes an unfinished plan into the main specs. The board and
Work Status also offer different action sets for the same stage, so a user who switches between
them has to relearn each one.

## What Changes

- Every change card and the board detail show one action control: the stage's primary action as a
  split button, with a down-arrow menu that holds the related, less common actions. Board cards,
  board detail and Work Status cards offer the same actions per stage:

  | Stage | Primary (click) | Menu |
  | --- | --- | --- |
  | Planning | `ff`, `continue` or `propose`, as configured | `validate`, once delta specs exist |
  | Ready, In Progress | `apply`, prepared in the current chat | `apply in new worktree`, `validate`, `reconcile with main specs` |
  | Complete | `archive` | `archive without sync`, `sync only`, `validate`, `verify` when configured |

  A primary action with no menu items shows no down arrow.
- `explore` is removed from Planning cards and detail. No surface offers it.
- **apply** prepares the current-chat prompt on click, on board cards and detail as well. Today the
  board's `apply` opens a menu first. `apply in new worktree` moves into the menu.
- Work Status gains **apply in new worktree**. It behaves like the board's, including the new
  session's tracked change.
- `sync` appears only on Complete changes, as `sync only` in the archive menu. Spec-skipped changes
  offer neither `sync only` nor `validate`.
- `verify` moves from a separate chip into the archive menu.
- New **reconcile with main specs** prepares an unsent prompt for `openspec-update-change`. The
  prompt asks the agent to compare the change's delta specs with the current main specs, which
  other changes may have updated. It also asks the agent to keep compatible edits and to ask the
  user about conflicting intent. It revises only the open change's artefacts, never the main
  specs or code. It appears only when the `update` workflow is configured and the change has delta
  specs.
- `validate` is added to the board. The board detail lists the result inline. A board card shows it
  as a toast: valid, or the issue count with the first issue, pointing to the detail.

### Consumer-visible changes

None of these needs a manifest change, a new CLI call or a new skill name.

- Profiles that configure `explore` lose its button.
- Clicking board `apply` now prepares a prompt immediately instead of opening a menu. The prompt is
  unsent and can be discarded.
- Mid-implementation `sync` needs the CLI or a typed prompt.
- `verify` is one click deeper.

## Dependencies

Archive `archive-through-cli` and the stacked changes it builds on before this one. This change
modifies requirements that those changes add to `session-change-section`, `change-archiving` and
`change-workflows`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `session-change-section`: one split action per card replaces the chip row; stage menus; `validate`
  moves into the menu; Work Status gains `apply in new worktree`.
- `change-workflows`: `apply` runs on click with `apply in new worktree` in its menu; `explore` is
  removed; `verify` moves into the archive menu; `sync` is limited to Complete; new
  `reconcile with main specs` prompt; the board gains `validate`.
- `change-archiving`: the archive split button with `archive without sync` appears on every surface,
  not only the board detail.

## Impact

- `src/panel/primary-action.ts`, `src/panel/workflows.ts`, `src/panel/board-view.ts`,
  `src/panel/detail-view.ts`, `src/panel/controller.ts`, `src/panel/prompts.ts`, `src/status.ts`,
  `panel/index.html` and `panel/status.html` styles, generated bundles.
- Worktree Apply moves out of the board controller so that Work Status can share it.
- `test/panel.test.mjs`, through the fake SDK host.
- `README.md` action descriptions and the `AGENTS.md` note that `/validate` serves only Work Status.
