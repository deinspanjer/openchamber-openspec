# Tasks

## 1. Device metrics

- [x] 1.1 Add `src/panel/device.ts` with a pure `deviceLayout` that maps `ready.device` and the
      frame size to the covered keyboard height and home-indicator room, excluding the host's own
      frame shrink in either order of shrink and report, and a `mountDevice` that writes `--oc-keyboard`, `--oc-inset-bottom` and
      `data-pointer` on the root on every `ready` and frame resize.
- [x] 1.2 Call it from `src/panel.ts`'s `onReady` and dispose it on `pagehide`.

## 2. Layout

- [x] 2.1 In `panel/index.html`, centre open modal dialogues above `max(--oc-keyboard,
      --oc-inset-bottom)`, cap their height to the remaining frame less 32px and let them scroll.
- [x] 2.2 Pad every bottom bar by `--oc-inset-bottom`.
- [x] 2.3 Give the view scroller bottom room and scroll padding equal to `--oc-keyboard`, and
      scroll a focused text field into view when the covered height grows.

## 3. Verification

- [x] 3.1 In `test/panel.test.mjs`, cover `deviceLayout` on plain data: full-height, partly
      shrunk, and fully shrunk frames with the shrink before or after the report; a smaller
      keyboard-closed frame; rotation and a frame opened with the keyboard up; and inset room only
      while the keyboard is closed.
- [x] 3.2 In the fake-host browser suite, report a keyboard over a full-height frame with New change
      open and check Create is above it; then shrink the frame without a new report and check the
      dialogue is not lifted again; repeat with the frame shrunk before the report. Confirm the
      test fails without the dialogue rule, without the resize listener and without the
      reverse-order rule.
- [x] 3.3 Rerun the rc.2 phone reproduction against this branch and compare the before and after
      positions.
- [x] 3.4 Run `npm run check` and `openspec validate phone-keyboard-and-insets --strict`.
