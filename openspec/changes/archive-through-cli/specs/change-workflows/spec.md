# Spec Delta

## MODIFIED Requirements

### Requirement: Work Status reuses per-change workflow semantics

Work Status rows SHALL use the same stage/profile availability, exact captions, primary selection,
secondary workflow order and destination rules as the main List. Current-chat actions SHALL prepare
unsent drafts and track through the same owned operation as Track in this chat, except `Archive` and
`Archive without sync`, which archive through the OpenSpec CLI as change-archiving requires; only
explicit New chat or Apply's New worktree SHALL create sessions. Shared context, pending,
partial-outcome and no-automatic-retry safeguards SHALL apply.

#### Scenario: Work Status menu presentation

- **WHEN** the user opens More in Work Status
- **THEN** one host popover lists the primary workflow's New chat, then New worktree for Apply only;
  when Archive is the primary, `Archive without sync` comes first
- **AND** destination labels name the workflow, for example `Apply in new chat`
- **AND** applicable secondary workflows follow in their existing order and destination groups
- **AND** applicable `Untrack in this chat` is the final, separate non-workflow entry
- **AND** the main panel retains its split buttons and separate More choices

#### Scenario: Prepare Apply from Work Status

- **WHEN** a ready current-chat Work Status row offers Apply and the user selects its main action
- **THEN** the normal named workflow prompt replaces the current composer draft, editable and unsent
- **AND** the existing exact link is retained without attaching a composer chip or sending
- **AND** no session/worktree is created or task completed merely by composition

#### Scenario: Choose an explicit destination

- **WHEN** the user chooses New chat or Apply's New worktree from Work Status's More menu
- **THEN** the normal workflow launch targets the originating project and checkout as applicable
- **AND** its automatic change link, first-message submission, guarded navigation and partial or
  uncertain outcome handling match the main panel
- **AND** the host popover selection is validated in its originating context and dispatched at most
  once, rather than trusting a child frame's captured data as current authority

#### Scenario: Change state or chat changes before dispatch

- **WHEN** the stage, availability, current chat or planning context changes after a row renders
- **THEN** its obsolete workflow action is not composed or launched into the replacement context

### Requirement: Use OpenSpec workflow vocabulary consistently

Cards and detail SHALL offer available stage candidates from "Select the first available stage
candidate". Default sets, primary first, SHALL remain: Planning `Propose`, `Explore`; Ready `Apply`,
`Update`, `Explore`; In progress `Apply`, `Verify`, `Update`; Complete `Archive`, `Verify`.

#### Scenario: Apply the use OpenSpec workflow vocabulary consistently constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Display labels SHALL not change lowercase workflow identifiers, skills or prompt text. Fast-forward
SHALL display as `Fast-forward` for the `ff` workflow. Active cards and detail SHALL show only the
first available stage candidate as a labelled primary split button. Card, Compact, List and detail
SHALL retain one secondary `More` menu at every width when secondary workflows or Untrack in this
chat are available. No More SHALL appear when neither is available, and archived cards/rows SHALL
have no workflow or Untrack controls. Workflow allocations SHALL remain trailing-aligned, with
`More` before primary in visual and keyboard order. Only unavoidable constrained List action-strip
overflow SHALL scroll locally, with full-button panning and keyboard reveal; captions SHALL remain
exact and single-line, never renamed or replaced by icon-only primaries. More SHALL remain a single
icon-only horizontal three-dot button without a disclosure arrow or internal separator, named
`More`, with a preference-aware tooltip. Detail's footer SHALL preserve its delete and refresh
controls separately from workflow controls. Stage headings and badges SHALL use Planning, Ready, In
progress and Complete. Refresh on every view SHALL be icon-only, named `Refresh`. Standard artefact
labels SHALL remain Proposal, Specs, Design and Tasks; custom artefact identifiers SHALL remain
supported.

#### Scenario: Match actions across board and detail

- **WHEN** a user views Card, Compact or List in each of the four stages and opens its detail
- **THEN** both surfaces offer the same workflows for that stage
- **AND** secondary workflows use More rather than separate split buttons
- **AND** Propose, Fast-forward, Continue, Explore, Apply, Update and Verify request their
  corresponding named OpenSpec skills
- **AND** Archive archives through the OpenSpec CLI, and its New chat destination requests
  `openspec-archive-change`
- **AND** those eight primary captions remain exactly unchanged, fully labelled on a single line
  with native font scaling; Fast-forward has no shortened alias

#### Scenario: Match secondary-before-primary placement

- **WHEN** a user views active Card, Compact, List or detail with the default action sets
- **THEN** applicable More precedes the primary split button at the row's right allocation
- **AND** tab order follows that visual order without horizontal page overflow
- **AND** More and primary retain the shared positive 6px border-to-border gap in Card, Compact,
  List and the Change footer at every width, text size and scroll position, with More closed or
  open, while primary and destination remain joined without a gap
- **AND** primary is Propose for Planning, Apply for Ready and In progress, and Archive for Complete
- **AND** More lists Explore for Planning, Update then Explore for Ready, Verify then Update for In
  progress, and Verify for Complete
- **AND** applicable Untrack in this chat is separate from those unchanged workflow groups

#### Scenario: Disclose More without splitting it

- **WHEN** a user activates More by pointer, touch or keyboard
- **THEN** one focusable horizontal three-dot button named `More` opens the menu
- **AND** it has no visible More text, disclosure arrow or divider
- **AND** the primary split button keeps its existing arrow and divider

#### Scenario: Refresh is an icon

- **WHEN** the user views the board, a change or the project page
- **THEN** Refresh shows only its icon and keeps its accessible name and tooltip

#### Scenario: Retain native targets and disclosure guards

- **WHEN** the compact icon trigger is used with a coarse pointer, or its change is pending or
  replaced
- **THEN** its visible target remains at least 44×44px where interactive
- **AND** disabled, captured-menu, context, link-membership and workflow-availability guards apply
- **AND** opening or dismissing More neither composes nor launches a workflow nor untracks a change

#### Scenario: Compact and narrow List retain secondary controls

- **WHEN** Compact mode is selected at any width or List is at or below 640px panel width
- **THEN** applicable More remains in layout, keyboard navigation and the accessibility tree before
  primary
- **AND** the stage/profile-aware primary action and its destination arrow remain reachable
- **AND** Change retains the same secondary workflows and destinations
- **WHEN** full Board is selected on a phone
- **THEN** applicable More and primary destinations remain reachable without reducing native targets

#### Scenario: No secondary or archived workflows

- **WHEN** the current profile/stage offers only one workflow and Untrack is unavailable
- **THEN** its primary and destination arrow remain without More or reserved More space
- **WHEN** the current profile/stage offers only one workflow and the current chat links to the
  change
- **THEN** More remains available for Untrack in this chat
- **WHEN** an archived change is shown in any presentation
- **THEN** neither primary, More, Untrack nor a workflow destination is offered

#### Scenario: Reach full actions through exceptional List scrolling

- **WHEN** full native List actions cannot fit after optional labels, name width and the optional
  name-to-actions gap have yielded, preserving the More-to-primary gap
- **THEN** only the action strip permits native horizontal scrolling, not the whole row or page
- **AND** every button retains its full unchanged single-line caption, native font and at least
  44×44px coarse-pointer target, without overlap or internal label clipping
- **AND** controls need not be visible simultaneously, but native panning and keyboard focus reveal
  fully expose each More, primary and destination button
- **AND** Tab, Shift+Tab and resize/typography/mode reconciliation retain full visibility of the
  focused applicable trigger without scrolling the page or dispatching an action
- **AND** Card/Compact geometry, their label folding, roomy List labels and the toolbar remain
  outside this local-overflow exception

#### Scenario: Open a native menu after revealing its trigger

- **WHEN** a user activates More or the destination arrow while its focus reveal has queued a local
  action-strip scroll
- **THEN** that first activation waits for the strip's actual scroll event and is honoured only
  while the captured context, control, focus and enabled state remain valid
- **AND** an obsolete deferred activation neither opens a menu nor dispatches a workflow or Untrack
- **AND** the native menu remains visible and interactive outside the strip's clipping boundary
- **AND** native Escape, outside-scroll and resize dismissal remain without global scroll
  suppression, timing guesses or automatic menu reopening
- **AND** availability, pending, disabled and captured-menu guards remain unchanged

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

Workflow destination arrows and per-change More in Board Card, Compact and List and in Change SHALL
use the pinned SDK dropdown when the host reports desktop and the existing host popover on phone,
tablet or unknown form factor.

The stage-default primary arrow SHALL open `Run <display label> in` with New chat, then New worktree
for Apply only. Tooltips SHALL describe current-chat preparation and only offered destinations.
`Archive` is the exception: its arrow and menu SHALL be named `More archive actions` and list
`Archive without sync`, a separator and New chat, and its tooltip SHALL say that it archives with
the OpenSpec CLI, syncing specs first. More SHALL preserve existing labels and list remaining
workflows in stage order, current chat then new chat in separated groups, with no submenus or
worktree entries. Where More also offers Archive itself, as in Work Status, its current-chat entry
SHALL be named `Archive` and be followed by `Archive without sync`. These choices SHALL be the same
on both surfaces. Opening or dismissing SHALL NOT compose, create, send or archive. Unavailable or
pending launches or archives SHALL be disabled.

#### Scenario: Choose the current chat

- **WHEN** the user activates the main-panel primary workflow other than `Archive`, or a secondary
  current-chat entry
- **THEN** that workflow replaces the composer draft without creating a session or worktree
- **AND** the prompt remains editable and unsent

#### Scenario: Dismiss or use the keyboard

- **WHEN** the user opens a main-panel workflow destination or More menu with the keyboard on either
  surface and dismisses without selecting
- **THEN** the menu offers native controls for keyboard navigation, selection and dismissal
- **AND** focus returns to its trigger and no workflow request occurs

#### Scenario: Reject stale selection

- **WHEN** a retained main-panel menu belongs to a removed change or replaced context or stage
- **THEN** selecting an entry does not dispatch the obsolete action

#### Scenario: Choose a secondary launch destination

- **WHEN** an In progress change uses the default sets and its More menu is opened in any Board
  presentation or in Change, on either surface
- **THEN** Verify's current-chat and new-chat entries precede Update's entries with a separator
- **AND** new-chat entries retain existing launch semantics and guards

#### Scenario: Keep detail controls unchanged

- **WHEN** an In progress change uses the default sets and is opened from its card
- **THEN** detail shows More followed by Apply
- **AND** More offers Verify before Update, with current-chat and new-chat destinations
- **AND** Apply's arrow offers New chat then New worktree
- **AND** delete and refresh keep their existing behaviour

#### Scenario: Use the same destination policy at every stage

- **WHEN** the user opens any card or detail workflow menu
- **THEN** Propose, Fast-forward, Continue, Explore, Update, Verify and Archive have no worktree
  destination
- **AND** Apply offers New chat then New worktree in both surfaces
- **AND** all offered workflows retain current-chat preparation and new-chat launch

#### Scenario: Select from a host popover on a phone

- **WHEN** a phone user opens a main-panel workflow menu
- **THEN** the host presents a native bottom sheet
- **AND** selecting an offered destination closes that opening and the existing owner dispatches the
  selected action at most once
- **AND** current-chat composition remains unsent
- **AND** explicit New chat and Apply's New worktree preserve existing launch and uncertain-outcome
  safeguards

### Requirement: Confirm bulk archiving from the board

The board SHALL offer `Archive all` immediately before `New change` at the right end of its bottom
bar, using a native secondary button, an archive icon and the same small control size.

#### Scenario: Apply the confirm bulk archiving from the board constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

It SHALL target completed active changes across the board, independently of text search and label
filtering. The action SHALL be disabled without a resolved OpenSpec context, while the board is
loading, when no available Complete change is known, or while a run or another direct archive is
pending. Activation SHALL open an accessible confirmation dialogue explaining that it archives each
completed change with the OpenSpec CLI, syncing specs first, skips unfinished changes, and opens a
new session only to fix archives that fail. Controls SHALL be labelled `Cancel` and
`Start archiving`. Cancellation, including Escape, SHALL archive nothing, create no session and
submit no prompt.

#### Scenario: Confirm or cancel

- **WHEN** the user activates `Archive all`
- **THEN** the dialogue opens without archiving anything, creating a session or submitting a prompt
- **AND** only `Start archiving` authorises the run; `Cancel` or Escape dismisses it without effects

#### Scenario: Filtered or empty board

- **WHEN** search or a label condition hides a completed change
- **THEN** neither restriction narrows the bulk operation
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
before archiving each one. **Migration**: See "Refuse changes that are not ready to archive" and
"Archive all completed changes directly" in `change-archiving`.
