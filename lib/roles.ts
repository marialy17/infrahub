// lib/roles.ts
//
// Espejo cliente de convex/lib/auth.ts (NF-001) — mismo origen del rol
// (org role nativo de Clerk, identity.org_role / useAuth().orgRole, con
// prefijo "org:"). Se declara por separado en vez de importar desde
// convex/lib/auth.ts para no mezclar la capa de cliente con la de
// funciones de Convex (ver estructura de directorios en CLAUDE.md).
"use client";

import { useAuth } from "@clerk/nextjs";

export type Role = "admin" | "manager" | "developer" | "viewer";

// Roles que pueden crear/editar un recurso (F-2.1 AC3, AC5) — Viewer
// nunca. Esto es solo UX: la validación real vive en requireRole
// (convex/lib/auth.ts), server-side, en cada mutation.
const WRITE_ROLES: readonly Role[] = ["admin", "manager", "developer"];

function parseRole(orgRole: string | null | undefined): Role | undefined {
  const role = orgRole?.replace(/^org:/, "");
  if (role === "admin" || role === "manager" || role === "developer" || role === "viewer") {
    return role;
  }
  return undefined;
}

/** Rol del usuario actual, derivado de la organización activa de Clerk. */
export function useRole(): Role | undefined {
  const { orgRole } = useAuth();
  return parseRole(orgRole);
}

/** Si el usuario actual puede crear/editar un recurso (no Viewer). */
export function useCanWrite(): boolean {
  const role = useRole();
  return role !== undefined && WRITE_ROLES.includes(role);
}
