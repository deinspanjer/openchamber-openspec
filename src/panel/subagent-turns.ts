import type { GuestSessionRecord } from "@openchamber/sdk";

type TurnRecord = Pick<GuestSessionRecord, "id" | "parentId" | "activity">;

/**
 * Whether a direct or nested subagent of the shown session finished a turn between two project
 * session snapshots. A finished turn is a known active state followed by `idle`. The shown session
 * itself is excluded because its own lifecycle events report its turns.
 */
export function finishedDescendantTurn(
  shown: string | null,
  previous: readonly TurnRecord[] | null,
  next: readonly TurnRecord[],
) {
  if (!shown || !previous) return false;
  const byId = new Map(next.map((session) => [session.id, session]));
  return previous.some(({ id, activity }) => {
    if (id === shown || activity === "idle" || activity === "unknown") return false;
    const session = byId.get(id);
    if (session?.activity !== "idle") return false;
    const seen = new Set([id]);
    for (let parent = session.parentId; parent && !seen.has(parent);) {
      if (parent === shown) return true;
      seen.add(parent);
      parent = byId.get(parent)?.parentId ?? null;
    }
    return false;
  });
}
