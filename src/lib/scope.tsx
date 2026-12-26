"use client";

import { createContext, useContext } from "react";
import type { Assistant, Workspace } from "./types";

export const WorkspaceContext = createContext<Workspace | null>(null);
export const AssistantContext = createContext<{ assistant: Assistant; reload: () => void } | null>(null);

export function useWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error("No workspace here");
  return value;
}
export function useAssistant() {
  const value = useContext(AssistantContext);
  if (!value) throw new Error("No assistant here");
  return value;
}
