import type { GuestSessionsSnapshot } from "@openchamber/sdk";
import type { BoardScope } from "./client.js";

export function contextKey(scope: BoardScope): string {
  return JSON.stringify([
    scope.projectId,
    scope.directory,
    scope.root,
    scope.planning,
    scope.sessionId,
  ]);
}

/**
 * Lists the session's change candidates in precedence order: scope-matching linked items, then the
 * exact worktree name. Returns null until the exact directory's coverage is ready.
 */
export function linkedCandidates(
  scope: BoardScope,
  snapshot: GuestSessionsSnapshot | null,
): string[] | null {
  if (!scope.sessionId) return [];
  // Project state also includes worktree discovery; ready directory coverage authorises this read.
  if (
    !snapshot ||
    snapshot.projectId !== scope.projectId ||
    snapshot.coverage.find((item) => item.directory === scope.directory)?.state !== "ready"
  )
    return null;
  const session = snapshot.sessions.find(
    (item) =>
      item.id === scope.sessionId &&
      item.projectId === scope.projectId &&
      item.directory === scope.directory,
  );
  const candidates = new Set<string>();
  for (const item of session?.items ?? []) {
    const data = item.data;
    if (
      data &&
      typeof data === "object" &&
      !Array.isArray(data) &&
      data.directory === scope.directory &&
      data.root === scope.root &&
      data.planning === scope.planning &&
      data.collection === "active" &&
      typeof data.change === "string" &&
      item.id === data.change
    )
      candidates.add(data.change);
  }
  const name = session?.worktree?.name;
  if (name) candidates.add(name);
  return [...candidates];
}

export function inferredTracking(
  scope: BoardScope,
  snapshot: GuestSessionsSnapshot | null,
  eligible: { has(id: string): boolean },
): string[] | null {
  const candidates = linkedCandidates(scope, snapshot);
  if (candidates === null) return null;
  const first = candidates.find((id) => eligible.has(id));
  return first ? [first] : [];
}
