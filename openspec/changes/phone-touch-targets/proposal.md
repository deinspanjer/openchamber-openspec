# Proposal

## Why

On a phone, most board, Change and Work Status controls are 28-40 CSS pixels: the SDK's coarse sizes
(36px buttons, tabs and menu triggers, 40px inputs), 28px card titles, 18px file disclosures and
split-button arrows about 23-27px wide. These are below the 44px minimum touch target, so taps miss
or hit a neighbouring control. Only document tab spacing, metadata chips and Work Status rows were
adjusted for touch before.

## What Changes

- On coarse pointers, make every interactive board, Change, Project, dialogue and Work Status
  control at least 44 CSS pixels high, and icon-sized controls at least 44 pixels wide. Fine-pointer
  sizes stay unchanged.
- Fit file disclosures, the search clear button and the reserved document height to the larger
  controls.
- Let the narrow Change footer wrap onto two rows on coarse pointers instead of fitting one row.
- Add one browser sweep that measures every visible control in the main views and dialogues at a
  390x844 touch viewport, as a guard for controls added later.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `viewer-layout`: Add the coarse-pointer 44px touch-target requirement; limit the one-row
  narrow-footer fit to fine pointers.
- `change-presentation`: Reserve document space using the touch-sized tab toolbar.
- `session-change-section`: Size Work Status icon controls to 44px on coarse pointers.

## Impact

- CSS in `panel/index.html` and `panel/status.html`, and browser tests in `test/panel.test.mjs`. No
  script, service, protocol, manifest or permission changes.
- Device insets, keyboard handling and focus behaviour on phones are separate changes.
