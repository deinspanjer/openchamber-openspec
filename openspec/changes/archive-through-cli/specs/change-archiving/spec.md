# Spec Delta

## Purpose

Archive completed OpenSpec changes from the board through the OpenSpec CLI in one step, and hand an
agent only the archives that are not confirmed.

## ADDED Requirements

### Requirement: Archive a change through the OpenSpec CLI

`Archive` on a board card or in the change detail SHALL archive the change with the OpenSpec CLI in
its originating context, syncing its delta specs into the main specs first. It SHALL NOT compose a
prompt, send a message or create a session when the archive succeeds. The card and detail workflow
controls SHALL be disabled while the archive is pending, and repeated activation SHALL NOT start a
second archive.

#### Scenario: Unsynced change

- **WHEN** the user activates `Archive` on Complete change `add-login` whose delta specs are not in
  the main specs
- **THEN** the main specs gain its requirements and `add-login` moves to the archive
- **AND** no prompt is composed and no session is created

#### Scenario: Repeated activation

- **WHEN** the user activates `Archive` again while the first archive is pending
- **THEN** only one archive runs

### Requirement: Refuse changes that are not ready to archive

Immediately before archiving, the service SHALL read a fresh listing and status in the originating
context. It SHALL refuse a change that is no longer listed or no longer Complete, as the board
derives the stage from task counts and required planning artefacts, without running the archive. It
SHALL also refuse before running the archive when the request cannot leave time for the CLI to stop
after a timeout. A refusal SHALL show an error and SHALL NOT compose a prompt.

#### Scenario: Task unchecked since the board loaded

- **WHEN** the board shows `add-login` as Complete but a task is now unchecked
- **THEN** activating `Archive` reports that its tasks are incomplete and nothing is archived

#### Scenario: Planning artefact removed since the board loaded

- **WHEN** the board shows `add-login` as Complete but its proposal has since been deleted
- **THEN** activating `Archive` reports that planning is incomplete and nothing is archived

### Requirement: Report a successful archive

After a successful archive the extension SHALL show a success toast naming the change, close that
change's detail if it is open, and reload the board once. When the CLI reports warnings, the toast
SHALL list them and the change SHALL still count as archived.

#### Scenario: Archive with warnings

- **WHEN** the CLI archives `drop-legacy` and warns that a removed requirement was already absent
- **THEN** the toast names `drop-legacy` and shows the warning
- **AND** no prompt is composed

### Requirement: Hand an unconfirmed archive to the agent

When the CLI does not archive the change, returns output the extension cannot decode, or the outcome
is unknown, the extension SHALL replace the open composer's text with an unsent fallback prompt,
track the change in the current chat as current-chat workflows do, and show an error toast saying a
prompt is ready. It SHALL reload the board once to reconcile the outcome and SHALL NOT retry the
archive.

#### Scenario: Reworded synced requirement

- **WHEN** the CLI fails because an ADDED requirement already exists in the main spec
- **THEN** the composer holds an unsent prompt with that CLI output that asks for
  `openspec-archive-change`
- **AND** the change stays active

#### Scenario: Unknown outcome

- **WHEN** the archive request times out
- **THEN** the composer holds the fallback prompt and the toast does not claim the change was
  archived

### Requirement: Discard late archive results

An archive result SHALL produce no toast, prompt or reload after the project, planning target or
session that started it was replaced.

#### Scenario: Session replaced while pending

- **WHEN** the user switches session before the archive responds
- **THEN** no toast, prompt or reload appears in the new session

### Requirement: Fallback archive prompt carries the CLI evidence

The fallback prompt SHALL name each change, the command that ran and its raw output, shortened only
to fit the host's text limit. It SHALL ask the agent to load and invoke `openspec-archive-change`
through its skill tool, check the active and archived locations before attempting a fix, fix the
cause, sync without asking if the change still needs it, and archive only changes that are still
active and complete.

#### Scenario: Prompt content

- **WHEN** the CLI fails for `add-login` with `archive_spec_update_failed`
- **THEN** the prompt contains `add-login`, the archive command, the CLI's JSON output and a request
  to invoke `openspec-archive-change`

### Requirement: Archive without syncing

The `Archive` arrow menu on cards and in the detail SHALL offer `Archive without sync` before its
`New chat` entry, and Work Status's More SHALL offer it after `Archive`'s own entries. It SHALL
archive the change through the same path without updating the main specs. When that archive is not
confirmed, the extension SHALL report the CLI's reason in an error toast without composing a prompt.

#### Scenario: Archive without sync

- **WHEN** the user chooses `Archive without sync` for `tidy-docs`
- **THEN** `tidy-docs` is archived and the main specs are unchanged

#### Scenario: Archive without sync fails

- **WHEN** the CLI refuses `Archive without sync` for `tidy-docs`
- **THEN** an error toast shows the CLI's message and the composer is unchanged

### Requirement: Run one archive at a time

The service SHALL run at most one CLI archive at a time across every frame of the extension, the
board and Work Status alike. A second archive request while one runs SHALL be refused before
dispatch with a `Another archive is running` error and no unknown outcome. A request that timed out
SHALL keep the slot until its CLI call settles. The board SHALL also disable its Complete changes'
workflow controls and `Archive all` while one of its own archives runs.

#### Scenario: Archive from Work Status during Archive all

- **WHEN** Work Status's `Archive` is activated while the board's `Archive all` is archiving
- **THEN** the service refuses it before running the CLI, and Work Status shows the refusal

### Requirement: Archive all completed changes directly

After `Start archiving` is confirmed, `Archive all` SHALL archive each available Complete change
known to the board, one at a time, through the same path as `Archive`. When the run ends it SHALL
reload the board once and show one toast with the number archived out of the number attempted, the
changes refused with their reasons, and any failure session. A project, planning-target or session
change during the run SHALL stop further archives and suppress feedback.

#### Scenario: All succeed

- **WHEN** three Complete changes are archived without failures
- **THEN** a toast reports three of three archived, the board reloads once, and no session is
  created

#### Scenario: Context switched mid-run

- **WHEN** the user switches project after the first of two archives started
- **THEN** no further archive starts and no session or toast appears

### Requirement: Open one session for archive-all failures

When any archive in an `Archive all` run is not confirmed, the extension SHALL create one session in
the current project and submit one fallback prompt listing each such change with its command and raw
output. It SHALL create no session when every archive succeeds or is refused. The partial and
uncertain session launch reporting SHALL apply to this session.

#### Scenario: One fails

- **WHEN** of three changes one archives, one fails and one has an unchecked task
- **THEN** one session is created with a prompt naming only the failed change and its CLI output
- **AND** the toast reports one of three archived, names the refused change and its reason, and
  names the session
