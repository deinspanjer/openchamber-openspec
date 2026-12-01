# Proposal

## Why

On phones the board ignores `ready.device`. Where the host keeps the frame at full height while the
on-screen keyboard is open (iOS Safari and home-screen web apps, and the "native" keyboard mode),
the keyboard covers the New change dialogue's Goal field and its Cancel and Create buttons
([jaythomasonprojects/openchamber-openspec#9](https://github.com/jaythomasonprojects/openchamber-openspec/issues/9)).
On iPhones the board and detail footers also overlap the 34px home-indicator area, where a swipe can
trigger the system gesture instead of the button
([jaythomasonprojects/openchamber-openspec#10](https://github.com/jaythomasonprojects/openchamber-openspec/issues/10),
home-indicator part only).

## What Changes

- Map the host's `ready.device` to root CSS variables on every `ready` push and on every frame
  resize: `--oc-keyboard` (keyboard pixels that still cover the frame), `--oc-inset-bottom` (home
  indicator room) and a `data-pointer` attribute.
- Lift only the keyboard overlap the host has not already removed by shrinking the frame. The iOS
  app shrinks the frame above the keyboard and still reports the keyboard's full height, so lifting
  by the report would count the keyboard twice.
- Centre every open modal dialogue (create, delete, archive all, setup, settings) in the frame's part
  above the keyboard and home indicator, capped to that height and scrollable.
- Pad the bottom bars of the board, change and project views by the home-indicator inset while the
  keyboard is closed.
- Give the shared scroller bottom room and scroll padding equal to the keyboard overlap, and bring a
  focused text field into view when the overlap grows, so the inline Goal and Labels editors can be
  scrolled above the keyboard.

Out of scope: touch-target sizes (the 44px part of #10) and automatic focus changes. The Work Status
frame is content-sized, has no dialogues or bottom bar, and is unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `viewer-layout`: bottom bars clear the home indicator; dialogues and the scroller respect the
  keyboard's overlap with the frame.

## Impact

- Panel only: `src/panel/device.ts` (new), `src/panel.ts`, `panel/index.html` and
  `test/panel.test.mjs`. No service, protocol, permission, dependency or CLI change.
- Desktop and fine-pointer hosts report zero insets and keyboard, so their layout is unchanged.
