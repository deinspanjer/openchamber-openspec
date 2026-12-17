import assert from "node:assert/strict";
import test from "node:test";
import { archiveLookup, deriveChange, pendingArchivesById } from "../build/model.mjs";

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
    pendingArchivesById(
      [
        { name: "2026-11-02-repeat", completedTasks: 2, totalTasks: 2 },
        { name: "repeat", completedTasks: 0, totalTasks: 1 },
        { name: "2026-11-01-repeat", completedTasks: 1, totalTasks: 2 },
        { name: "undated", completedTasks: 0, totalTasks: 0 },
        { name: "2026-11-03-unrequested", completedTasks: 1, totalTasks: 1 },
      ],
      new Set(["repeat", "undated"]),
    ),
    [
      { id: "repeat", name: "2026-11-02-repeat", completedTasks: 2, totalTasks: 2 },
      { id: "undated", name: "undated", completedTasks: 0, totalTasks: 0 },
    ],
  );
});

test("pending archives attribute each folder by its name alone, whatever was requested", () => {
  // OpenSpec archives `2026-12-17-release` as a dated folder, which maps back to it.
  assert.deepEqual(
    pendingArchivesById(
      [
        { name: "2026-12-18-2026-12-17-release", completedTasks: 1, totalTasks: 1 },
        { name: "2026-12-17-release", completedTasks: 1, totalTasks: 2 },
      ],
      new Set(["2026-12-17-release"]),
    ),
    [
      {
        id: "2026-12-17-release",
        name: "2026-12-18-2026-12-17-release",
        completedTasks: 1,
        totalTasks: 1,
      },
    ],
  );
  // A dated folder is never claimed by a link named like the folder.
  assert.deepEqual(
    pendingArchivesById(
      [{ name: "2026-12-17-release", completedTasks: 1, totalTasks: 1 }],
      new Set(["2026-12-17-release"]),
    ),
    [],
  );
});

test("archive lookup checks every valid link missing from the listing, in order", () => {
  assert.deepEqual(
    archiveLookup(
      ["deleted-change", "live-change", "Feature/x", "archived-change"],
      new Set(["live-change"]),
    ),
    ["deleted-change", "archived-change"],
  );
  const many = Array.from({ length: 40 }, (_, index) => `change-${index}`);
  assert.deepEqual(archiveLookup(many, new Set()), many);
});
