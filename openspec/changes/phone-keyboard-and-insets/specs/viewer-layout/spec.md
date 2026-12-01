# Spec Delta

## MODIFIED Requirements

### Requirement: Bottom bar controls have equal vertical spacing

Every bottom bar SHALL leave 12 CSS pixels between its top edge and the top of its control row, and
12 CSS pixels between the bottom of its control row and its bottom edge, plus the host-reported
bottom inset while the on-screen keyboard is closed. A one-pixel separator SHALL remain visible
immediately above the bar without adding height to it.

#### Scenario: Show one control row

- **WHEN** a bottom bar shows its controls in one row
- **THEN** the controls have equal 12px gaps to the bar's top and bottom edges
- **AND** the separator remains visible above the bar

#### Scenario: Wrap controls at narrow widths

- **WHEN** the bottom bar's controls wrap onto multiple rows at a narrow viewport width
- **THEN** the first row has a 12px gap above it and the last row has a 12px gap below it
- **AND** all controls remain reachable without horizontal page overflow

#### Scenario: Clear the home indicator

- **WHEN** the host reports a bottom inset, such as an iPhone's 34px home indicator, and no keyboard
- **THEN** the bottom bar's control row ends 12px above that inset
- **AND** when the keyboard opens the bar drops the inset, which the keyboard covers

## ADDED Requirements

### Requirement: Keyboard coverage excludes the host's frame shrink

The panel SHALL apply the host's reported device metrics on every `ready` and every frame resize.
It SHALL treat as covered only the part of the reported keyboard that the host has not already
removed by shrinking the frame below its keyboard-closed height at the same width. A shrink seen
before the keyboard is reported SHALL count as the host's only when it takes the whole keyboard.

#### Scenario: Frame already shrunk by the host

- **WHEN** the host shrinks the frame by the keyboard's height and still reports that height
- **THEN** no part of the frame counts as covered, and an open dialogue keeps its keyboard-closed
  height

#### Scenario: Frame shrunk before the keyboard is reported

- **WHEN** the host shrinks the frame by the keyboard's height first and reports the keyboard
  afterwards
- **THEN** no part of the frame counts as covered

#### Scenario: Smaller keyboard-closed frame

- **WHEN** the frame becomes shorter for a host layout change, by less than the keyboard's height,
  and the keyboard then covers the full frame
- **THEN** the whole reported keyboard counts as covered

#### Scenario: No keyboard-closed height for this width

- **WHEN** the frame opened with the keyboard up, or rotated while it was up
- **THEN** the whole reported keyboard counts as covered

#### Scenario: Desktop host

- **WHEN** the host reports no keyboard and no insets, or no device at all
- **THEN** dialogues, bottom bars and the scroller keep their existing positions and spacing

### Requirement: Dialogues and fields stay above the on-screen keyboard

An open modal dialogue SHALL be centred in the frame's part above the covered region and the bottom
inset, no taller than that part less 32px, and scroll when its content is taller. The view scroller
SHALL let a focused field scroll above the covered region.

#### Scenario: Full-height frame

- **WHEN** the host keeps the frame at full height and reports a 336px keyboard while New change is
  open
- **THEN** the dialogue's fields, Cancel and Create are all above the keyboard
