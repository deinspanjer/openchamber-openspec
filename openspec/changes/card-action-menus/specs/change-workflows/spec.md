# Spec Delta

## MODIFIED Requirements

### Requirement: Select an Apply destination through a native menu

Ready and In Progress changes SHALL show `apply` as a split button on board cards, detail and Work
Status cards. Activating `apply` SHALL prepare the Apply prompt in the current chat. Its `⌄` menu
SHALL offer `apply in new worktree` first, using host-consistent controls with keyboard operation and
dismissal. Opening or dismissing the menu SHALL NOT compose, create, or send anything. Unavailable
changes and repeated worktree requests while pending SHALL be disabled. A stale Apply activation or
selection SHALL NOT dispatch after the change ceases to be applicable.

#### Scenario: Choose the current chat

- **WHEN** the user activates `apply` on an applicable card or detail
- **THEN** the Apply prompt replaces the current composer draft without opening a menu or creating
  a session or worktree

#### Scenario: Dismiss or use the keyboard

- **WHEN** the user opens the `⌄` menu with the keyboard and dismisses it without selecting an
  action
- **THEN** focus returns to a usable invoking control and no workflow request occurs

#### Scenario: Reject stale selection

- **WHEN** an open Apply menu belongs to a removed change or a context or stage that has since been
  replaced
- **THEN** choosing `apply in new worktree` does not dispatch the obsolete action

### Requirement: Use OpenSpec workflow vocabulary consistently

Cards and detail SHALL label the Planning primary action by the configured workflows (`ff`,
`continue` or `propose`), both ready and in-progress implementation actions `apply`, and the
completed primary action `archive`. `verify` SHALL be an item in the archive menu, separate from
archiving and shown only when the verify workflow is configured. Board stage headings and detail
badges SHALL use Planning, Ready, In Progress and Complete. The board's manual reload action SHALL be
labelled `refresh`. These are presentations of existing CLI-derived progress, not new persisted
states. Standard artefact labels SHALL remain Proposal, Specs, Design and Tasks; custom artefact
identifiers SHALL remain supported.

#### Scenario: Match actions across board and detail

- **WHEN** the core set is configured and a user views a change in each of the four stages and opens
  its detail
- **THEN** the primary labels match on both surfaces; Planning, Ready and In Progress call
  `openspec-propose`, `openspec-apply-change` and `openspec-apply-change` respectively, and
  Complete archives through the OpenSpec CLI
- **AND** Complete offers no `verify`

#### Scenario: Verify configured

- **WHEN** the verify workflow is configured and a user opens a Complete change's archive menu on a
  card or detail
- **THEN** the menu offers `verify`, which prepares a prompt calling `openspec-verify-change` without
  archiving

### Requirement: Sync prepares a spec-sync prompt

`sync only` in a Complete change's archive menu SHALL replace the open composer's text with an
unsent prompt asking the agent to load and invoke the `openspec-sync-specs` skill for that change,
naming the change without paths and asking it not to archive. It SHALL NOT send or change files. No
other stage SHALL offer a sync action.

#### Scenario: Prepare sync

- **WHEN** the user chooses `sync only` on Complete change `add-login`
- **THEN** the composer holds an unsent prompt requesting `openspec-sync-specs` for OpenSpec change
  `add-login`

#### Scenario: Before Complete

- **WHEN** a change is in Planning, Ready or In Progress
- **THEN** no card or detail offers `sync only`

### Requirement: Workflow prompts explicitly request skill invocation

Every generated workflow prompt SHALL use ordinary prose to ask the agent to load and invoke the
appropriate named OpenSpec skill through its skill tool before performing that workflow. Generated
workflow instructions SHALL use bare skill names rather than slash commands or dollar-prefixed
mentions, without relying on host skill injection. User-supplied goal text SHALL remain unchanged.
Existing workflow guidance, change identity, destinations and approval boundaries SHALL remain
unchanged. The extension SHALL request skill invocation, not claim that a skill was loaded.

#### Scenario: Prepare a per-change workflow

- **WHEN** a user prepares Propose, Fast-forward, Continue, Apply, Reconcile, Sync or Verify in the
  current chat
- **THEN** the editable, unsent prompt explicitly requests loading and invoking `openspec-propose`,
  `openspec-ff-change`, `openspec-continue-change`, `openspec-apply-change`,
  `openspec-update-change`, `openspec-sync-specs` or `openspec-verify-change` respectively through
  the agent's skill tool
- **AND** the generated workflow instruction uses neither a slash command nor a dollar mention
- **AND** the existing change-specific guidance and recorded goal or progress remain present

#### Scenario: Apply in a new worktree

- **WHEN** a user explicitly chooses new-worktree Apply
- **THEN** the submitted first message contains the same ordinary Apply prompt used for current-chat
  preparation, including the explicit request to invoke `openspec-apply-change`
- **AND** skill invocation does not depend on composer processing

#### Scenario: Archive completed changes in bulk

- **WHEN** an archive-all run leaves failures
- **THEN** the fallback prompt explicitly requests loading and invoking `openspec-archive-change`
  through the agent's skill tool

## REMOVED Requirements

### Requirement: Explore from a Planning change card

**Reason**: The Planning primary action already asks the user when the purpose is unclear, and the
extra chip pushed Work Status cards onto a second row.
**Migration**: Ask the agent to explore the change in chat, or invoke `openspec-explore` directly.

## ADDED Requirements

### Requirement: Offer the same stage actions on every change surface

Board cards and the board detail SHALL show the primary action and menu actions that
session-change-section's stage table gives Work Status cards, as a split button with a `⌄` menu
button named `More <primary> actions`. A primary action with no menu actions SHALL show no menu
button.

#### Scenario: Same Ready actions

- **WHEN** a Ready change with delta specs shows on a board card, in the detail and on a Work Status
  card, with the core set configured
- **THEN** each shows `apply` with a menu offering `apply in new worktree`, `validate` and
  `reconcile with main specs`, in that order

#### Scenario: Planning without delta specs

- **WHEN** a Planning change has no delta specs
- **THEN** its board card and detail show the Planning primary action and no menu button

### Requirement: Reconcile a change with the main specs

`reconcile with main specs` SHALL replace the open composer's text with an unsent prompt that asks
the agent to load and invoke `openspec-update-change` for the change. The prompt SHALL ask the agent
to compare the change's delta specs with the current main specs, keep compatible edits, ask the
user about conflicting intent, and revise only the change's own artefacts.

#### Scenario: Prepare reconcile

- **WHEN** the user chooses `reconcile with main specs` on In Progress change `add-login`
- **THEN** the composer holds an unsent prompt requesting `openspec-update-change` for OpenSpec
  change `add-login`
- **AND** the prompt asks the agent to compare its delta specs with the current main specs and to
  leave the main specs and code unchanged

#### Scenario: Update not configured

- **WHEN** the configured workflows exclude `update`
- **THEN** no card or detail offers `reconcile with main specs`

### Requirement: Validate a change from the board

`validate` on a board card or in the detail SHALL run OpenSpec validation for that change, change no
files and run only when chosen. The detail SHALL list the result inline: valid, or each issue's
message and location. A board card SHALL report the result in a toast: valid, or the issue count
and the first issue's message, followed by `Open the change to see every issue.`

#### Scenario: Invalid change from a card

- **WHEN** the user chooses `validate` on board card `add-login` and validation reports 3 issues
- **THEN** a toast reports 3 issues with the first issue's message and points to the change's detail
- **AND** the board does not reload

#### Scenario: Valid change in the detail

- **WHEN** the user chooses `validate` in the detail of a valid change
- **THEN** the detail shows that the change is valid

#### Scenario: Stale result

- **WHEN** the detail moves to another change or context before validation returns
- **THEN** the late result is not shown
