import { GUEST_COMPOSE_TEXT_MAX, GUEST_TOAST_MAX } from "@openchamber/sdk";
import { bulkArchiveSkill } from "../contracts.js";

export type ArchiveFailure = { change: string; command: string; output: string };

/**
 * The one prompt that hands archives the CLI did not confirm to an agent, for the current chat
 * (one change) or the archive-all failure session (several). CLI output is shortened evenly so the
 * prompt fits the host's text limit.
 */
export function archiveFallbackPrompt(failures: readonly ArchiveFailure[]): string {
  const names = failures.map(({ change }) => `"${change}"`).join(", ");
  const heading =
    failures.length === 1
      ? `OpenSpec could not confirm a direct archive for change ${names}.`
      : `OpenSpec could not confirm direct archives for ${failures.length} changes: ${names}.`;
  const instruction =
    "Use your skill tool to load and invoke the openspec-archive-change skill for each change listed above. First check the active and archived change locations, because an archive may have completed despite the error. Use the CLI output as diagnostic data. Fix the cause, sync specs without asking if the change still needs it, and archive only changes that are still active with every task complete. Report what you changed.";
  const labels = failures.map(
    ({ change, command }) => `Change: "${change}"\nCommand: ${command}\nOutput:\n`,
  );
  let remaining =
    GUEST_COMPOSE_TEXT_MAX -
    heading.length -
    instruction.length -
    4 -
    labels.reduce((total, label) => total + label.length + 2, 0);
  const evidence = failures.map(({ output }, index) => {
    const allowance = Math.max(0, Math.floor(remaining / (failures.length - index)));
    const text =
      output.length <= allowance ? output : allowance ? `${output.slice(0, allowance - 1)}…` : "";
    remaining -= text.length;
    return `${labels[index]}${text}`;
  });
  return `${heading}\n\n${evidence.join("\n\n")}\n\n${instruction}`;
}

const bulkPrompt = `Archive all completed OpenSpec changes in this session's project/worktree.

Use your skill tool to load and invoke the ${bulkArchiveSkill} skill. Before its selection step, run openspec list --json and openspec status --change "<name>" --json for each change, honouring declared stores and the selected CLI root. A change qualifies only when every applicable planning artefact is done or explicitly skipped and it has a positive task total with all tasks complete. When the skill asks which changes to archive, offer only qualifying changes and recommend all of them. Skip any selected change that does not qualify; never use an incomplete-work override or infer verification from task counts.

Preserve the skill's spec-sync assessment, user choices and blockers. Report archived, skipped and blocked changes with reasons. If none qualify, make no OpenSpec mutations and report that outcome.`;

/**
 * Archive all launches a bulk-archive session when the discovered skills include it. `null` (the
 * skills read is pending or failed) or a list without it archives directly through the CLI.
 */
export function bulkArchivePrompt(installedSkills: readonly string[] | null | undefined) {
  return installedSkills?.includes(bulkArchiveSkill) ? bulkPrompt : null;
}

/** The CLI's first status message when its output is the JSON envelope, otherwise the output. */
export function archiveFailureReason(output: string): string {
  let reason = output;
  try {
    const value: unknown = JSON.parse(output);
    const status = (value as { status?: { message?: unknown }[] } | null)?.status;
    const message = Array.isArray(status) ? status[0]?.message : undefined;
    if (typeof message === "string" && message) reason = message;
  } catch {
    /* Non-JSON output is already the reason. */
  }
  return reason;
}

/** Keeps toast text within the host's limit. */
export const toastText = (text: string): string =>
  text.length <= GUEST_TOAST_MAX ? text : `${text.slice(0, GUEST_TOAST_MAX - 1)}…`;
