# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Archive without syncing from the board detail`
- TO: `### Requirement: Archive without syncing from any change surface`

## MODIFIED Requirements

### Requirement: Archive without syncing from any change surface

Work Status cards, board cards and the board detail of a Complete change SHALL show its primary
action as a split button: `archive` beside a `⌄` menu button named `More archive actions`. The menu
SHALL offer `archive without sync` first, which archives the change through the same path without
updating the main specs.

#### Scenario: Archive without sync

- **WHEN** the user chooses `archive without sync` for `tidy-docs` on a board card, in the board
  detail or on a Work Status card
- **THEN** `tidy-docs` is archived and the main specs are unchanged

#### Scenario: Repeat while pending

- **WHEN** an archive of `tidy-docs` is pending on a surface
- **THEN** that surface's `archive` and `archive without sync` are disabled
