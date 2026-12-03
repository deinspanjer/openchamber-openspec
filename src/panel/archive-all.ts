import type { ArchiveResult } from "../contracts.js";
import type { ArchiveFailure } from "./archive-prompt.js";

export type ArchiveRun = {
  archived: string[];
  /** Archives the CLI did not confirm; these go to the agent. */
  failed: ArchiveFailure[];
  /** Changes the service refused before running the CLI, such as unfinished ones. */
  refused: { change: string; reason: string }[];
};

/**
 * Archives `targets` one at a time. `archive` returns null to stop the run before the next
 * change, for example after a context switch; the whole run then returns null.
 */
export async function archiveSequentially(
  targets: readonly string[],
  archive: (change: string) => Promise<ArchiveResult> | null,
): Promise<ArchiveRun | null> {
  const run: ArchiveRun = { archived: [], failed: [], refused: [] };
  for (const change of targets) {
    const pending = archive(change);
    if (!pending) return null;
    let result: ArchiveResult;
    try {
      result = await pending;
    } catch (caught) {
      run.refused.push({
        change,
        reason: caught instanceof Error && caught.message ? caught.message : "Refused",
      });
      continue;
    }
    if (result.outcome === "archived") run.archived.push(change);
    else run.failed.push({ change, command: result.command, output: result.output });
  }
  return run;
}
