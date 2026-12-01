# Design

## Context

See proposal.md for motivation and specs/ for the per-stage actions. Three surfaces render change
actions today, each in its own way:

- Board cards and the board detail use `mountPrimaryAction` (`src/panel/primary-action.ts`). It
  switches between a plain button (Planning, Complete), a menu-only `apply` (Ready, In Progress)
  and, in the detail only, an `archive` split with `archive without sync`. Explore and verify are
  separate buttons in `board-view.ts` and `detail-view.ts`.
- Work Status cards (`src/status.ts`) mount separate chips from `cardChips` in
  `src/panel/workflows.ts`: a primary, a secondary, `sync` and `validate`. The validation flyout is
  anchored to the `validate` chip.
- New-worktree Apply lives inside the board controller's closure (`runInWorktree` in
  `src/panel/controller.ts`), with its pending set keyed by scope and change.

The service already exposes `/validate` and `archive` with `skipSpecs`. No service, contract or
manifest change is needed.

## Goals / Non-Goals

**Goals:**

- One pure function decides each stage's primary action and menu items for all three surfaces.
- One split-action component renders it on all three surfaces.
- New-worktree Apply has one implementation, shared by the board and Work Status.

**Non-Goals:**

- No change to the name flyout's `continue` and `update` actions.
- No new read triggers. Validate and archive keep their existing read and refresh behaviour.

## Decisions

### `stageActions` replaces `cardChips`

`stageActions(change, workflows)` in `src/panel/workflows.ts` returns
`{ primary, items: ActionId[] }`, where `ActionId` is one of `worktree`, `validate`, `reconcile`,
`skip-specs`, `sync`, `verify`. It encodes the stage table in the session-change-section delta.
"Delta specs exist" is `!change.artifacts.some(({ id, status }) => id === "specs" && status !==
"done")`, so a custom schema without a `specs` artefact keeps validate and sync, as it keeps sync
today. `reconcile` also requires `workflows.has("update")`; `verify` requires
`workflows.has("verify")`.

Item labels live in one map beside it: `apply in new worktree`, `validate`,
`reconcile with main specs`, `archive without sync`, `sync only`, `verify`.

Alternative: keep per-surface rules. Rejected, because divergence between surfaces is the problem
this change fixes.

### `mountPrimaryAction` becomes a general split action

The component always renders the primary as a `mountButton` and, when `items` is non-empty, a
`mountMenu` trigger labelled `⌄` with `aria-label` `More <primary> actions`. The `.archive-split`
CSS becomes `.split-action` in `panel/index.html` and is added to `panel/status.html`. A `size`
option selects `sm` on the board and `xs` on Work Status, matching each surface's current chips.
The menu's `onSelect` keeps the existing `opened` capture so that a stale selection is dropped.
The capture compares id, stage and the item list, so a menu opened before the items changed cannot
dispatch.

`update(state)` changes the labels, items and disabled state in place. It does not remount, which
keeps focus and an open flyout across Work Status reads.

`Prepare in current chat` is gone: the primary click does it. This removes the extra step that made
`apply` the only primary action that opened a menu.

### Work Status menus grow the frame they open in

The SDK menu renders a `position: fixed` popup inside the guest frame. A Work Status frame is only
as tall as its content, so a menu on the upper of two cards is clipped. Measured at 360px: the
popup ends at 228px in a 208px frame. The host sizes the frame from `setHeight`, which a fixed
popup does not affect. The SDK popup also closes on any window `resize`, so growing the frame
while the menu is open would close it.

`fitMenuInFrame` in `src/status.ts` watches the trigger's `aria-expanded`. When an opened popup
would be clipped, it closes the menu and sets `min-height` on the section root to the height the
popup needs. It reopens the menu once the frame's `innerHeight` is large enough, or after 500 ms if
the host clamps the frame. Closing the menu clears the `min-height`. The frame then shrinks, and a
host popover closes on any frame resize. So the validation flyout waits for that shrink, or 500 ms,
before it opens.

Upstream cause: SDK `openPopup` positions the popup within the frame's viewport and closes it on
resize; a frame-level menu cannot extend past the frame. The board panel is tall enough that this
does not arise there.

Alternative: render Work Status menus in a host popover, as the name flyout does. Rejected: the
popover is another frame with its own ready handshake. Menu selection would then need the
flyout's cross-frame action path instead of the shared split action.

### New-worktree Apply moves into `src/panel/worktree.ts`

`runInWorktree` moves next to `inspectWorktreeDestination` as `startWorktreeApply({ host, client,
scope, change, current, pending })`. `current` is the caller's stale check (board: scope, epoch,
session, listing; Work Status: `captureContext` plus card liveness). `pending` is a caller-owned
`Set<string>` keyed by `worktreeKey(scope, change)`, with an `onPendingChange` callback so each
surface can re-render its disabled state. Toasts, `startSession` arguments and `openSession` stay
exactly as on the board today.

Alternative: send Work Status users to the board for worktree Apply. Rejected, because the user
asked for the same actions on every surface.

### Validate on the board

The board calls `client.validate(scope, id)`, the same route Work Status uses. Issue counting
reuses Work Status's rule: an issue counts when its level is not `INFO`.

- Board card: a toast. Valid → `success`, `<id> is valid.` Otherwise → `error`, `<id> has <n>
  issues: <first message>. Open the change to see every issue.` (`issue` when `n` is 1). The board
  does not reload.
- Detail: an inline region between the documents and the footer that lists each issue's level,
  location and message, or `Valid`. It clears when the detail changes change, context or epoch, and
  on Refresh. A late result checks the same epoch and change id before it renders.

Work Status keeps its flyout and anchors it to the split action's wrapper instead of the removed
chip. The menu trigger is not a usable anchor. In inline mode the flyout sets `aria-expanded` on
its anchor, and the split action reads the trigger's `aria-expanded` to capture the state a menu
opened with. A validation result shown inline would make the next menu selection look stale and
drop it. The popover anchor also sets `aria-haspopup="dialog"`, which would mask the trigger's
`menu`. On the wrapper, clicking either half closes the result before the click's own action runs,
as clicking the old chip did.

### Reconcile prompt

`reconcilePrompt(change)` in `src/panel/prompts.ts`:

> Use your skill tool to load and invoke the openspec-update-change skill for OpenSpec change
> "<id>".<goal>
>
> Compare <target>'s delta specs with the current main specs they modify; other changes may have
> synced or archived since it was written. Keep edits from the main specs that are compatible with
> this change, ask me about any conflicting intent, and revise this change's artefacts, including
> design and tasks where affected. Leave the main specs and code unchanged.

### Removals

- The `explore` intent, its prompt branch and both explore buttons are deleted.
- The separate `verify`, `sync` and `validate` chips are deleted. Their actions are menu items.
- `archive without sync` is offered on all surfaces through the same `archiveOne` (board) and
  `archiveChange` (Work Status) paths, now with a `skipSpecs` argument on Work Status.

## Risks / Trade-offs

- [Muscle memory: board `apply` previously opened a menu] → The prepared prompt is unsent, so an
  accidental click costs one discard. Listed in the proposal.
- [A menu hides `verify`, `validate` and `sync only`] → The menu button's accessible name says what
  it holds. Accepted in planning.
- [Work Status can now create sessions and worktrees] → It uses the board's tested path and its
  pending guard. The `sessions` capability is already declared, so permissions are unchanged.
- [`openspec-update-change` asks before every write] → Reconcile is interactive by design. The
  skill's confirmation step is the review point.

## Migration Plan

Ships with the next preview build. Rollback is reverting the branch. No stored data changes.
