# Delta for session-change-section

## RENAMED Requirements

- FROM: `### Requirement: Display only active automatic changes`
- TO: `### Requirement: Display active and unlanded archived automatic changes`

## MODIFIED Requirements

### Requirement: Use session links instead of manual tracking lists

The section SHALL derive membership from real current-chat change links, whether created by Track or
ordinary workflow linking. It SHALL expose Untrack in this chat through More for active changes,
using the shared link semantics; an archived row that has not landed offers no Untrack. It SHALL NOT
read, write or delete legacy manual-tracking storage, create a saved visibility list, or add a
session picker, inline creation form, row disclosure or Collapse/Expand all control.

#### Scenario: Legacy manual list

- **WHEN** a session has a legacy saved list different from its current explicit links
- **THEN** the section uses only matching explicit links and does not access that saved list

#### Scenario: No matching change

- **WHEN** the scoped listing and required link coverage confirm no qualifying current-chat link
- **THEN** the section has no tracked rows
- **AND** changes are linked through Track in the main panel or existing workflow linking, not a
  separate Work Status tracking list

#### Scenario: Untrack from More

- **WHEN** Untrack in this chat succeeds for a Work Status row
- **THEN** that row disappears after authoritative link removal
- **AND** other changes and other chats' links remain untouched

### Requirement: Show borderless tracked-change rows

Each tracked active change SHALL use a borderless row with a passive activity icon, clickable name
and inline workflow controls, with More before the labelled primary and no separate destination
arrow. A slim native-themed bar underneath SHALL show meaningful progress using the main board's
task or planning-artefact metric. Exact progress and activity SHALL remain accessible and available
in enabled tooltips, without visible counts.

#### Scenario: Apply the show non-expandable activity and progress rows constraints

- **WHEN** the enabled section shows an active linked change
- **THEN** it uses the main List's workflow selection, primary captions, destinations and guards
- **AND** the primary action prepares the current-chat draft; More contains alternate destinations,
  applicable secondary workflows and Untrack in this chat
- **AND** More remains available when any of those choices are available and is omitted otherwise
- **AND** no labels, copied board toolbar or board stage-section controls are introduced
- **AND** rows add no individual border, card background or disclosure control
- **AND** the host's section surface is not duplicated by a guest wrapper
- **AND** no tracked-count caption, separate Open button, progress ring, goal, expansion toggle or
  hidden detail strip is introduced

#### Scenario: Complete change

- **WHEN** a tracked change has one completed task out of one
- **THEN** accessible progress reads `1 of 1 tasks complete` and the slim task bar is full
- **AND** no task-count caption is visible
- **AND** task completion does not imply running activity or verification

#### Scenario: Tasks added to a taskless change

- **WHEN** a tracked change has zero tasks
- **THEN** the row exposes `No tasks` without an invented task percentage or task progressbar
- **AND** any planning-artefact bar uses actual planning readiness, names that distinct metric
  accessibly and does not imply task completion
- **AND** its passive activity slot, name and applicable workflow controls remain
- **WHEN** a subsequent scoped read reports tasks
- **THEN** accessible exact task counts and the task progress bar update from those counts

#### Scenario: Planning progress

- **WHEN** a tracked planning change has current artefact readiness but no task progress
- **THEN** its bar reflects that artefact readiness using the main board's progress semantics
- **AND** exact artefact progress is accessible without a visible count or percentage caption

#### Scenario: Long name

- **WHEN** a name cannot fit alongside the native actions
- **THEN** it truncates accessibly before any action target is reduced

#### Scenario: Actions fit within the section

- **WHEN** the native workflow controls fit in the Work Status action strip
- **THEN** the full controls and the final primary button's native edge treatment are visible
  without horizontal scrolling or clipping at the strip or iframe edge

#### Scenario: Keyboard reveals a scrolled action

- **WHEN** the native controls cannot fit together, but each target can fit within the strip
- **THEN** native horizontal panning can fully reveal each action individually
- **AND** Tab and Shift+Tab reveal the full focused action, including the final primary button's
  trailing clearance; resizing preserves reveal of an applicable focused action
- **AND** revealing an action scrolls only the local strip, without reducing targets, moving focus
  away from the target or dispatching an action

#### Scenario: Refresh retains stale counts

- **WHEN** a same-context refresh is pending and already-shown rows still belong
- **THEN** those rows and their progress remain mounted and the retained rows and footer do not
  shift while the refresh control spins
- **AND** the rows remain inactive without inline loading text, counts retain their accessible
  `Last known` label and stale data enables no navigation, workflow or Untrack
- **AND** authoritative removal or context replacement still retires affected rows

#### Scenario: Archived row that has not landed

- **WHEN** a linked change is archived and its archive has not landed
- **THEN** its borderless row keeps the activity icon, name and archive progress, with a disabled
  name and no workflow controls, More or Untrack

### Requirement: Display active and unlanded archived automatic changes

Automatic tracking SHALL be intersected with the fresh active listing and the current chat's
archived changes that have not landed. An active change SHALL win over an archive of the same name.
Cached or legacy data SHALL not reintroduce landed, deleted or unrelated changes.

An archived change that has not landed SHALL follow the active rows and show its name, passive
activity, the archive's task progress and `Archived · not landed`. Its name SHALL not open the
board, and it SHALL offer no workflow actions, More or Untrack.

#### Scenario: Change archived

- **WHEN** a linked change leaves the active listing and its archive folder is missing from the base
  ref
- **THEN** its row stays, marked `Archived · not landed`, with the archive's task progress and a
  disabled name

#### Scenario: Archive lands

- **WHEN** a later read finds the archive folder in the base ref
- **THEN** the row disappears without a storage mutation

#### Scenario: Git cannot decide

- **WHEN** Git is missing, the checkout is outside a Git work tree, or planning is shared or
  external
- **THEN** the row disappears when the change is archived, without an error

### Requirement: Read scoped data for tracked-change workflows

Exact task counts SHALL come from the scoped active listing. Workflow stages and prompts SHALL use
current planning summaries only for qualifying linked listed changes, plus the normal skill/profile
read. The section SHALL NOT fetch task/document contents, prefetch unlinked changes' summaries or
reload the main board to populate its own rows. Missing or malformed data SHALL NOT become invented
workflow readiness.

The section SHALL request pending archives only for current-chat links whose change is missing from
the active listing, and SHALL look up every such link in requests of at most 32 links each. Each
request SHALL stand alone: a failed one SHALL keep its archived rows already shown as stale, SHALL
NOT block other requests or active rows, and SHALL show tracking as unavailable when no row remains.
Task counts for an archived change that has not landed SHALL come from the scoped archived listing.
The service SHALL answer without running the CLI or Git when no archive folder matches a requested
change.

#### Scenario: One tracked among many

- **WHEN** the project has many active changes but the current chat links to one
- **THEN** the section obtains a scoped listing and workflow data for only that tracked change
- **AND** no unlinked summaries, task contents or documents are read

#### Scenario: Initial rows reveal together

- **WHEN** the first read for the current context is in flight, awaiting the scoped listing, exact
  link coverage, selected summaries or skills/profile
- **THEN** the body footer and refresh spinner remain visible without counts-only rows, fabricated
  progress or a confirmed empty state
- **WHEN** the required reads settle for that same context
- **THEN** qualifying rows appear together in listing order with their applicable actions and actual
  task or planning-artefact progress; the footer may move once to make room
- **AND** a taskless row without a meaningful planning-artefact metric has no progress bar

#### Scenario: Workflow data unavailable

- **WHEN** a tracked change's summary or the skills/profile read settles unsuccessfully
- **THEN** the existing unavailable feedback remains and workflow actions are not enabled from
  cached counts
- **AND** only legitimately available progress is shown, and the failure is not converted into a
  ready stage, fabricated zero progress or `No tasks`

#### Scenario: Active links

- **WHEN** every current-chat link is in the active listing
- **THEN** the read makes no pending-archive request

#### Scenario: Linked change left the listing

- **WHEN** a current-chat link's change is missing from the active listing
- **THEN** the read looks up every such link, 32 links per pending-archive request
- **AND** later session snapshots with the same links do not trigger another read

#### Scenario: Archived link behind a deleted link

- **WHEN** the current chat links a deleted change and an archived change that has not landed
- **THEN** the archived change shows as `Archived · not landed`

#### Scenario: Links change during the lookup

- **WHEN** a session update changes the current chat's links while the pending-archive request is in
  flight
- **THEN** the section reads again with the new links

## ADDED Requirements

### Requirement: Decide landing with Git

The service SHALL treat an archived change as landed when its archive folder exists in the first
existing ref of `origin/HEAD`, `origin/main`, `origin/master`, `main` and `master`, otherwise
`HEAD`. An unborn `HEAD` SHALL count as an empty tree. Git SHALL run read-only, within the request
deadline and output bounds, without inherited `GIT_*` variables. The manifest SHALL declare `git` in
the service's `exec` list.

#### Scenario: Archive committed on a branch

- **WHEN** an archive folder is committed on a worktree branch and `main` lacks it
- **THEN** the change is pending until the branch is merged into `main`

#### Scenario: Uncommitted archive

- **WHEN** an archive folder exists only in the working tree
- **THEN** the change is pending

#### Scenario: Same change archived twice

- **WHEN** two pending archive folders share a change name
- **THEN** the latest dated folder supplies the counts, and an undated folder counts as oldest
