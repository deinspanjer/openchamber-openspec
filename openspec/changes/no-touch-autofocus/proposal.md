# Proposal

## Why

On a phone, calling `focus()` on a text field can open the on-screen keyboard, which covers a large
part of the screen although the user did not ask to type. Upstream issue
[#8](https://github.com/jaythomasonprojects/openchamber-openspec/issues/8) reports two such paths in
1.3.0-rc.2: deleting a change always focuses **Search changes**, and **Back** from detail focuses
Search when the change's card has left the board. A sweep of the panel found two more: the New
change dialogue opens with focus in the name field, and the label editor moves focus into its input
after a chip or suggestion tap and after a save.

## What Changes

- Read the host's device report (`ready.device`) on every ready snapshot. A coarse pointer or a
  phone form factor counts as touch; a host without the report counts as non-touch, which keeps
  rc.2's behaviour.
- On touch, automatic focus never enters a text field:
  - Delete, and Back with no card to return to, focus the board's **Project and specs** heading
    button instead of Search.
  - The New change dialogue opens with focus on **Cancel**.
  - Label chip and suggestion taps keep focus inside the label box without focusing its input, so
    leaving the box still saves. Goal and label saves do not refocus the field.
- Keyboard and mouse devices keep rc.2's focus targets unchanged.
- A chip's Remove tap is no longer mistaken for a tap on the label box. rc.2 already treated it that
  way, but focus was in the input anyway, so the mistake had no visible effect.
- Taps on a text field, or on the label box around it, still focus it and open the keyboard.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `viewer-layout`: adds a requirement that automatic focus moves avoid text fields on touch devices.

## Impact

- Code: new `src/panel/device.ts`; `src/panel/controller.ts` (device report, Delete and Back
  fallbacks), `src/panel/create-dialog.ts` (initial focus), `src/panel/metadata-view.ts` (label and
  save focus, chip-tap detection).
- Tests: `test/panel.test.mjs` adds a host device report and covers Back-without-card and Delete on
  fine and coarse pointers, the create dialogue's initial focus on both, and a touch label removal
  that saves when focus leaves.
- No service, protocol, permission or dependency changes. Insets and keyboard-height layout are out
  of scope.
