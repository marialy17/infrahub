// convex/lib/auth.ts
//
// NF-001: helpers de autenticación y control de acceso por rol.
// Toda query de lectura debe llamar a requireAuth; toda mutation de
// escritura debe llamar a requireRole con la lista de roles permitidos
// según la matriz de permisos (ver ARCH-infrahub sección 3.5 y
// docs/project/05-specs/NF-001-autenticacion-y-control-de-acceso-por-rol.md).
//
// ⚠️ PENDIENTE — no confiar en este archivo todavía:
// 1. Requiere el scaffold de Convex generado (`npx convex dev` corrido al
//    menos una vez) para que `../_generated/server` exista. Sin scaffold,
//    este archivo no tipa ni compila — es esperado hasta completar el
//    setup (ver docs/project/08-IMPLEMENTATION-PLAN.md, Sprint 1).
// 2. El campo `identity.org_role` de abajo es el formato DOCUMENTADO por
//    Clerk, NO VERIFICADO todavía contra una identidad real de este
//    proyecto. Antes de dar este archivo por bueno: loggear
//    `JSON.stringify(identity)` desde una query autenticada real y
//    confirmar el nombre/formato exacto del campo. Si difiere, ajustar
//    `getRole` acá — este es el gate que desbloquea BE-001/002/003 (ver
//    NF-001 "Decisión: origen del rol" para el detalle completo).
// 3. El JWT template de Clerk debe configurarse manualmente en el
//    dashboard de Clerk para exponer `"org_role": "{{org.role}}"` — no es
//    algo que este archivo pueda hacer por sí solo.

import { ConvexError } from "convex/values";
import type { UserIdentity } from "convex/server";
import type { QueryCtx, MutationCtx } from "../_generated/server";

export type Role = "admin" | "manager" | "developer" | "viewer";

export async function requireAuth(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new ConvexError("No autenticado");
  return identity;
}

export async function requireRole(ctx: MutationCtx, allowedRoles: Role[]) {
  const identity = await requireAuth(ctx);
  const role = getRole(identity);
  if (!allowedRoles.includes(role)) {
    throw new ConvexError("No tienes permiso para esta acción");
  }
  return { identity, role, userId: identity.subject };
}

// El JWT template de Clerk debe incluir "org_role": "{{org.role}}" para que
// Convex reciba el rol como custom claim en la identidad.
function getRole(identity: UserIdentity): Role {
  const orgRole = (identity as { org_role?: string }).org_role;
  const role = orgRole?.replace(/^org:/, ""); // Clerk antepone "org:" al slug del rol
  if (role !== "admin" && role !== "manager" && role !== "developer" && role !== "viewer") {
    throw new ConvexError("Rol de usuario inválido o no asignado");
  }
  return role;
}
