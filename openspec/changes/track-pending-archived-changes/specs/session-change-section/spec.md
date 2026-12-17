# Delta for session-change-section

## RENAMED Requirements

- FROM: `### Requirement: Display only active automatic changes`
- TO: `### Requirement: Display active and unlanded archived automatic changes`

## MODIFIED Requirements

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
the active listing, and SHALL look up every such link in one bounded request. Task counts for an
archived change that has not landed SHALL come from the scoped archived listing. The service SHALL
answer without running the CLI or Git when no archive folder matches a requested change.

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
- **THEN** the read makes one pending-archive request for every such link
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
