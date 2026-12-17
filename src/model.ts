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

export function changeProgress(
  change: Pick<DerivedChange, "totalTasks" | "completedTasks"> &
    Partial<Pick<DerivedChange, "totalArtifacts" | "completedArtifacts">>,
) {
  const totalArtifacts = change.totalArtifacts ?? 0;
  const completedArtifacts = change.completedArtifacts ?? 0;
  const artifacts =
    totalArtifacts > 0 && (completedArtifacts < totalArtifacts || !change.totalTasks);
  const total = artifacts ? totalArtifacts : change.totalTasks;
  const completed = artifacts ? completedArtifacts : change.completedTasks;
  return {
    artifacts,
    value: total ? Math.round((100 * completed) / total) : 0,
    label: total
      ? `${completed} of ${total} ${artifacts ? "artefacts" : "tasks"} complete`
      : undefined,
  };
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

export const MAX_ARCHIVE_LOOKUP = 32;

/**
 * Keeps one pending archive per folder, in order. OpenSpec dates every archive, so when separate
 * lookups claim one folder under its stripped name and under its exact name, the stripped name wins.
 */
export function onePerFolder(archives: PendingArchive[]): PendingArchive[] {
  const byFolder = new Map<string, PendingArchive>();
  for (const archive of archives) {
    const prior = byFolder.get(archive.name);
    if (!prior || (prior.id === prior.name && archive.id !== archive.name))
      byFolder.set(archive.name, archive);
  }
  return archives.filter((archive) => byFolder.get(archive.name) === archive);
}

/**
 * Chooses which linked changes need a pending-archive lookup: every valid change name missing from
 * the active listing, in link order. Callers request them in batches of `MAX_ARCHIVE_LOOKUP`.
 */
export function archiveLookup(
  candidates: string[],
  active: { has(id: string): boolean },
): string[] {
  return candidates.filter((id) => !active.has(id) && isChangeName(id));
}

/**
 * Maps archive folder names (`YYYY-MM-DD-<change>` or undated `<change>`) to change ids. When one
 * id was archived more than once, the latest dated folder wins; undated folders are oldest.
 */
export function pendingArchivesById(
  entries: { name: string; completedTasks: number; totalTasks: number }[],
  requested: ReadonlySet<string>,
): PendingArchive[] {
  const latest = new Map<string, { date: string; entry: PendingArchive }>();
  for (const { name, completedTasks, totalTasks } of entries) {
    const dated = /^(\d{4}-\d{2}-\d{2})-(.+)$/.exec(name);
    // Each folder belongs to one change. OpenSpec dates every archive, so a dated folder belongs
    // to its stripped name when that was requested; otherwise a folder named exactly like a
    // requested change is that change's undated archive, even when the name starts with a date.
    const match: [id: string, date: string] | null =
      dated && requested.has(dated[2]!)
        ? [dated[2]!, dated[1]!]
        : requested.has(name)
          ? [name, ""]
          : null;
    if (!match || !isChangeName(match[0])) continue;
    const [id, date] = match;
    const prior = latest.get(id);
    if (!prior || date > prior.date)
      latest.set(id, { date, entry: { id, name, completedTasks, totalTasks } });
  }
  return [...latest.values()]
    .map(({ entry }) => entry)
    .sort((left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0));
}
