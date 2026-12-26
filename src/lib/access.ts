import type { Role } from "./types";

/** Mirrors the backend's role permissions. It only decides what to show; the backend enforces it. */
export const can = {
  manageWorkspace: (role?: Role) => role === "OWNER" || role === "ADMIN",
  manageContent: (role?: Role) => role === "OWNER" || role === "ADMIN" || role === "EDITOR",
};
