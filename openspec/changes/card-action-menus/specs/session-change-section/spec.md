# Spec Delta

## MODIFIED Requirements

### Requirement: Offer workflow chips on each card

Each active change card SHALL show one action control: the stage's primary action as a split
button, the primary chip beside a `⌄` menu button named `More <primary> actions`. The menu SHALL
hold the stage's menu actions. A primary action with no menu actions SHALL show no menu button.
Cards SHALL have no `board` chip and no separate `sync`, `validate` or secondary chip. Activating
the primary chip, or a menu action that prepares a prompt, SHALL replace the open composer's text
with an unsent prompt and SHALL NOT send, create sessions or worktrees, or change OpenSpec files.
`archive`, `archive without sync`, `apply in new worktree` and `validate` SHALL behave as their own
requirements state. Opening or dismissing the menu SHALL NOT compose, write or request anything.

#### Scenario: Specs skipped

- **WHEN** a tracked Complete change's specs artefact is skipped
- **THEN** its archive menu offers no `sync only` and no `validate`

#### Scenario: Apply an in-progress change

- **WHEN** the user activates `apply` on an In Progress change
- **THEN** the composer holds the board's current-chat Apply prompt for that change, unsent

#### Scenario: Archive a complete change

- **WHEN** the user activates `archive` on a Complete change
- **THEN** the change is archived with its specs synced and the composer is unchanged
- **AND** if the archive does not succeed, the composer holds the fallback archive prompt

#### Scenario: Menu in a short section

- **WHEN** the user opens the menu of the upper of two tracked cards and the section is shorter than
  the menu
- **THEN** the section grows until every menu action is visible, and returns to its content height
  when the menu closes

#### Scenario: Dismiss the menu

- **WHEN** the user opens a card's `⌄` menu and dismisses it without choosing an action
- **THEN** focus returns to the menu button and no prompt, write or request occurs

#### Scenario: Session replaced while preparing

- **WHEN** the user switches session before composition completes
- **THEN** no feedback or composition is replayed into the replacement session

### Requirement: Choose stage chips from the configured workflows

The primary chip and menu actions SHALL follow the change's stage, its specs artefact and the
configured workflows. Delta specs exist unless the change's specs artefact is skipped or not yet
done; a schema without a specs artefact counts as having them:

| Stage | Primary chip | Menu actions, in order |
| --- | --- | --- |
| Planning | `ff` if configured, else `continue` if configured, else `propose` | `validate` when delta specs exist |
| Ready, In Progress | `apply` | `apply in new worktree`; `validate` when delta specs exist; `reconcile with main specs` when delta specs exist and `update` is configured |
| Complete | `archive` | `archive without sync`; `sync only` and `validate` when delta specs exist; `verify` when configured |

No stage SHALL offer `explore`.

#### Scenario: Planning with the core profile before specs

- **WHEN** the core set is configured and a tracked Planning change has no delta specs yet
- **THEN** its card shows `propose` and no menu button

#### Scenario: Planning with delta specs

- **WHEN** a tracked Planning change's specs artefact is done
- **THEN** its card shows `propose` and a menu offering only `validate`

#### Scenario: Planning with fast-forward

- **WHEN** `ff` is configured and a tracked change is in Planning
- **THEN** its primary chip is `ff`, and activating it composes a prompt for `openspec-ff-change`

#### Scenario: Planning with continue only

- **WHEN** `continue` is configured, `ff` is not, and a tracked change is in Planning
- **THEN** its primary chip is `continue`, and activating it composes a prompt for
  `openspec-continue-change`

#### Scenario: Ready with the core profile

- **WHEN** the core set is configured and a tracked Ready change has delta specs
- **THEN** its menu offers `apply in new worktree`, `validate` and `reconcile with main specs`, in that
  order

#### Scenario: Complete with verify

- **WHEN** `verify` is configured and a tracked Complete change has delta specs
- **THEN** its menu offers `archive without sync`, `sync only`, `validate` and `verify`, in that
  order

### Requirement: Validate a change on request

`validate` SHALL run OpenSpec validation for that change and show the result in a flyout anchored to
the card's action control: valid, or each reported issue. It SHALL change no files and SHALL run only
when chosen.

#### Scenario: Valid change

- **WHEN** the user chooses `validate` on a valid change
- **THEN** a flyout reports that the change is valid

#### Scenario: Invalid change

- **WHEN** validation reports issues
- **THEN** the flyout lists each issue's message and location

### Requirement: Fit the section to touch devices

On a coarse pointer every chip, including each half of a split action, SHALL be 28 CSS pixels tall,
with at least 8 CSS pixels between adjacent controls. The two halves of a split action SHALL join
without a gap. On either pointer, `＋ Track a change`, the footer's other controls, the `Tasks:`
line, task titles and the name control SHALL take no padding beyond their line of text. The section
SHALL fit a 320 CSS pixel width without horizontal overflow. On a fine pointer the cards SHALL keep
their compact height.

#### Scenario: Phone Status tab

- **WHEN** the section renders two tracked changes on a phone at 320px width
- **THEN** names, counts, bars, `Tasks:` lines, actions and the footer fit without horizontal
  scrolling
- **AND** each chip is 28px tall
- **AND** `＋ Track a change`, the footer controls, `Tasks:` lines, task titles and names are no
  taller than their line of text

#### Scenario: One action row

- **WHEN** a tracked change in any stage renders at 320px width
- **THEN** its action control occupies a single row

## ADDED Requirements

### Requirement: Start Apply in a new worktree from Work Status

`apply in new worktree` in a Ready or In Progress card's menu SHALL start Apply in a new worktree
session exactly as the board's new-worktree Apply does, including its tracked change, toasts and
recovery messages. While that request is pending the card's `apply in new worktree` SHALL be
disabled.

#### Scenario: Start from a card

- **WHEN** the user chooses `apply in new worktree` on Ready change `add-login`
- **THEN** a new worktree session receives the Apply prompt for `add-login` as its first message
- **AND** the open composer is unchanged

#### Scenario: Repeat while pending

- **WHEN** a new-worktree Apply for `add-login` is still pending
- **THEN** that card's `apply in new worktree` is disabled
