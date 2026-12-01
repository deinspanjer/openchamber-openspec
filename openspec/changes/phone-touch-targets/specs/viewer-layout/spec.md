# Spec Delta

## ADDED Requirements

### Requirement: Controls are touch-sized on coarse pointers

On a coarse pointer, every visible interactive control in the board, Change, Project, dialogues,
menus and Work Status SHALL be at least 44 CSS pixels high and 44 CSS pixels wide. This includes
buttons, split-button arrows, menu items, tabs, switches, text fields, the search clear button and
file disclosures. Links inside document prose are exempt, as inline text. Fine-pointer sizes SHALL
remain unchanged. Larger user text scales MAY make controls larger, never smaller.

#### Scenario: Phone viewport

- **WHEN** the board is shown at 390x844 CSS pixels on a coarse pointer
- **THEN** no visible control in the board, its menus, New change, Archive all, Settings, Change,
  Delete, Project or Work Status is smaller than 44x44 CSS pixels

#### Scenario: Mouse device

- **WHEN** the same views are shown on a fine pointer
- **THEN** controls keep their existing SDK sizes

#### Scenario: Collapsed label input

- **WHEN** the Labels row is collapsed to zero height
- **THEN** its clipped input is not a separate target; tapping the labels box reveals it at 44px

## MODIFIED Requirements

### Requirement: Bottom bars put utilities left and actions right

Each bottom bar SHALL place utility controls at its left end and action controls at its right end.

#### Scenario: Apply the bottom bars put utilities left and actions right constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The board SHALL show settings, help and refresh at the left, and `Archive all` then `New change` at
the right. The change view SHALL show delete, refresh, then a small muted absolute refresh date/time
at the left, and its workflow buttons at the right with the stage default last. The project page
SHALL show refresh at the left; its right-side authoring controls SHALL remain absent while their
release constant is false.

At Board/Change panel widths up to 640 CSS pixels, the refresh time SHALL be hidden, restoring above
that width without a read. Use the SDK compact horizontal button metrics and 4px group gaps to keep
the widest three-workflow set alongside utilities on one row at 360px at the reference text scale on
fine pointers. On coarse pointers the 44px touch targets MAY wrap the actions onto a second row.
Keep touch target sizes, labels, keyboard focus and all arrow-menu destinations. Larger user text
scales or smaller widths SHALL retain wrapping rather than clipping controls.

#### Scenario: Narrow Change footer

- **WHEN** the Change view is 360 CSS pixels wide with Ready's three workflow buttons
- **THEN** its timestamp is hidden and, on a fine pointer, utilities and actions fit one row at the
  reference text scale
- **AND** on a coarse pointer the controls wrap without clipping or horizontal overflow
- **WHEN** the panel grows beyond 640 CSS pixels
- **THEN** the retained refresh time is visible again without another read

#### Scenario: Compare the board and change view

- **WHEN** the user opens a change from the board
- **THEN** refresh stays at the bottom left and the bottom right switches from `Archive all` and
  `New change` to the change's workflow buttons

#### Scenario: Open the project page

- **WHEN** the user opens the project page
- **THEN** its bottom bar shows refresh at the left and no authoring controls while they are
  deferred

### Requirement: Workflow groups share consistent gaps

Workflow groups on cards and in the Change footer SHALL have 6 CSS pixels between groups. Footers at
widths up to 640 CSS pixels SHALL use 4px between groups. Each split button SHALL remain joined to
its own dropdown. Existing action ordering, keyboard access, touch target sizes and wrapping SHALL
remain intact.

#### Scenario: Compare card and Change workflows

- **WHEN** a card and a Change footer wider than 640px show multiple workflow groups
- **THEN** each has 6px between workflow groups and no gap inside a split button

#### Scenario: Fit the narrow footer

- **WHEN** a 360px Change view shows Ready's three workflow groups at the reference text scale on a
  fine pointer
- **THEN** groups have 4px gaps and fit beside utilities on one row
- **AND** larger text scales or smaller widths wrap controls rather than clipping them
