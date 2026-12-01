import type { Stage } from "../model.js";
import { primaryWorkflow } from "./workflows.js";

export const stages: { id: Stage; label: string }[] = [
  { id: "planning", label: "Planning" },
  { id: "ready", label: "Ready" },
  { id: "progress", label: "In Progress" },
  { id: "complete", label: "Complete" },
];

export const workflowLabel = primaryWorkflow;
export const stageLabel = (stage: Stage) => stages.find((item) => item.id === stage)!.label;
