# Spec Delta

## MODIFIED Requirements

### Requirement: Use OpenSpec workflow vocabulary consistently

Cards and detail SHALL offer these workflow sets, listing the stage default first here: Planning
`Propose`, `Explore`; Ready `Apply`, `Update`, `Explore`; In progress `Apply`, `Verify`, `Update`;
Complete `Archive`, `Verify`.

#### Scenario: Apply the use OpenSpec workflow vocabulary consistently constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

These display labels SHALL not change lowercase workflow identifiers, skills or prompt text. Active
cards SHALL show only the stage-default workflow as a primary split button and a secondary `More`
menu for the remaining workflows. Detail SHALL retain its full workflow-button set and existing
ordering, with the stage default styled primary and the others secondary. Stage headings and badges
SHALL use Planning, Ready, In progress and Complete. Refresh on every view SHALL be an icon-only
control named `Refresh`. Standard artefact labels SHALL remain Proposal, Specs, Design and Tasks;
custom artefact identifiers SHALL remain supported.

#### Scenario: Match actions across board and detail

- **WHEN** a user views a change in each of the four stages and opens its detail
- **THEN** both surfaces offer the same workflows for that stage
- **AND** the card exposes secondary workflows through `More` rather than separate split buttons
- **AND** `propose`, `explore`, `apply`, `update` and `verify` call `openspec-propose`,
  `openspec-explore`, `openspec-apply-change`, `openspec-update-change` and
  `openspec-verify-change` respectively
- **AND** `archive` archives through the OpenSpec CLI, and its `New chat` and `New worktree`
  destinations call `openspec-archive-change`

#### Scenario: Refresh is an icon

- **WHEN** the user views the board, a change or the project page
- **THEN** refresh shows only its icon and has the accessible name and tooltip `Refresh`

### Requirement: Workflow composition stays unsent and context-bound

Activating a workflow button other than `Archive` SHALL prepare an editable, unsent prompt that
replaces the open composer's text, including a fresh-chat draft.

#### Scenario: Apply the workflow composition stays unsent and context-bound constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Prompts SHALL name the change and skill without directory or root paths. Apply SHALL direct
completion of pending tasks and reporting of verification and blockers; Verify SHALL compare
implementation with planning artefacts and report gaps without archiving; Archive in a new chat or
worktree SHALL check archival prerequisites without assuming prior verification. `Archive`,
`Archive without sync` and `Archive all` follow the change-archiving requirements and are the only
workflow actions through which the panel changes OpenSpec files. Only the destinations `New chat`
and `New worktree`, and `Archive all` when an archive is not confirmed, SHALL create sessions.

#### Scenario: Compose without changing workflow state

- **WHEN** a workflow button other than `Archive` replaces an existing composer draft or a
  fresh-chat draft
- **THEN** its named skill and relevant guidance are present, filesystem paths are absent, and no
  send or session-creation request occurs
- **AND** no card moves or tasks are marked complete merely from composition

#### Scenario: Context replacement or composition failure

- **WHEN** the host rejects composition or an unrelated context replaces its destination while
  composition is pending
- **THEN** a failure is shown only in the still-current relevant context and no action is replayed
  into the replacement context

#### Scenario: Run in the created worktree session

- **WHEN** the user chooses `New worktree` for a workflow and the host creates its session
- **THEN** the ordinary workflow prompt is sent only in that session as its first message
- **AND** the prompt contains no planning-root path, copying instruction, or special
  external-planning workflow

### Requirement: Choose a workflow destination from its arrow

The card's primary workflow button and every workflow button in detail SHALL have an arrow opening a
menu named `Run <display label> in` with `New chat` and `New worktree`. The button's tooltip SHALL
say that it adds the prompt to the current chat and that the arrow runs it in a new chat or
worktree. `Archive` is the exception: its arrow and menu SHALL be named `More archive actions` and
list `Archive without sync`, a separator, `New chat` and `New worktree`, and its tooltip SHALL say
that it archives with the OpenSpec CLI, syncing specs first.

On cards, `More` SHALL open one flat menu containing each remaining stage workflow's destinations,
in stage workflow order. Each group SHALL contain `<Workflow> in current chat`,
`<Workflow> in new chat` and `<Workflow> in new worktree`, with separators between workflow groups
and no nested submenus.

Menus SHALL use host-consistent controls with keyboard operation and dismissal. Opening or
dismissing a menu SHALL NOT compose, create, send or archive anything. Unavailable changes, and
repeated launches or archives while one is pending, SHALL be disabled.

#### Scenario: Choose the current chat

- **WHEN** the user activates the primary workflow button itself, other than `Archive`, or chooses
  a secondary workflow's current-chat entry from `More`
- **THEN** that workflow prompt replaces the current composer draft without creating a session or
  worktree
- **AND** the prompt remains editable and unsent

#### Scenario: Dismiss or use the keyboard

- **WHEN** the user opens either an arrow menu or `More` with the keyboard and dismisses it without
  choosing an entry
- **THEN** focus returns to its trigger and no workflow request occurs

#### Scenario: Reject stale selection

- **WHEN** an open arrow or `More` menu belongs to a removed change or a context or stage that has
  since been replaced
- **THEN** choosing an entry does not dispatch the obsolete action

#### Scenario: Choose a secondary launch destination

- **WHEN** an In progress card's `More` menu is opened
- **THEN** its entries are `Verify in current chat`, `Verify in new chat`, `Verify in new worktree`,
  a separator, `Update in current chat`, `Update in new chat` and `Update in new worktree`
- **AND** choosing a new-chat or new-worktree entry uses the existing launch semantics and guards
  for that workflow and destination

#### Scenario: Keep detail controls unchanged

- **WHEN** the user opens an In progress change from its compact card
- **THEN** detail retains its separate Apply, Verify and Update split buttons in its existing order
- **AND** every arrow retains `New chat` and `New worktree`

### Requirement: Confirm bulk archiving from the board

The board SHALL offer `Archive all` immediately before `New change` at the right end of its bottom
bar, using a native secondary button, an archive icon and the same small control size.

#### Scenario: Apply the confirm bulk archiving from the board constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

It SHALL target completed active changes across the board, independently of search filtering. The
action SHALL be disabled without a resolved OpenSpec context, while the board is loading, when no
available Complete change is known, or while a run is pending. Activation SHALL open an accessible
confirmation dialogue explaining that it archives each completed change with the OpenSpec CLI,
syncing specs first, skips unfinished changes, and opens a new session only to fix archives that
fail. Controls SHALL be labelled `Cancel` and `Start archiving`. Cancellation, including Escape,
SHALL archive nothing, create no session and submit no prompt.

#### Scenario: Confirm or cancel

- **WHEN** the user activates `Archive all`
- **THEN** the dialogue opens without archiving anything, creating a session or submitting a prompt
- **AND** only `Start archiving` authorises the run; `Cancel` or Escape dismisses it without
  effects

#### Scenario: Filtered or empty board

- **WHEN** search hides a completed change
- **THEN** search does not narrow the bulk operation
- **AND** a board without any available Complete change has a disabled `Archive all` action

### Requirement: Launch one context-bound archive session

When an `Archive all` run leaves archives that were not confirmed, the extension SHALL create one
new session in the current project without creating a worktree, submit the fallback prompt as its
first message and preserve the current board/page, session selection and composer draft. The
extension SHALL reject an obsolete confirmation if its directory or OpenSpec context changed before
dispatch. Repeated activation during a pending run SHALL NOT start another run or session. Late
responses SHALL NOT cause navigation, redispatch or feedback in a replacement context. Launch
feedback SHALL describe a session working on the failures, not claim that they have been archived.

#### Scenario: Submit while preserving the board

- **WHEN** a run in the unchanged originating context leaves one failed archive
- **THEN** one session is created with the submitted fallback prompt
- **AND** the board stays open and the current draft and selected session remain unchanged

#### Scenario: Context changes or repeated clicks

- **WHEN** the context changes during a run, or the user repeats a pending run
- **THEN** no additional archive or session is started from that run or repeated activation
- **AND** a response after unrelated navigation does not navigate back or replay the run

### Requirement: Workflow prompts explicitly request skill invocation

Every generated workflow prompt SHALL ask the agent in ordinary prose to load and invoke the named
OpenSpec skill through its skill tool. The extension SHALL preserve user goal text, workflow
guidance, change identity, destinations and approval boundaries, and SHALL request rather than claim
invocation.

#### Scenario: Keep invocation independent of host injection

- **WHEN** the extension generates a workflow instruction
- **THEN** it uses bare skill names, not slash commands or dollar-prefixed mentions
- **AND** it asks for invocation before the workflow without relying on host skill injection
- **AND** it does not claim that the skill was loaded

#### Scenario: Prepare a per-change workflow

- **WHEN** a user prepares Explore, Propose, Apply or Verify in the current chat
- **THEN** the editable, unsent prompt explicitly requests loading and invoking `openspec-explore`,
  `openspec-propose`, `openspec-apply-change` or `openspec-verify-change` respectively through the
  agent's skill tool
- **AND** the generated workflow instruction uses neither a slash command nor a dollar mention
- **AND** the existing change-specific guidance and recorded goal or progress remain present

#### Scenario: Apply in a new worktree

- **WHEN** a user explicitly chooses new-worktree Apply
- **THEN** the submitted first message contains the same ordinary Apply prompt used for current-chat
  preparation, including the explicit request to invoke `openspec-apply-change`
- **AND** skill invocation does not depend on composer processing

#### Scenario: Archive completed changes in bulk

- **WHEN** an `Archive all` run leaves an archive that was not confirmed
- **THEN** the fallback prompt explicitly requests loading and invoking `openspec-archive-change`
  through the agent's skill tool

## REMOVED Requirements

### Requirement: Bulk archive prompts exclude unfinished changes

**Reason**: `Archive all` no longer sends a bulk prompt. The service refuses unfinished changes
before archiving each one.
**Migration**: See "Refuse changes that are not ready to archive" and "Archive all completed
changes directly" in `change-archiving`.
