// lib/useOrgMembers.ts
//
// Lista de miembros de la organización de Clerk activa, para poblar el
// selector de "Responsable" (FE-004/005/006: "selector de usuario Clerk")
// y para resolver un responsableId guardado a un nombre legible en
// tablas/detalles (los wireframes muestran "Laly"/"Fernando", nunca el
// id crudo de Clerk).
"use client";

import { useOrganization } from "@clerk/nextjs";

export type OrgMember = {
  userId: string;
  name: string;
};

function displayName(publicUserData: {
  firstName?: string | null;
  lastName?: string | null;
  identifier?: string | null;
  userId?: string | null;
}): string {
  const fullName = [publicUserData.firstName, publicUserData.lastName].filter(Boolean).join(" ");
  return fullName || publicUserData.identifier || publicUserData.userId || "";
}

/** `undefined` mientras carga; lista vacía si no hay organización activa. */
export function useOrgMembers(): OrgMember[] | undefined {
  const { isLoaded, memberships } = useOrganization({
    memberships: { pageSize: 100 },
  });
  if (!isLoaded || !memberships?.data) return undefined;
  return memberships.data
    .filter((m) => !!m.publicUserData?.userId)
    .map((m) => ({
      userId: m.publicUserData!.userId!,
      name: displayName(m.publicUserData!),
    }));
}

/** Resuelve un responsableId a su nombre; si no se encuentra, muestra el id crudo. */
export function resolveMemberName(members: OrgMember[] | undefined, userId: string): string {
  return members?.find((m) => m.userId === userId)?.name ?? userId;
}
