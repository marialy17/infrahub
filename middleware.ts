// middleware.ts
//
// NF-001: protege todas las rutas del catálogo bajo app/ salvo
// app/(auth)/ (login/signup) — un usuario sin sesión nunca llega a
// renderizar una página del catálogo. Esto es la primera línea de
// defensa (UX: evita el flash de una página protegida antes del
// redirect); la validación real y obligatoria es requireAuth/requireRole
// en convex/lib/auth.ts, corrida server-side en cada query/mutation
// (NFR-1) — este middleware nunca la reemplaza.
//
// ⚠️ PENDIENTE — no correr todavía:
// Requiere el scaffold de Next.js (App Router) con @clerk/nextjs
// instalado, y las env vars de Clerk (NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
// CLERK_SECRET_KEY) configuradas vía Doppler (ver CLAUDE.md). Sin eso,
// este archivo no tiene efecto porque no hay build de Next.js corriendo
// todavía (ver docs/project/08-IMPLEMENTATION-PLAN.md, Sprint 1).

import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// (auth) es un route group de Next.js: se pela de la URL, así que el
// matcher tiene que usar las rutas reales (/sign-in, /sign-up), no el
// nombre de la carpeta — "/(auth)(.*)" nunca matchea nada real y
// dejaría todo bajo (auth)/ protegido por error (loop de redirect).
const isPublicRoute = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Corre en todas las rutas de página, salteando archivos estáticos y
    // los internos de Next.js — patrón estándar recomendado por Clerk.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Siempre corre en rutas de API/tRPC.
    "/(api|trpc)(.*)",
  ],
};
