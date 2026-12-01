# Design

## Context

`ready.device` is `{ formFactor, pointer, insets, keyboard }` (SDK `DOCUMENTATION.md`). The host
computes it in `packages/ui/src/lib/guests/useHostDevice.ts` and re-sends `ready` only when a field
changes, so rotation and the keyboard reach the frame as a new `ready`, but a frame resize alone
does not.

## Host semantics (evidence)

All paths are in the OpenChamber host checkout, `packages/ui/src`.

- `keyboard` is `max(readMobileKeyboardVar('--oc-keyboard-inset'), innerHeight -
  visualViewport.height - visualViewport.offsetTop)` (`lib/guests/useHostDevice.ts`, `readKeyboard`).
  It is the keyboard's overlap with the host window, not with the frame.
- A phone extension panel is mounted in `MobileWorkspaceDrawer`, whose root is
  `oc-keyboard-inset-surface ... fixed inset-0` (`apps/MobileWorkspaceDrawer.tsx:364`).
- iOS app (Capacitor, keyboard `resize: 'none'`): on `keyboardWillShow` the host sets
  `--oc-keyboard-inset` to the keyboard height; when the rise settles it sets `--oc-kb-surface` to
  the same height and dispatches `oc:keyboard-settled` (`apps/mobileNativeChrome.ts`, show handler
  and settle timer). `:root.oc-capacitor-app .oc-keyboard-inset-surface { bottom:
  var(--oc-kb-surface) }` (`styles/mobile.css`) then raises the drawer's bottom edge, so the frame
  **shrinks by the keyboard height**, and `useHostDevice` (listening for `oc:keyboard-settled`)
  publishes `keyboard` equal to that same height. The tablet workspace panel sits in
  `.oc-mobile-app-shell`, whose height drops by `--oc-kb-layout` in the same way.
- Android app: the WebView window resizes (`apps/DOCUMENTATION.md`, "Android's native keyboard
  resize owns viewport height"), so the frame shrinks; any `--oc-keyboard-inset` it reports would
  likewise be already taken.
- Mobile browser, default `resize-content` mode: the viewport meta carries
  `interactive-widget=resizes-content` (`lib/mobileKeyboardMode.ts`). Chromium resizes the layout
  viewport, so the frame shrinks and the visual-viewport overlap is 0. WebKit ignores the key, so
  on iOS Safari and home-screen web apps the layout viewport, the fixed drawer and the frame keep
  their full height and `keyboard` is the visual-viewport overlap. The `native` mode drops the key,
  with the same full-height result in every browser.

So the fork's mapping (`--oc-keyboard` = reported keyboard) is correct for full-height frames but
double-lifts in the iOS app: a 390×844 phone with a 336px keyboard gets a 508px frame and a dialogue
capped at 508 − 336 − 32 = 140px, with Goal, Cancel and Create scrolled out of it.

## Decisions

### Lift only the overlap the host did not already remove

`deviceLayout` (pure, `src/panel/device.ts`) remembers the frame's keyboard-closed height. With the
keyboard up, the host's shrink is `closed height − current height` at the same width, and the lift
is `max(0, keyboard − shrink)`. Full-height frames keep the whole report; the iOS app gets 0; a
partial shrink keeps the remainder.

The frame re-applies on its own `resize` as well as on `ready`, because a frame shrink does not
cause a new `ready`. In the iOS app the two arrive in either order: the settle timer sets
`--oc-kb-surface` (the frame shrinks) and then dispatches `oc:keyboard-settled`, after which
`useHostDevice` reads the metrics in a `requestAnimationFrame` and the host posts `ready`. The
frame's `resize` event and that `ready` message are separate tasks, so the frame can see 390×508
while the last report still says keyboard 0. Taking that 508 as the closed height would lift the
full 336px again when the report lands.

So the closed height has two parts: the tallest keyboard-closed size since the last width change,
and the latest one. A shrink while the report says no keyboard stays unexplained until the next
report with a keyboard. Then:

- If the unexplained shrink takes the whole keyboard (within 2px of rounding), it was the host's
  keyboard shrink, and the tallest size is the closed height. The host evidence supports this test:
  the iOS app raises the drawer by `--oc-kb-surface`, which is the same `keyboardHeight` it
  reports through `--oc-keyboard-inset`, and the tablet shell drops by `--oc-kb-layout`, also that
  height.
- Otherwise it was a host layout change (for example Safari's toolbar), and the latest size is the
  closed height. A genuinely smaller closed frame therefore never reduces the lift for a keyboard
  that covers it, so dialogue buttons stay visible.

Once a report with a keyboard resolves it, both parts take the chosen height, so later resizes and
keyboard height changes while the keyboard stays up use the same reference. A rare misreading
remains: a layout change that shrinks the closed frame by at least the keyboard's height, followed
by a keyboard over a full-height frame, would be taken as the host's shrink.

When the keyboard closes, the iOS shell returns to full height at once. If the frame regrows
before the `keyboard: 0` report arrives, the frame lifts by the stale report for that moment; the
next report clears it.

Without a comparable closed height (the frame mounted with the keyboard up, or a rotation changed
the width while it was up) the frame is treated as full height. A needless lift only makes a
dialogue shorter and scrollable; a missing lift hides its buttons.

Alternative rejected: `screen.height − innerHeight`. The frame sits below the drawer's tab strip and
the status bar, so that difference is never the keyboard shrink.

### Home-indicator room only while the keyboard is closed

`--oc-inset-bottom` is `insets.bottom` while `keyboard` is 0 and 0 otherwise: the keyboard covers
the home indicator, and in a shrunk frame the footer already sits on the keyboard. This mirrors the
host shell's `max(0, bottom-safe − kb-layout)` padding.

### Dialogues use the frame's visible region

Every rc.2 dialogue is a native modal `<dialog>` styled by `dialog:not(.detail)`, so one rule sets
`inset-block-end: max(keyboard, inset)` and caps `max-height` to the remaining `100dvh` less 32px,
with `overflow-y: auto`. The rule is not limited to coarse pointers: both variables are 0 elsewhere.

The inline Goal and Labels editors are not dialogues. The shared scroller gets bottom padding and
`scroll-padding-bottom` equal to `--oc-keyboard`, and a focused text field is scrolled into view
when the lift grows.

## Risks / Open questions

- Android app: `MobileWorkspaceDrawer` also carries `oc-bottom-safe-surface`, which pads the drawer
  by `--oc-safe-area-bottom` on Android (`styles/mobile.css`), while `ready.device.insets.bottom`
  reports the same value. The frame then sits above the inset already, and the footer pads by it a
  second time. The frame cannot tell from its own geometry, so this is left as a cosmetic gap to
  raise with the host.
- The keyboard emulation in tests is an overlay plus a `ready` report; no device recording exists.
