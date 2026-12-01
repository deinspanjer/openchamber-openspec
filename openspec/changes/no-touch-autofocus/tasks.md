# Tasks

Rebuild the panel bundle (`npm run build:panel`) before focused runs, for example
`node --test --test-name-pattern='board focus after closing|create dialogue opens|removing a label by touch' test/panel.test.mjs`.

## 1. Device signal and focus rule

- [x] 1.1 Add `src/panel/device.ts` with `applyDevice`, `isTouch` and `autoFocus`; record
      `ready.device` in the controller's ready handler.

## 2. Board fallbacks (issue #8)

- [x] 2.1 Route the Delete and Back-without-card fallbacks through one board helper: Search when it
      can take focus, otherwise the Project and specs button.
- [x] 2.2 Add fine and coarse regressions in `test/panel.test.mjs`; confirm the coarse case fails
      with touch detection disabled and with Delete restored to Search.

## 3. Sweep of other text-field focus

- [x] 3.1 Open the New change dialogue with focus on Cancel on touch; regress both pointers.
- [x] 3.2 Keep label chip and suggestion focus inside the label box without focusing its input on
      touch; skip the refocus after a save. Detect chip taps from the event's dispatch path.
- [x] 3.3 Regress a touch label removal that saves when focus leaves; confirm it fails without the
      label-box fallback.
- [x] 3.4 Confirm that the setup, settings, archive, delete and project views focus only buttons or
      disabled fields, and leave them unchanged.

## 4. Verification

- [x] 4.1 `openspec validate no-touch-autofocus --strict` and `npm run check`.
