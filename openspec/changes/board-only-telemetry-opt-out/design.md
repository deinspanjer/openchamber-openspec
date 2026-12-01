# Design

## Context

rc.2's `OpenSpec telemetry` switch reads `openspec config list` and writes
`openspec config set telemetry.enabled`. The earlier fork behaviour (commit bc1738c) always set
`OPENSPEC_TELEMETRY=0` for the board's commands. This change offers that behaviour as a setting
beside the global switch instead of replacing it.

## Decisions

### Store the mode in the service's data folder

The setting must apply to every command the service runs, including when no panel is open, and
survive restarts. Panel extension storage is not readable by the service, and OpenSpec's global
config is shared with the terminal. OpenChamber gives each service `OPENCHAMBER_SERVICE_DATA_DIR`,
which survives restarts and updates and is removed with the extension, so the service owns
`settings.json` there. The service is its only writer, so it reads the file once and caches it.
Writes are serialised and replace the file by rename.

A missing or unreadable file means the mode is on. An ambiguous setting must not start sending
telemetry, and on is the default the fork's users already had. Without a data folder (tests) the
choice lasts for the process.

### Opt out per child, not per service

`runOpenSpec` sets `OPENSPEC_TELEMETRY=0` only in the spawned child's environment. The service's
`process.env` is unchanged, so nothing else in the process is affected. The explicit
`openspec version --check` used by About still checks for updates: OpenSpec applies the telemetry
signals only to its implicit background check.

### Do not detect environment opt-outs

The comparison with the fork noted that the global switch can read on while `OPENSPEC_TELEMETRY` or
`DO_NOT_TRACK` is set. OpenChamber does not pass those variables to services, so the service cannot
observe the user's shell and would always report none. The global switch's description says this
instead of showing a status that is always empty.

### One save path for both switches

The board-only switch reuses the global switch's save behaviour: disable during the save, restore the
previous position on failure, reconcile an unknown outcome with one fresh read and keep the switch
disabled until a read succeeds. The settings view builds both from one helper.
