# Spec Delta

## MODIFIED Requirements

### Requirement: Settings opens from the board's bottom bar

The board's bottom bar SHALL show a gear icon button with the accessible name and tooltip `Settings`
as its first control.

#### Scenario: Apply the settings opens from the board's bottom bar constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Activating it SHALL open a modal dialog titled `Settings` with exactly two heading levels: the
Settings root and the peer sections `Extension`, `OpenSpec` and `About`. Extension SHALL contain
Tooltips. OpenSpec SHALL contain OpenSpec telemetry, `Skip telemetry for the board's own CLI calls`
and a labelled Workflows group with Apply, without another heading level. About SHALL identify both the CLI and extension and retain the CLI
update notice. The dialog SHALL retain its right-aligned ghost `Close` control (accessible name
`Close settings`) and Escape dismissal.

When the current project is confirmed to have no OpenSpec root, an area without a Project heading
SHALL precede preferences with a native SDK `Set up OpenSpec` button. It SHALL close Settings and
open the existing setup confirmation. The section SHALL be absent for any existing root, a broken
planning root or no selected project, using the board's existing discriminator without another
discovery read. Missing skills SHALL NOT make setup available.

#### Scenario: Open and close settings

- **WHEN** the user activates the gear and then presses Escape
- **THEN** the dialog opens and then closes, leaving the board unchanged

#### Scenario: Distinguish Settings ownership

- **WHEN** the user opens Settings
- **THEN** Extension, OpenSpec and About are peer sections beneath Settings
- **AND** Workflows is a labelled control group within OpenSpec, not another heading tier
- **AND** About covers both CLI and extension information

### Requirement: The telemetry switch sets OpenSpec's own setting

`OpenSpec telemetry` SHALL be a switch showing OpenSpec's global `telemetry.enabled` setting, on
when unset, with concise anonymous-usage guidance and the OPENSPEC_TELEMETRY/DO_NOT_TRACK caveat.
Its description SHALL say that the setting also applies in the terminal and that OpenChamber does
not pass those environment variables to the board. Changing the switch SHALL write that setting.
Apart from this switch, the extension SHALL change telemetry only through the board-only mode, which
affects only the commands the extension starts.

#### Scenario: Turn telemetry off

- **WHEN** the user turns the switch off
- **THEN** OpenSpec's global `telemetry.enabled` becomes false and the switch shows off

#### Scenario: Write fails

- **WHEN** writing the setting fails
- **THEN** the switch returns to its previous position and a host-native toast shows the error

## ADDED Requirements

### Requirement: The board can skip telemetry for its own commands

`Skip telemetry for the board's own CLI calls` SHALL be a switch, on by default, showing the
service's board-only telemetry mode. Changing it SHALL write only that mode, never OpenSpec's global
`telemetry.enabled`. Its description SHALL state the effective result: when on, the board's own
commands send no telemetry even when `OpenSpec telemetry` is on, and the terminal is unaffected; when
off, the board's commands follow `OpenSpec telemetry`.

#### Scenario: Turn the board-only mode off

- **WHEN** the user turns the switch off
- **THEN** the board's commands follow the global setting, and the global setting is unchanged

#### Scenario: Global telemetry on, board-only mode on

- **WHEN** `OpenSpec telemetry` shows on and the board-only switch is on
- **THEN** the board-only switch's description says the board's own commands send no telemetry

### Requirement: The board-only switch recovers from failed saves

A failed save of the board-only switch SHALL restore its previous position with a host-native toast.
A save with an unknown outcome SHALL be reconciled by one fresh read, and the switch SHALL stay
disabled until a read succeeds.

#### Scenario: Save outcome unknown

- **WHEN** the service reply to a board-only save is lost
- **THEN** the panel reads the mode once and shows what it read, without retrying the save
