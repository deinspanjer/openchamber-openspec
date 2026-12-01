import assert from "node:assert/strict";
import test from "node:test";
import { archiveLookup, deriveChange, pendingArchivesById, trackedRows } from "../build/model.mjs";

test("stage derivation keeps empty task sets ready and includes skipped custom dependencies", () => {
  const base = {
    id: "example",
    goal: null,
    artifacts: [
      { id: "proposal", status: "skipped", requires: [], outputPath: "proposal.md" },
      { id: "tasks", status: "done", requires: ["proposal"], outputPath: "tasks.md" },
    ],
    applyRequires: ["tasks"],
  };
  assert.equal(deriveChange({ ...base, completedTasks: 0, totalTasks: 0 }).stage, "ready");
  assert.equal(deriveChange({ ...base, completedTasks: 1, totalTasks: 2 }).stage, "progress");
  assert.equal(deriveChange({ ...base, completedTasks: 2, totalTasks: 2 }).stage, "complete");
  assert.equal(deriveChange({ ...base, completedTasks: 2, totalTasks: 2 }).completedArtifacts, 2);
  assert.equal(
    deriveChange({
      ...base,
      artifacts: [{ ...base.artifacts[0], status: "ready" }, base.artifacts[1]],
      completedTasks: 2,
      totalTasks: 2,
    }).stage,
    "planning",
  );
});

test("pending archives map dated folder names to ids and keep the latest archive of an id", () => {
  assert.deepEqual(
    pendingArchivesById([
      { name: "2026-11-02-repeat", completedTasks: 2, totalTasks: 2 },
      { name: "repeat", completedTasks: 0, totalTasks: 1 },
      { name: "2026-11-01-repeat", completedTasks: 1, totalTasks: 2 },
      { name: "undated", completedTasks: 0, totalTasks: 0 },
    ]),
    [
      { id: "repeat", name: "2026-11-02-repeat", completedTasks: 2, totalTasks: 2 },
      { id: "undated", name: "undated", completedTasks: 0, totalTasks: 0 },
    ],
  );
});

test("tracked rows prefer active changes, keep unlanded archives and drop the rest", () => {
  const pending = [{ id: "shipped", name: "2026-11-02-shipped", completedTasks: 3, totalTasks: 3 }];
  assert.deepEqual(
    trackedRows(
      ["shipped", "reopened", "landed"],
      [{ id: "reopened", completedTasks: 0, totalTasks: 1 }],
      [
        ...pending,
        { id: "reopened", name: "2026-11-01-reopened", completedTasks: 1, totalTasks: 1 },
      ],
    ),
    [
      { id: "shipped", completedTasks: 3, totalTasks: 3, archived: true },
      { id: "reopened", completedTasks: 0, totalTasks: 1 },
    ],
  );
});

test("archive lookup checks every valid candidate missing from the listing, in order and bounded", () => {
  assert.deepEqual(
    archiveLookup(
      ["deleted-change", "live-change", "Feature/x", "archived-change"],
      new Set(["live-change"]),
    ),
    ["deleted-change", "archived-change"],
  );
  const many = Array.from({ length: 40 }, (_, index) => `change-${index}`);
  assert.deepEqual(archiveLookup(many, new Set()), many.slice(0, 32));
});
