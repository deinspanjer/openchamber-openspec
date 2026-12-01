# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Display only active automatic changes`
- TO: `### Requirement: Display active and unlanded archived automatic changes`

## MODIFIED Requirements

### Requirement: Track automatically with exact directory coverage

Tracking SHALL be scoped to project, checkout, OpenSpec root, planning target and session.

#### Scenario: Apply the track automatically with exact directory coverage constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The section SHALL resolve at most one eligible change: the first matching extension-owned change
item, otherwise the session's exact worktree name. A change is eligible when it is in the fresh
active listing or is an archived change that has not landed. It SHALL not parse titles or
conversation text.

The snapshot project, session record's project/directory/id and attached item's directory/root/
planning/change identity SHALL match. The exact directory's coverage SHALL be ready before inferring
either a link or its absence. Aggregate project topology errors SHALL not override ready directory
coverage. Missing, loading or errored directory coverage SHALL not become empty success.

#### Scenario: Attached change

- **WHEN** an authoritatively covered session has a matching scoped item for `add-login`
- **THEN** the section shows `add-login` if it is in the fresh active listing

#### Scenario: Aggregate topology failure

- **WHEN** the aggregate sessions snapshot is in error but this exact directory's coverage is ready
- **THEN** the matching session and change item remain usable without weakening identity checks

#### Scenario: Unknown coverage

- **WHEN** the exact directory's session metadata is still loading or failed
- **THEN** inference stays pending or unavailable, not a saved empty list

#### Scenario: Worktree fallback

- **WHEN** there is no matching item and the session's worktree name equals an active change
- **THEN** that change is shown without suffix stripping

### Requirement: Display active and unlanded archived automatic changes

Automatic tracking SHALL be intersected with the fresh active listing and the archived changes that
have not landed. An active change SHALL win over an archive of the same name. Cached or legacy data
SHALL not reintroduce landed, deleted or unrelated changes.

An archived change that has not landed SHALL show its name, activity, the archive's task counts and
`Archived · not landed`. Its Open SHALL be disabled.

#### Scenario: Change archived

- **WHEN** the automatic change leaves the active listing and its archive folder is missing from the
  base ref
- **THEN** its row stays, marked `Archived · not landed`, with the archive's task counts and a
  disabled Open

#### Scenario: Archive lands

- **WHEN** a later read finds the archive folder in the base ref
- **THEN** the row disappears without a storage mutation

#### Scenario: Git cannot decide

- **WHEN** Git is missing, the checkout is outside a Git work tree, or planning is shared or
  external
- **THEN** the row disappears when the change is archived, without an error

### Requirement: Read progress from the scoped listing

Task counts SHALL come from the fresh scoped active listing, or for an archived change that has not
landed, from the scoped archived listing. The section SHALL fetch neither task contents,
per-change planning status nor board-wide summaries. Section-only workflow summary projections and
prompt builders SHALL be removed.

The section SHALL request pending archives only when a tracking candidate (a scope-matching linked
item or the exact worktree name) is missing from the active listing, and SHALL look up every such
candidate in one bounded request. The service SHALL answer without running the CLI or Git when no
archive folder matches a requested change.

#### Scenario: One tracked among many

- **WHEN** the project has many active changes
- **THEN** one scoped listing supplies progress without per-change summary or task reads

#### Scenario: Active link

- **WHEN** the linked change is in the active listing
- **THEN** the read makes no pending-archive request

#### Scenario: Linked change left the listing

- **WHEN** the linked change is missing from the active listing
- **THEN** the read makes one pending-archive request
- **AND** later session snapshots with the same candidates do not trigger another read

#### Scenario: Archived link behind a deleted link

- **WHEN** the session's first linked change was deleted and a later linked change is archived but
  not landed
- **THEN** the later change shows as `Archived · not landed`

#### Scenario: Links change during the lookup

- **WHEN** a session update changes the candidates while the pending-archive request is in flight
- **THEN** the section reads again with the new candidates

## ADDED Requirements

### Requirement: Decide landing with Git

The service SHALL treat an archived change as landed when its archive folder exists in the first
existing ref of `origin/HEAD`, `origin/main`, `origin/master`, `main` and `master`, otherwise
`HEAD`. An unborn `HEAD` SHALL count as an empty tree. Git SHALL run read-only, within the request
deadline and output bounds, without inherited `GIT_*` variables. The manifest SHALL declare `git`
in the service's `exec` list.

#### Scenario: Archive committed on a branch

- **WHEN** an archive folder is committed on a worktree branch and `main` lacks it
- **THEN** the change is pending until the branch is merged into `main`

#### Scenario: Uncommitted archive

- **WHEN** an archive folder exists only in the working tree
- **THEN** the change is pending

#### Scenario: Same change archived twice

- **WHEN** two pending archive folders share a change name
- **THEN** the latest dated folder supplies the counts, and an undated folder counts as oldest
