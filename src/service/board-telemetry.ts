import { randomUUID } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { serviceError } from "./cli.js";

const SETTINGS_FILE = "settings.json";
const KEY = "boardTelemetryOptOut";

export type BoardTelemetry = {
  /** Whether the board's own CLI calls opt out of OpenSpec telemetry. */
  optOut(): Promise<boolean>;
  setOptOut(value: boolean): Promise<boolean>;
};

/**
 * Keeps the board-only telemetry opt-out in the service's own data folder. The service is the only
 * writer, so the value is read once and then cached. A missing or unreadable file means the opt-out
 * is on: an ambiguous setting must not start sending telemetry. Without a data folder (tests, or a
 * host that provides none) the choice lasts for the process only.
 */
export function createBoardTelemetry(dataDir?: string): BoardTelemetry {
  const file = dataDir ? join(dataDir, SETTINGS_FILE) : undefined;
  let current: Promise<boolean> | undefined;
  let writes: Promise<unknown> = Promise.resolve();
  const stored = async (): Promise<Record<string, unknown>> => {
    if (!file) return {};
    try {
      const value: unknown = JSON.parse(await readFile(file, "utf8"));
      return value && typeof value === "object" && !Array.isArray(value)
        ? (value as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  };
  // A read waits for every write the service already accepted, so a client reconciling an
  // uncertain save observes that write rather than the value it replaced.
  const optOut = () =>
    writes.then(() => (current ??= stored().then((settings) => settings[KEY] !== false)));
  const setOptOut = (value: boolean): Promise<boolean> => {
    const write = writes.then(async () => {
      if (file) {
        const temporary = `${file}.${randomUUID()}.tmp`;
        try {
          await writeFile(temporary, JSON.stringify({ ...(await stored()), [KEY]: value }), {
            mode: 0o600,
          });
          await rename(temporary, file);
        } catch {
          await rm(temporary, { force: true }).catch(() => {});
          throw serviceError(
            "SETTINGS_WRITE_FAILED",
            "The board telemetry setting could not be saved.",
            500,
          );
        }
      }
      current = Promise.resolve(value);
      return value;
    });
    writes = write.catch(() => {});
    return write;
  };
  return { optOut, setOptOut };
}
