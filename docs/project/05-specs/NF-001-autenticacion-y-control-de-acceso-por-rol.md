# NF-001: Autenticación y control de acceso por rol

> **Tipo:** Non-functional
> **Feature:** F-2.1 (Autenticación y permisos por rol)
> **ACs cubiertos:** F-2.1 AC1, AC2, AC3, AC4, AC5; NFR-1; F-1.1 AC5, AC7; F-1.2 AC5; F-1.3 AC4
> **Status:** implemented
> **Dependencias:** Ninguna
> **Architecture ref:** ARCH-infrahub sección 3.5 (seguridad y auth), AD-2

## Requisito

Todo acceso al catálogo requiere sesión Clerk válida, y toda query/mutation de Convex valida rol e identidad en el servidor contra la matriz de permisos antes de leer o escribir — nunca solo ocultando un botón en la UI.

## Criterio de cumplimiento

100% de las queries y mutations de `dominios`, `cuentasProveedores` y `servidores` llaman a un helper de auth antes de ejecutar su lógica. Una llamada directa a una mutation de Convex (sin pasar por la UI) con un rol insuficiente falla exactamente igual que si viniera de la UI (T-NF001-I12). Un usuario sin sesión nunca ve una página del catálogo — el middleware de Clerk redirige a login antes de que se renderice cualquier dato.

## Implementación

Helper compartido en `convex/lib/auth.ts` con dos funciones:

```typescript
// convex/lib/auth.ts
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
```

`requireAuth` se usa en toda query de lectura (F-2.1 AC1). `requireRole` se usa en toda mutation de escritura, con la lista de roles permitidos según la matriz de permisos de ARCH sección 3.5.

Middleware de Next.js (`middleware.ts`, provisto por `@clerk/nextjs`) protege todas las rutas bajo `app/` salvo `(auth)/` — un usuario no autenticado nunca llega a renderizar una página del catálogo, aunque `requireAuth` en el servidor es la validación real (F-2.1 AC1, NFR-1).

**Matriz de permisos** (ARCH sección 3.5, ya `approved`):

| Acción | Admin | Manager | Developer | Viewer |
|---|---|---|---|---|
| Ver recursos | ✅ | ✅ | ✅ | ✅ |
| Crear / editar un recurso | ✅ | ✅ | ✅ | ❌ |
| Eliminar un recurso | ✅ | ✅ | ❌ | ❌ |
| Gestión de usuarios/roles | ✅ | ❌ | ❌ | ❌ |

## Decisión: origen del rol (AD-2 resuelta)

El rol del usuario se lee del **org role nativo de Clerk** (`identity.org_role`), no de un custom claim en `publicMetadata` — confirmado por Laly. Los 4 roles (Admin/Manager/Developer/Viewer) se configuran como roles de organización en Clerk; el JWT template debe exponer `"org_role": "{{org.role}}"` para que Convex lo reciba en la identidad. Cambiar el rol de alguien se hace desde el dashboard de organización de Clerk (AD-2).

✅ **Verificado en la práctica el 2026-08-06** (ver log del 2026-08-06 en `08-IMPLEMENTATION-PLAN.md`): query temporal (`ctx.auth.getUserIdentity()`, no commiteada) consumida desde una página temporal, con una organización real activada en Clerk (requirió agregar `ClerkProvider` + páginas `sign-in`/`sign-up`, que no existían — ver gap registrado en `04-SPEC-INVENTORY.md` v3). Identidad real observada: `org_role: "org:admin"` — coincide exactamente con el formato documentado abajo (prefijo `"org:"` + slug de rol). `getRole()` **no requirió ningún ajuste**. Mismo tipo de supuesto que causó el problema con `afterSignOutUrl` en el proyecto todo-list, pero en este caso el supuesto era correcto.

## Impacto

- BE-001, BE-002, BE-003: sus mutations de escritura (`create`, `update`, `remove`) llaman a `requireRole` con la lista de roles correspondiente; sus queries (`list`, `get`) llaman a `requireAuth`.
- FE-004/005/006 (formularios): ocultan botones de crear/editar/eliminar según el rol del usuario en cliente — esto es solo UX, la validación real vive en este spec.
- FE-007 (navegación cruzada) no requiere chequeo adicional: si el usuario ya pasó `requireAuth` para ver el detalle, puede ver los recursos relacionados.

## Verificación

12 tests de integración (T-NF001-I01 a I12), uno por combinación rol × acción — ninguno se colapsa en un test genérico, para no perder granularidad sobre cuál combinación específica se rompió. Herramienta: `vitest` + `convex-test` (simula `ctx.auth.getUserIdentity()` con identidades de prueba por rol, sin depender de una sesión Clerk real). Frecuencia: en cada commit, como gate de merge obligatorio en CI (`npx vitest run` en `.github/workflows/ci.yml`) — un PR que rompa cualquiera de los 12 casos no puede mergearse.

⚠️ **Los 12 casos se escriben como archivo de test propio DESPUÉS de que `DA-001/002/003` y `BE-001/002/003` existan, no antes — esto no es deuda pendiente, es el orden correcto.** Desde `T-NF001-I02` en adelante, cada caso llama a las mutations reales de las 3 entidades (`cuentasProveedores.create`, `servidores.create`, `dominios.create`, etc., ver steps en `docs/project/07-tests/NF-001.md`); sin esas mutations no hay nada real contra qué probar `requireRole`, y simularlas con una estructura propia violaría "cópialos, no inventes una estructura distinta" (`CLAUDE.md`). Confirmado al intentar correr los 12 el 2026-08-06: `No test files found` — cero escritos todavía, y no podían estarlo (DA-001/002/003 y BE-001/002/003 seguían `⬜ pending`). Mismo precedente que NF-001/NF-002 en el proyecto todo-list, según indicación de Laly: el NF fundacional se cierra como efecto colateral del BE que lo ejercita, no antes. Consecuencia práctica: NF-001 queda `in_progress` durante todo el resto del Sprint 1 — pasa a `done` recién cuando BE-003 (el último BE) esté completo y estos 12 tests, escritos entonces, pasen.

✅ **Cerrado el 2026-08-11**, mismo día que BE-003: los 12 tests en `convex/lib/auth.test.ts`, llamando a las mutations/queries reales de `cuentasProveedores`/`servidores`/`dominios` (no una estructura simulada) — `npx vitest run` → 48/48 passing (36 de DA-001/002/003 + BE-001/002/003 más estos 12). La redirección de `middleware.ts` (capa UX) queda fuera del alcance de `convex-test` por diseño — solo se prueba acá la capa server-side real (`requireAuth`/`requireRole`), que es la que NFR-1 exige.

## Contexto para el agente

- ARCH-infrahub sección 3.5 (matriz de permisos completa y regla "nunca solo ocultar botones")
- AD-2 (decisión de que el rol vive en Clerk, sin tabla de roles propia)
- Este spec se implementa primero: BE-001/002/003 dependen de su helper `requireRole`

## Definition of Done

- [x] JWT template de Clerk configurado para exponer `org_role` (2026-08-06)
- [x] Formato real de `identity.org_role` verificado contra una identidad autenticada real (no solo contra la documentación de Clerk) antes de escribir `getRole`; `getRole` ajustado si el campo/formato observado difiere de lo documentado — **verificado 2026-08-06, formato coincide, sin ajuste necesario** (ver sección "Decisión: origen del rol" arriba)
- [x] `convex/lib/auth.ts` exporta `requireAuth` y `requireRole`
- [x] Middleware de Clerk protege todas las rutas de `app/` salvo `(auth)/` — verificado 2026-08-06 (matcher corregido, ver 04-SPEC-INVENTORY.md v3 y 08-IMPLEMENTATION-PLAN.md)
- [x] Los 12 casos T-NF001-I01..I12 pasan
- [x] Tests de este spec en passing (ver docs/project/07-tests/NF-001.md)
- [x] Status actualizado en 04-SPEC-INVENTORY y log en 08

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-NF001-I01 | Sin sesión intenta ver cualquier página del catálogo → rechaza, redirige a login | I | error |
| T-NF001-I02 | Viewer intenta crear un recurso → rechaza | I | error |
| T-NF001-I03 | Viewer intenta editar un recurso existente → rechaza | I | error |
| T-NF001-I04 | Viewer intenta eliminar un recurso → rechaza | I | error |
| T-NF001-I05 | Developer intenta crear un recurso nuevo → permite | I | happy |
| T-NF001-I06 | Developer intenta editar un recurso existente → permite | I | happy |
| T-NF001-I07 | Developer intenta eliminar un recurso → rechaza | I | error |
| T-NF001-I08 | Manager intenta eliminar un recurso → permite | I | happy |
| T-NF001-I09 | Manager intenta gestionar usuarios/roles de otros → rechaza | I | error |
| T-NF001-I10 | Admin crea, edita y elimina cualquier recurso → permite los 3 casos | I | happy |
| T-NF001-I11 | Cualquier rol autenticado consulta lista/detalle → permite en los 4 roles | I | happy |
| T-NF001-I12 | Llamada directa a una mutation (sin UI) con rol sin permiso → rechaza igual que desde la UI | I | edge |
