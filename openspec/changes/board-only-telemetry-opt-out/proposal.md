# Proposal

## Why

The Settings switch `OpenSpec telemetry` writes OpenSpec's global `telemetry.enabled`, so turning it
off also turns telemetry off in the user's terminal. Users who only want the board's background
commands to stay quiet (and not wait on telemetry requests) have no way to say so. Setting
`OPENSPEC_TELEMETRY=0` in OpenChamber's environment does not help: OpenChamber passes only an
allowlist of variables (PATH, HOME, locale, temp, XDG and Windows system variables) to extension
services, so `OPENSPEC_TELEMETRY` and `DO_NOT_TRACK` never reach the board's CLI calls.

## What Changes

- Add a second Settings switch, `Skip telemetry for the board's own CLI calls`, on by default. While
  it is on, the service starts every OpenSpec command with `OPENSPEC_TELEMETRY=0` in that child's
  environment only. The service's own environment and the user's terminal are unchanged.
- Keep `OpenSpec telemetry` as the global setting. Its description says that it also applies in the
  terminal, that the environment variables still turn it off there, and that OpenChamber does not
  pass those variables to the board.
- The board-only switch's description states the effective result: when on, the board's commands
  send no telemetry even if `OpenSpec telemetry` is on.
- The service keeps the choice in its own data folder (`OPENCHAMBER_SERVICE_DATA_DIR`), so it applies
  to every command, including when no panel is open, and survives service restarts. A missing or
  unreadable file means on.
- Both switches share one save path: an uncertain save is reconciled by one fresh read, and a failed
  save restores the previous position.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `extension-settings`: a board-only telemetry switch next to the global one, and the global switch
  is no longer the only way the extension affects telemetry.
- `cli-execution`: commands the service starts opt out of telemetry while the board-only mode is on.

## Impact

- `src/service/board-telemetry.ts` (new), `src/service/cli.ts`, `src/service/http.ts`,
  `src/service.ts`: setting store, child environment, `/settings/board-telemetry` route.
- `src/panel/client.ts`, `src/panel/settings-view.ts`: client call and switch.
- No new manifest permission: the data folder is provided to every service by OpenChamber 2.7.3,
  the manifest's existing floor.
