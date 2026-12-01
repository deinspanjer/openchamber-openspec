import { GUEST_COMPOSE_TEXT_MAX, GUEST_TOAST_MAX } from "@openchamber/sdk";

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
