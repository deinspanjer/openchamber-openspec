# Tasks

All tests use the agreed seam: `test/panel.test.mjs` with the fake SDK host. Run
`npm run build:panel` before each focused run. For every test, confirm that it fails for the expected
reason before implementing, then confirm that it passes.

## 1. Stage actions and the split action

- [x] 1.1 Add `stageActions` and the item label map to `src/panel/workflows.ts`, as design.md
      describes, and delete `cardChips`. Generalise `mountPrimaryAction` into the split action with
      a `size` option and `.split-action` styles in `panel/index.html` and `panel/status.html`.
      Seam `test/panel.test.mjs`. First add failing tests for these cases. A Ready change with
      delta specs and the core set shows `apply` and a `More apply actions` menu with
      `apply in new worktree`, `validate` and `reconcile with main specs`, in that order, on the board
      card, the detail and a Work Status card. A Planning change without delta specs shows
      `propose` and no menu button. A Complete change with `verify` configured offers
      `archive without sync`, `sync only`, `validate` and `verify`. A spec-skipped Complete change
      offers neither `sync only` nor `validate`. No stage offers `explore`, `update` excluded hides
      `reconcile with main specs`, and no surface shows separate `sync`, `validate`, `verify` or
      `explore` chips.
- [x] 1.2 Rework the existing tests that pin the old layout so they assert the new one, and delete
      tests whose behaviour the specs remove. Affected tests include "Apply native menu dismisses
      …", "explore is a secondary …", "Planning detail explores …", "completed board and detail
      offer Verify only when configured", the Work Status chip-order tests and the archive split
      tests. Verify with `npm run build:panel && node --test test/panel.test.mjs`.

- [x] 1.3 Grow the Work Status frame when a card menu would be clipped, as design.md describes.
      Seam `test/panel.test.mjs`. First add a failing test: with two Complete cards at 360px, the
      upper card's archive menu ends inside the frame, `verify` can be chosen, and the reserved
      height is cleared after the menu closes.

## 2. Primary click and menu dispatch

- [x] 2.1 Make `apply` prepare the current-chat prompt on click on all three surfaces, and route
      menu selections through the stale capture. Seam `test/panel.test.mjs`. First add failing
      tests for these cases. Clicking `apply` replaces the composer draft without opening a menu.
      Opening and dismissing `⌄` with the keyboard returns focus to the trigger and dispatches
      nothing. A selection from a menu opened before the change's stage, the items or the context
      changed does not dispatch.
- [x] 2.2 Add `sync only` and `verify` dispatch to the board, and `archive without sync` to the
      board card and Work Status. Seam `test/panel.test.mjs`. First add failing tests for these
      cases. `sync only` composes the `openspec-sync-specs` prompt on each surface. `verify`
      composes the `openspec-verify-change` prompt without archiving. `archive without sync` on a
      board card and on a Work Status card calls the archive route with `skipSpecs`. While an
      archive is pending, `archive` and `archive without sync` are disabled on that surface.

## 3. Reconcile prompt

- [x] 3.1 Add `reconcilePrompt` to `src/panel/prompts.ts`, with the text in design.md, and wire
      `reconcile with main specs` on all three surfaces. Seam `test/panel.test.mjs`. First add a
      failing test: choosing it on In Progress change `add-login` leaves an unsent prompt that
      requests `openspec-update-change` for `add-login`, includes its recorded goal, asks for a
      comparison with the current main specs, and says to leave the main specs and code unchanged.

## 4. Worktree Apply from Work Status

- [x] 4.1 Move `runInWorktree` into `src/panel/worktree.ts` as `startWorktreeApply`, as design.md
      describes, with the board calling it unchanged. Verify that the existing worktree Apply tests
      ("new-worktree Apply delegates …", "worktree Apply preserves partial outcomes …", "worktree
      Apply resolves worktree ownership …", "Apply menu rejects a selection from a replaced chat …")
      pass without edits beyond the menu-item change from 1.2.
- [x] 4.2 Wire `apply in new worktree` on Work Status cards. Seam `test/panel.test.mjs`, fake host
      `startSession`. First add failing tests for these cases. Choosing it on Ready change
      `add-login` calls `startSession` with the Apply prompt and the change's tracked data, leaves
      the composer unchanged, and opens the session after a confirmed submission. A second choice
      while the first is pending is disabled. A session switch before the result arrives shows no
      toast in the new session and does not navigate.

## 5. Validate on every surface

- [x] 5.1 Anchor the Work Status validation flyout to the split action's wrapper. Rework the existing tests
      "session section validation opens a flyout …" and "… omits additional validation issues …"
      so they choose `validate` from the menu. Verify that both pass.
- [x] 5.2 Add board card validation toasts. Seam `test/panel.test.mjs` with a fake `/validate`
      route. First add failing tests for these cases. A valid result shows the success toast
      `add-login is valid.` Three non-INFO issues show the error toast with the count, the first
      message and `Open the change to see every issue.` The board does not reload in either case.
- [x] 5.3 Add the detail's inline validation region. Seam `test/panel.test.mjs`. First add failing
      tests for these cases. A valid result shows `Valid`. Issues are listed with level, location
      and message. A result that returns after the detail moved to another change, or after
      Refresh, is not shown.

## 6. Docs

- [x] 6.1 Update the README's board and Work Status action descriptions to the per-stage table in
      the proposal. Update the `/validate` note in AGENTS.md: the route serves `validate` on every
      surface. Verify by reading both against the specs in this change.

## 7. Verification

- [x] 7.1 Run `npm run check` and confirm it passes. Report any test not run, and say that
      Firefox and WebKit are not verified unless they were run.
- [x] 7.2 Live-host check per AGENTS.md "Live-host checks". Ask the user before choosing
      `apply in new worktree`, because it creates a real session and worktree. On a throwaway
      change in each stage, confirm that Work Status cards fit one action row, then exercise
      `apply`, `validate`, `reconcile with main specs` and `archive without sync` on Work Status
      and the board. Report what was exercised and what was not.

## Workflow follow-up

- Archive `archive-through-cli` and the stacked changes it depends on before archiving this one.
