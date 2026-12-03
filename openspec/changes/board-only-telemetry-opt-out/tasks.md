# Tasks

## 1. Service

- [x] 1.1 Add `src/service/board-telemetry.ts`: read and cache the mode from
      `OPENCHAMBER_SERVICE_DATA_DIR/settings.json`, default on, serialised rename writes.
- [x] 1.2 Let `runOpenSpec` set `OPENSPEC_TELEMETRY=0` in the child environment only, and apply the
      mode in the service's command runner for every CLI call.
- [x] 1.3 Add `/settings/board-telemetry` (read, or write a boolean) and pass the data folder from
      the hosted service.

## 2. Panel

- [x] 2.1 Add `boardTelemetry` to the client.
- [x] 2.2 Build both telemetry switches from one save/read helper in `src/panel/settings-view.ts`;
      add `Skip telemetry for the board's own CLI calls` with a description of its effective result,
      and explain in the global switch that OpenChamber does not pass environment opt-outs to the
      board.

## 3. Tests

- [x] 3.1 Service: a CLI child sees `OPENSPEC_TELEMETRY=0` while the mode is on and no value while
      it is off, and the service's own environment is unchanged.
- [x] 3.2 Service: the mode survives a service restart; an unreadable file reads as on.
- [x] 3.3 Panel: the board-only switch writes `/settings/board-telemetry`, never the global setting.
- [x] 3.4 Run `npm run check`.
