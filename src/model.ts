export type Stage = "planning" | "ready" | "progress" | "complete";

export type Artifact = {
  id: string;
  status: "done" | "skipped" | "ready" | "blocked";
  requires: string[];
  outputPath: string;
};

export type ChangeSummary = {
  id: string;
  goal: string | null;
  affectedAreas: string[];
  artifacts: Artifact[];
  applyRequires: string[];
  completedTasks: number;
  totalTasks: number;
  documents?: { artifactId: string; selector: string; label: string }[];
};

export type DerivedChange = ChangeSummary & {
  stage: Stage;
  completedArtifacts: number;
  totalArtifacts: number;
  pendingCondition: boolean;
};

function requiredArtifactIds(change: ChangeSummary): Set<string> {
  const byId = new Map(change.artifacts.map((artifact) => [artifact.id, artifact]));
  const required = new Set<string>();
  const visit = (id: string): void => {
    if (required.has(id)) return;
    required.add(id);
    byId.get(id)?.requires.forEach(visit);
  };
  change.applyRequires.forEach(visit);
  return required;
}

export function deriveChange(change: ChangeSummary): DerivedChange {
  const required = requiredArtifactIds(change);
  const applicable = change.artifacts.filter((artifact) => required.has(artifact.id));
  const completedArtifacts = applicable.filter(
    (artifact) => artifact.status === "done" || artifact.status === "skipped",
  ).length;
  const pendingCondition = applicable.some(
    (artifact) => artifact.status !== "done" && artifact.status !== "skipped",
  );
  const stage: Stage = pendingCondition
    ? "planning"
    : change.totalTasks === 0 || change.completedTasks === 0
      ? "ready"
      : change.completedTasks === change.totalTasks
        ? "complete"
        : "progress";

  return {
    ...change,
    stage,
    completedArtifacts,
    totalArtifacts: applicable.length,
    pendingCondition,
  };
}

export function isChangeName(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

/** An archived change whose archive folder has not reached the checkout's base branch. */
export type PendingArchive = {
  id: string;
  name: string;
  completedTasks: number;
  totalTasks: number;
};

export type TrackedRow = {
  id: string;
  completedTasks: number;
  totalTasks: number;
  archived?: true;
};

/**
 * Resolves tracked ids to Work Status rows. An active change wins over an archive of the same id;
 * an archive that has not landed stays as an archived row; anything else drops out.
 */
export function trackedRows(
  ids: string[],
  active: { id: string; completedTasks: number; totalTasks: number }[],
  pending: PendingArchive[],
): TrackedRow[] {
  return ids.flatMap((id): TrackedRow[] => {
    const live = active.find((entry) => entry.id === id);
    if (live) return [{ id, completedTasks: live.completedTasks, totalTasks: live.totalTasks }];
    const archive = pending.find((entry) => entry.id === id);
    return archive
      ? [
          {
            id,
            completedTasks: archive.completedTasks,
            totalTasks: archive.totalTasks,
            archived: true,
          },
        ]
      : [];
  });
}

export const MAX_ARCHIVE_LOOKUP = 32;

/**
 * Chooses which tracking candidates need a pending-archive lookup: every valid change name missing
 * from the active listing, in precedence order and bounded, so a later archived candidate behind a
 * deleted or landed one is still found.
 */
export function archiveLookup(
  candidates: string[],
  active: { has(id: string): boolean },
): string[] {
  return candidates
    .filter((id) => !active.has(id) && isChangeName(id))
    .slice(0, MAX_ARCHIVE_LOOKUP);
}

/**
 * Maps archive folder names (`YYYY-MM-DD-<change>` or undated `<change>`) to change ids. When one
 * id was archived more than once, the latest dated folder wins; undated folders are oldest.
 */
export function pendingArchivesById(
  entries: { name: string; completedTasks: number; totalTasks: number }[],
): PendingArchive[] {
  const latest = new Map<string, { date: string; entry: PendingArchive }>();
  for (const { name, completedTasks, totalTasks } of entries) {
    const dated = /^(\d{4}-\d{2}-\d{2})-(.+)$/.exec(name);
    const id = dated ? dated[2]! : name;
    const date = dated ? dated[1]! : "";
    if (!isChangeName(id)) continue;
    const prior = latest.get(id);
    if (!prior || date > prior.date)
      latest.set(id, { date, entry: { id, name, completedTasks, totalTasks } });
  }
  return [...latest.values()]
    .map(({ entry }) => entry)
    .sort((left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0));
}
