# Implementation Plan-Log: InfraHub

> **ID:** IMPL-infrahub
> **Versión:** 1
> **Fecha inicio:** 2026-08-04
> **Padres:** SPECS-infrahub, TESTS-infrahub

---

## Sprints

### Sprint 1: Backend completo — schema, CRUD y control de acceso

> **Objetivo:** El catálogo completo (dominios, cuentas de proveedores, servidores) existe en Convex con su modelo de datos, CRUD funcional y control de acceso por rol validado server-side — verificable con `npx vitest run` y consultas directas desde el dashboard de Convex. Todavía sin UI: el objetivo es demostrable vía tests, no clickeando la app.
> **Fechas:** 2026-08-04 → 2026-08-08 (propuesto, 5 días — ajustar según disponibilidad)
> **Status:** active

#### Specs planificados

| Spec | Tipo | Feature | Status | Asignado a | Notas |
|---|---|---|---|---|---|
| NF-001 | NF | F-2.1 | ✅ done | Claude Code | `requireAuth`/`requireRole` (`convex/lib/auth.ts`, `middleware.ts`, desde 2026-08-04). Gate de `identity.org_role` cruzado 2026-08-06. Sus 12 tests (T-NF001-I01..I12, `convex/lib/auth.test.ts`) escritos el 2026-08-11 apenas existieron BE-001/002/003 — mismo precedente que NF-001/NF-002 en el proyecto todo-list. 12/12 passing. |
| DA-001 | DA | F-1.2 | ✅ done | Claude Code | Schema `cuentasProveedores` en `convex/schema.ts`, sincronizado con `npx convex dev --once` (2026-08-06). 3/3 tests passing (`convex/schema.test.ts`). Primer spec sin ningún bloqueo real — implementado apenas se destrabó del análisis de NF-001/BE-001. |
| DA-002 | DA | F-1.3 | ✅ done | Claude Code | Tabla `servidores` en `convex/schema.ts`, sincronizada con `npx convex dev --once` (2026-08-07). 3/3 tests passing (`convex/schema.test.ts`, compartido con DA-001). |
| DA-003 | DA | F-1.1 | ✅ done | Claude Code | Tabla `dominios` en `convex/schema.ts` (9 campos, índices `by_nombre`/`by_cuentaProveedor`/`by_servidor`), sincronizada con `npx convex dev --once` (2026-08-11). 2/2 tests passing (`convex/schema.test.ts`, junto a DA-001/DA-002 → 8/8). Los 3 DA de Fase 1 quedan completos. |
| BE-001 | BE | F-1.2, F-1.4 | ✅ done | Claude Code | `convex/cuentasProveedores.ts` (5 functions, RN1-RN5, incluida la revalidación de `proveedor`/`emailCuenta` en `update`). 8/8 tests passing (`convex/cuentasProveedores.test.ts`, 2026-08-11). |
| BE-002 | BE | F-1.3, F-1.4 | ✅ done | Claude Code | `convex/servidores.ts` (5 functions, RN1-RN6, incluida la revalidación de `cuentaProveedorId`/`nombre` en `update`). 7/7 tests passing (`convex/servidores.test.ts`, 2026-08-11). |
| BE-003 | BE | F-1.1, F-1.4 | ✅ done | Claude Code | `convex/lib/dominios.ts` (`computeEstado`) + `convex/dominios.ts` (5 functions, RN1-RN8). 13/13 tests passing (`convex/dominios.test.ts`, 2026-08-11). El más grande de los 16 specs, cerrado sin atraso. |
| NF-002 | NF | (transversal) | ⬜ pending | | Verificable en paralelo desde que BE-001 usa su primer índice — no bloquea la secuencia. Su test `T-NF002-M01` (percepción de carga instantánea) solo se puede correr completo cuando existan vistas en Sprint 2 — se marca ⚠️ partial al cierre de este sprint, no ✅ done, y se cierra en Sprint 2. |
| NF-003 | NF | (transversal) | ⬜ pending | | La revisión de schema (DA-001/002/003 sin campos de secretos) se cierra en este sprint. Su DoD completo (`SecretosWarning.tsx` en los 3 formularios) depende de FE-004/005/006 — igual que NF-002, se marca ⚠️ partial al cierre de Sprint 1 y se cierra en Sprint 2. |

#### Tests planificados

80 tests en total documentados en `06-TEST-INVENTORY.md`; este sprint cubre los de NF-001, DA-001/002/003 y BE-001/002/003 completos (12 + 3+3+2 + 8+7+13 = 48 tests), más los de NF-002/NF-003 que no dependen de UI:

| Test | Tipo | Spec | Status | Notas |
|---|---|---|---|---|
| T-NF001-I01 a I12 | I | NF-001 | ✅ passing | Los 12, sin colapsar — gate de merge en CI desde este sprint en adelante |
| T-DA001-U01 a U03 | U | DA-001 | ⬜ pending | |
| T-DA002-U01 a U03 | U | DA-002 | ⬜ pending | |
| T-DA003-U01, U03 | U | DA-003 | ✅ passing | |
| T-BE001-I01 a I08 | I | BE-001 | ✅ passing | |
| T-BE002-I01 a I07 | I | BE-002 | ✅ passing | |
| T-BE003-I01 a I13 | I | BE-003 | ✅ passing | El más grande — priorizar T-BE003-I13 (estado no persistido) por ser el más propenso a regresión silenciosa |
| T-NF003-U01 | U | NF-003 | ⬜ pending | Revisión de nombres de campo, no depende de UI |
| T-NF002-M01, T-NF003-M01 | M | NF-002, NF-003 | ⬜ pending | No ejecutables hasta Sprint 2 (requieren vistas/formularios) — quedan `blocked` hasta entonces, no `failing` |

Ver `06-TEST-INVENTORY.md` para el detalle completo de cada test (setup, ejecución, resultado esperado).

#### Dependencias

```
NF-001 (requireAuth / requireRole)
  │
  ├── ✅ GATE cruzado 2026-08-06: identity.org_role verificado contra identidad real
  │
  ├────────────┬────────────┐
  ▼            │            │
DA-001 ──────► DA-002 ────► DA-003        (DA-001/002/003 NO dependen del gate — solo de NF-001 existiendo)
  │              │            │
  ▼              ▼            ▼
BE-001 ──────► BE-002 ────► BE-003        (BE-001/002/003 dependían del gate — ya cruzado, ⬜ pending como cualquier otro spec)
```

`DA-002` referencia `DA-001`; `DA-003` referencia ambas. `BE-001/002/003` dependen cada uno de su propio DA y de `NF-001` — específicamente dependían del gate de verificación de `identity.org_role` dentro de NF-001, ya cruzado el 2026-08-06 (ver log de esa fecha): identidad real observada con `org_role: "org:admin"`, coincide con el formato documentado, `getRole()` sin cambios. El orden BE-001→002→003 no es una dependencia estructural dura entre ellos (cada BE solo necesita su propio DA), pero se mantiene el mismo orden que los DA por consistencia de patrón (cada BE reutiliza el enfoque de validación de referencias del anterior).

```
NF-002 ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄►  (verificación continua, no bloquea)
NF-003 ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄►  (revisión de schema en este sprint; DoD completo en Sprint 2)
```

#### Tracks paralelos

- **Track A (crítico, secuencial):** NF-001 → DA-001 → DA-002 → DA-003 → BE-001 → BE-002 → BE-003. No paraleliza dentro de sí mismo — la secuencia fue un requisito explícito, no una limitación técnica en todos los pasos (DA/BE sí podrían reordenarse parcialmente, pero se mantiene el orden por consistencia y porque así lo pidió Laly).
- **Track B (paralelo, no bloqueante):** NF-002 — se verifica a medida que BE-001/002/003 usan sus índices.
- **Track C (paralelo, no bloqueante):** NF-003 — se revisa el schema a medida que DA-001/002/003 se completan.

#### Riesgos del sprint

1. ~~**La pregunta abierta de NF-001 (formato real de `identity.org_role`) es un supuesto no verificado, no un hecho.**~~ **Resuelto 2026-08-06** — verificado contra una identidad autenticada real (`org_role: "org:admin"`), coincide con lo documentado, `getRole()` sin cambios. Requirió construir primero lo que faltaba para poder loguearse (`ClerkProvider`, `sign-in`/`sign-up` — gap registrado en `04-SPEC-INVENTORY.md` v3) y corregir un bug en el matcher de `middleware.ts` que habría impedido llegar a esas páginas.
2. ~~**El Track A es 100% secuencial y es el único camino crítico del sprint** — un bloqueo en cualquier DA/BE detiene todo lo que viene después, sin track paralelo de respaldo. Plan B: cada DA/BE ya está dimensionado para "una sesión de agente" (regla de Fractik, anti-patrón "specs novela") — si alguno se traba, partirlo en vez de forzarlo.~~ **Resuelto 2026-08-11** — el Track A completo (NF-001 gate + DA-001/002/003 + BE-001/002/003) corrió sin bloqueos; ningún DA/BE necesitó partirse. BE-003, el candidato más probable a atraso por ser el spec más grande (8 RN, 13 tests), cerró igual de limpio que los demás.
3. **NF-002/NF-003 quedan con DoD parcial al cierre de este sprint** (sus tests M dependen de UI). Riesgo bajo — es una consecuencia esperada de ser transversales, documentada de antemano, no un defecto — pero hay que recordar cerrarlos explícitamente al final de Sprint 2, no dejarlos "olvidados" en `partial`.

---

### Sprint 2: UI completa — listas, detalle y formularios por entidad

> **Objetivo:** Cualquier usuario autenticado puede ver, crear y editar los 3 tipos de recursos desde la app (listas, detalle sin relaciones cruzadas todavía, y formularios con validación de errores mostrada vía toast) — el catálogo es usable end-to-end para captura manual, la propuesta de valor central de Fase 1 (Vision: "de una búsqueda manual a consulta directa").
> **Fechas:** 2026-08-11 → 2026-08-15 (propuesto, 5 días)
> **Status:** active

#### Specs planificados

| Spec | Tipo | Feature | Status | Asignado a | Notas |
|---|---|---|---|---|---|
| FE-001 | FE | F-1.1 | ⚠️ partial | Claude Code | Código completo (`app/dominios/`, `DominiosTable.tsx`, `EstadoBadge.tsx`, `DominioDetailCard.tsx`), gate verde. `T-FE001-U01` passing; E2E/manual sin ejecutar (ver DoD del spec). |
| FE-002 | FE | F-1.2 | ⚠️ partial | Claude Code | Código completo (`app/cuentas-proveedores/`, `CuentasProveedoresTable.tsx`, `CuentaProveedorDetailCard.tsx`), gate verde. Sin tests unit propios; E2E/manual sin ejecutar. |
| FE-003 | FE | F-1.3 | ⚠️ partial | Claude Code | Código completo (`app/servidores/`, `ServidoresTable.tsx`, `ServidorDetailCard.tsx`), gate verde. Sin tests unit propios; E2E/manual sin ejecutar. |
| FE-004 | FE | F-1.2 | ⚠️ partial | Claude Code | Código completo (`CuentaProveedorForm.tsx`, `SecretosWarning.tsx`), gate verde. `T-FE004-U01` passing; E2E/manual sin ejecutar. |
| FE-005 | FE | F-1.3 | ⚠️ partial | Claude Code | Código completo (`ServidorForm.tsx`, maneja catálogo de cuentas vacío), gate verde. Sin tests unit propios; E2E/manual sin ejecutar. |
| FE-006 | FE | F-1.1 | ⚠️ partial | Claude Code | Código completo (`DominioForm.tsx`, `lib/parseFechaVencimiento.ts`), gate verde. `T-FE006-U01` passing; E2E/manual sin ejecutar. |

#### Tests planificados

32 tests (2 e2e + 1 unit + 1 manual de FE-001; 2 e2e + 1 manual de FE-002; 2 e2e + 1 manual de FE-003; 1 e2e happy + 1 e2e error + 1 unit + 2 manual de FE-004; 1 e2e happy + 1 e2e error + 2 manual de FE-005; 2 e2e happy + 1 e2e error + 2 manual + 1 unit de FE-006):

| Test | Tipo | Spec | Status | Notas |
|---|---|---|---|---|
| T-FE001-U01 | U | FE-001 | ✅ passing | |
| T-FE001-E01, E02, M01 | E/M | FE-001 | ⬜ pending | Escritas (`tests/e2e/fe-001.spec.ts`), sin ejecutar — sin usuarios de prueba de Clerk en este ambiente |
| T-FE002-E01, E02, M01 | E/M | FE-002 | ⬜ pending | Escritas (`tests/e2e/fe-002.spec.ts`), sin ejecutar |
| T-FE003-E01, E02, M01 | E/M | FE-003 | ⬜ pending | Escritas (`tests/e2e/fe-003.spec.ts`), sin ejecutar |
| T-FE004-U01 | U | FE-004 | ✅ passing | |
| T-FE004-E01, E02, M01, M02 | E/M | FE-004 | ⬜ pending | Escritas (`tests/e2e/fe-004.spec.ts`), sin ejecutar. M02 valida el fix de RN5 aplicado en BE-001 durante revisión |
| T-FE005-E01, E02, M01, M02 | E/M | FE-005 | ⬜ pending | Escritas (`tests/e2e/fe-005.spec.ts`), sin ejecutar |
| T-FE006-U01 | U | FE-006 | ✅ passing | Test de timezone (fin de día en zona local) — protege contra un bug real de "vencido un día antes/después" |
| T-FE006-E01, E02, E03, M01, M02 | E/M | FE-006 | ⬜ pending | Escritas (`tests/e2e/fe-006.spec.ts`), sin ejecutar |
| T-NF002-M01 | M | NF-002 | ⬜ pending | Ya ejecutable (existen las 6 vistas) pero no corrida en esta sesión — fuera del alcance pedido (solo FE-001..006) |
| T-NF003-M01 | M | NF-003 | ⬜ pending | Ya ejecutable (existen los 3 formularios con `SecretosWarning.tsx`) pero no corrida en esta sesión — mismo motivo |

Ver `06-TEST-INVENTORY.md` para el detalle completo.

#### Dependencias

```
BE-001 ──┬──► FE-002 (lista cuentas)
         └──► FE-004 (form cuentas)      ← en paralelo, ninguno depende del otro

BE-002 ──┬──► FE-003 (lista servidores)
         └──► FE-005 (form servidores)   ← en paralelo

BE-003 ──┬──► FE-001 (lista dominios)
         └──► FE-006 (form dominios, además depende de BE-001/BE-002 para sus selects)
              en paralelo con FE-001
```

#### Tracks paralelos

- **Track Cuentas:** FE-002 || FE-004 (ambos dependen solo de BE-001)
- **Track Servidores:** FE-003 || FE-005 (ambos dependen solo de BE-002)
- **Track Dominios:** FE-001 || FE-006 (FE-006 depende también de BE-001/BE-002 para poblar sus selects, ya completos desde Sprint 1 — no bloquea)

Los 3 tracks son independientes entre sí — este sprint es el que más se beneficia de despachar a agentes en paralelo (hasta 6 specs simultáneos, uno por track por tipo).

#### Riesgos del sprint

1. ~~**Si Sprint 1 cerró con tests fallando o sin correr...**~~ **Resuelto — no se materializó.** Sprint 1 cerró 48/48 passing (ver log 2026-08-11); cada corrida de gate durante Sprint 2 siguió incluyendo esos 48 en verde.
2. ~~**Sin librería de formularios...**~~ **Resuelto — no se materializó.** Los 3 formularios (`CuentaProveedorForm.tsx`, `ServidorForm.tsx`, `DominioForm.tsx`) se implementaron con estado controlado a mano, sin `react-hook-form` ni similar; el volumen no generó fricción real.
3. ~~**6 specs en paralelo real requiere que los 3 BE...**~~ **No se materializó** (esta sesión implementó los 6 FE en secuencia, no en paralelo real vía múltiples agentes — el riesgo de un defecto tardío en un BE bloqueando 2 FE del mismo track nunca se puso a prueba en la práctica). Ningún `DEF-{nnn}` registrado.
4. **Nuevo, encontrado en esta sesión (no anticipado en la v1 de este plan): los tests E2E (Playwright) y Manual de los 6 specs no son ejecutables desde este ambiente.** Las E2E requieren usuarios de prueba reales por rol en la organización de Clerk (env vars, ver `tests/e2e/helpers.ts`) — no existen/no son configurables sin acceso al dashboard de Clerk; las Manual requieren un humano. Consecuencia: los 6 specs quedan `⚠️ partial` (código + gate + unit tests verdes; 22 de 32 tests del sprint sin ejecutar), no `✅ done`. Plan B: alguien con acceso a Clerk crea los 4 usuarios de prueba (uno por rol) y setea las env vars — ahí las 13 E2E pasan a poder correrse; las 9 Manual las ejecuta Laly cuando tenga tiempo de QA visual. Sin esto, Sprint 2 no puede cerrar 100% `done` aunque el código esté completo — mismo criterio que NF-002/NF-003 en Sprint 1.

---

### Sprint 3: Navegación cruzada — cierre de Fase 1

> **Objetivo:** Cada vista de detalle (dominio, servidor, cuenta de proveedor) muestra y permite navegar a sus recursos relacionados con un par de clics. Fase 1 completa y demostrable end-to-end: InfraHub funciona como catálogo *relacional*, no como 3 tablas sueltas — materializa el principio "relaciones primero" de la Vision.
> **Fechas:** 2026-08-18 → 2026-08-19 (propuesto, 2 días)
> **Status:** planning

#### Specs planificados

| Spec | Tipo | Feature | Status | Asignado a | Notas |
|---|---|---|---|---|---|
| FE-007 | FE | F-1.4 | ⬜ pending | | Único spec del sprint — necesita las 3 vistas de detalle de FE-001/002/003 ya construidas (Sprint 2). No agrega rutas nuevas, inserta contenido en las ya existentes. |

#### Tests planificados

| Test | Tipo | Spec | Status | Notas |
|---|---|---|---|---|
| T-FE007-E01 | E | FE-007 | ⬜ pending | Dominio → cuenta + servidor |
| T-FE007-E02 | E | FE-007 | ⬜ pending | Servidor → cuenta + dominios |
| T-FE007-E03 | E | FE-007 | ⬜ pending | Cuenta → servidores + dominios |
| T-FE007-M01 | M | FE-007 | ⬜ pending | Lista vacía de relacionados muestra "Ninguno" |

#### Dependencias

```
FE-001 ─┐
FE-002 ─┼──► FE-007 (RelacionadosSection.tsx, insertado en las 3 vistas de detalle)
FE-003 ─┘
```

Ninguna dependencia de BE-001/002/003 nueva — sus funciones `get` ya resuelven las relaciones desde Sprint 1; este sprint solo las renderiza.

#### Tracks paralelos

Ninguno — es 1 spec. Se mantiene como sprint propio (en vez de fusionarlo al final de Sprint 2) porque estructuralmente depende de que las 3 vistas de detalle estén *terminadas*, no solo en progreso, y porque cierra Fase 1 con un objetivo de producto distinto y demostrable por sí mismo (navegación relacional, no solo CRUD).

#### Riesgos del sprint

1. **Sprint de 1 spec sin respaldo paralelo** — cualquier bloqueo lo detiene por completo. El riesgo real no es técnico (el contrato de datos ya existe desde Sprint 1), sino que las 3 vistas de detalle de Sprint 2 no llegaran completas o con el shape de datos esperado. Plan B: si alguna de las 3 quedó `partial`, completarla primero — no arrancar FE-007 sobre una base incompleta.

---

## Log de implementación

### 2026-08-04

- 📝 Plan inicial generado a partir de `04-SPEC-INVENTORY.md` y `06-TEST-INVENTORY.md`, ambos `approved`. Los 16 specs y 80 tests quedan repartidos en 3 sprints, todos en `planning` — ninguna implementación arrancó todavía.
- 🔄 NF-001: `convex/lib/auth.ts` (`requireAuth`, `requireRole`, `getRole`) y `middleware.ts` escritos siguiendo el spec al pie de la letra. Sprint 1 pasa a `active`. **No se ejecutaron tests ni se verificó nada contra Clerk/Convex real** — no hay scaffold (`package.json` no existe), así que no hay forma de correr `npx vitest run` ni de loggear una identidad real todavía. Explícitamente NO se marca NF-001 como `done`: queda `in_progress`. Próxima sesión: (1) scaffold guiado (Next.js + `npx convex dev` con cuenta real + proyecto de Clerk), (2) JWT template de Clerk con `org_role`, (3) verificar `identity.org_role` real y ajustar `getRole` si difiere de lo documentado, (4) correr los 12 tests de `T-NF001-I01` a `I12`, (5) recién ahí NF-001 → `done` y BE-001/002/003 dejan de estar `❌ blocked`.
- 📝 Todo lo de esta sesión (03/04/06/08 y los 16 specs de 05, más `07-tests/`) se commitea por primera vez — el repo no tenía historial de git hasta ahora.

### 2026-08-06

- 📝 Scaffold (`create-next-app` + config de vitest/eslint) commiteado (`5533c66`) — mismo criterio que el scaffold inicial del proyecto todo-list: infraestructura de la que depende NF-001, no un spec independiente de `05-specs/`.
- ⚠️ **Deuda técnica — warning de middleware deprecado (no bloqueante, no resolver ahora):** `npx next build` confirmado en vivo hoy con Next.js 16.3.0:

  ```
  ⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

    To migrate automatically, run:
    npx @next/codemod@canary middleware-to-proxy .

    Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  ```

  `middleware.ts` (de `2679158`, NF-001) sigue funcionando — es deprecation warning, no error, y el build no falla por esto. Migrar a la convención `proxy` cuando NF-001 esté cerrado (no ahora, para no mezclar el cambio de convención con la verificación pendiente de `identity.org_role`). El mismo `next build` de hoy también expone, sin relación con esto, que `convex/lib/auth.ts` no compila todavía (`Cannot find module '../_generated/server'`) porque `npx convex dev` no ha corrido — esperado, ya documentado como pendiente en `2679158`, no es deuda nueva.
- 📝 `convex/auth.config.ts` creado (`domain` = Issuer URL de Clerk, `applicationID: "convex"`, del JWT template "convex" ya configurado en el dashboard) y sincronizado con `npx convex dev --once` contra `dev/blissful-clam-842`.
- ✅ **Gate de NF-001 cruzado: `identity.org_role` verificado contra una identidad real.** Gap encontrado primero: no había forma de loguearse (sin `ClerkProvider`, sin `app/(auth)/sign-in`/`sign-up`) — registrado en `04-SPEC-INVENTORY.md` v3 e implementado el mínimo (más un fix a `middleware.ts`: su matcher `"/(auth)(.*)"` no matcheaba nada real porque `(auth)` es route group y se pela de la URL). Con eso, query + página temporales (`convex/debugIdentity.ts`, `app/debug-identity/`, ninguna commiteada) mostraron `ctx.auth.getUserIdentity()` real. Primer intento con `org_role: null` — causa: sin organización activa en la sesión (confirmado contra la doc actual de Clerk, no memoria: `{{org.role}}` requiere `setActive()` explícito, no basta con ser miembro). Se agregó activación a la página temporal (auto-`setActive` si hay 1 sola membresía, `CreateOrganization` inline si hay 0, `OrganizationSwitcher` si hay 2+). Con la organización activa ("infrahub"): `org_role: "org:admin"` — coincide exactamente con el formato documentado, `getRole()` no requirió ajuste. NF-001 DoD actualizado (JWT template, verificación de formato y middleware quedan `[x]`; faltan los 12 tests). BE-001/002/003 pasan de `❌ blocked` a `⬜ pending` en la tabla de Sprint 1 — dejan de estar bloqueados. NF-001 sigue `in_progress`, no `done`.
- 🗑️ `convex/debugIdentity.ts` y `app/debug-identity/` borrados — ya cumplieron su propósito (el resultado del gate quedó documentado arriba y en el spec). `git status` confirmado sin rastro de ninguno de los dos.
- 📌 **Nota explícita para que una sesión futura no vuelva a tropezar con el mismo descubrimiento desde cero:** al intentar correr los 12 tests de NF-001 (`npx vitest run`) para marcarlo `done`, resultado: `No test files found` — cero escritos, y no podían estarlo, porque desde `T-NF001-I02` en adelante cada caso llama a mutations reales de `cuentasProveedores`/`servidores`/`dominios` que todavía no existían (DA-001/002/003 y BE-001/002/003 seguían `⬜ pending`, ni `convex/schema.ts` existía). **Los 12 tests de T-NF001-I01..I12 se escriben como archivo propio DESPUÉS de que DA-001/002/003 y BE-001/002/003 existan — mismo precedente que NF-001/NF-002 en el proyecto todo-list, donde el NF fundacional se cierra como efecto colateral del BE que lo ejercita, no antes.** No es un defecto del plan ni deuda — NF-001 se queda `in_progress` durante todo Sprint 1 por diseño; pasa a `done` cuando BE-003 (el último BE) cierre y esos 12 tests, recién escritos entonces, pasen. Ampliado también en el spec, sección "Verificación". Corregido en la misma revisión: BE-001 no estaba realmente despachable solo por el gate de NF-001 — también dependía de DA-001 (schema), que tampoco existía.
- ✅ **DA-001 (Schema de Cuentas de Proveedores) → `done`.** Primer spec de la sesión sin ningún bloqueo real (NF-001 no le aporta ni le quita nada — DA-001 nunca dependió de su gate, solo BE sí). `convex/schema.ts` con la tabla `cuentasProveedores` (9 campos, índice `by_estado`) tal cual el spec, sincronizado con `npx convex dev --once`. 3/3 tests de `docs/project/07-tests/DA-001.md` escritos en `convex/schema.test.ts` y pasando (`npx vitest run`) — requirió instalar `convex-test` + `@edge-runtime/vm` y cambiar `vitest.config.mts` a `environment: "edge-runtime"` (ninguno de los dos existía todavía). Gate completo (`tsc`/`eslint`/`vitest run`) limpio. BE-001 queda desbloqueado de verdad ahora (gate de NF-001 cruzado + DA-001 done) — próximo candidato lógico es DA-002 (Servidores), que ya no tiene ningún `pending` bloqueante de su lado.
- 🔜 **Cierre de sesión (Laly se desconecta) — 2 pendientes explícitos para la PRIMERA tarea de la próxima sesión, sin tocar ahora:**
  1. **Fix de conteo en `04-SPEC-INVENTORY.md`:** la fila `Data` de la tabla "Resumen" quedó en `Implemented: 1` (por DA-001), pero la fila `**Total**` no se actualizó — sigue en `**0**`. Debería decir `**1**`.
  2. **Migrar el gotcha de `edge-runtime` a `02-ARCHITECTURE.md`:** `convex-test` requiere `environment: "edge-runtime"` en `vitest.config.mts`, no `"node"` (ver comentario agregado ahí mismo hoy) — no está documentado en Architecture todavía, y es el tipo de decisión no obvia que la sección 7/CLAUDE.md espera que viva ahí, no solo en un comentario de config.

### 2026-08-07

- ✅ **Los 2 pendientes anotados al cierre de la sesión anterior (2026-08-06), resueltos antes de arrancar DA-002:**
  1. **Fix de conteo en `04-SPEC-INVENTORY.md`:** primer intento incompleto (solo sumó `Implemented` en la fila `Total` sin restar de `Approved`, dejando ambas filas sin cuadrar) — corregido en una segunda pasada: fila `Data` pasa de `Approved=3/Implemented=1` (sumaba 4 sobre un total de categoría de 3) a `Approved=2/Implemented=1` (suma 3, correcto — DA-001 se movió de `approved` a `implemented`, DA-002/DA-003 se quedan en `approved`); fila `**Total**` pasa de `Approved=16/Implemented=1` (sumaba 17 sobre 16 specs) a `Approved=15/Implemented=1` (suma 16). Cambio aritmético, no versionado (CONVENTIONS.md §7: la versión no sube por typos/correcciones de conteo).
  2. **Gotcha de `convex-test`/`edge-runtime` migrado a `02-ARCHITECTURE.md` §3.3:** vivía solo como comentario en `vitest.config.mts`. Agregado como subsección "Testing (`convex-test`)" en 3.3 — `environment: "edge-runtime"` (no `"node"`, el default de Vitest) más la dependencia `@edge-runtime/vm`. Sí es cambio sustantivo (decisión no obvia nueva documentada) → Architecture pasa de v1 a v2, con su línea de changelog. `CLAUDE.md` regenerado en el mismo paso (única fuente permitida de esa sección es Architecture §3, por su propio encabezado).
- ✅ **DA-002 (Schema de Servidores) → `done`.** Tabla `servidores` agregada a `convex/schema.ts` (9 campos, índice `by_cuentaProveedor`) tal cual el spec, sincronizada con `npx convex dev --once` contra `dev/blissful-clam-842` (`[+] servidores.by_cuentaProveedor` confirmado en la salida). 3/3 tests de `docs/project/07-tests/DA-002.md` (`T-DA002-U01/U02/U03`) agregados a `convex/schema.test.ts` junto a los de DA-001 — helper `seedCuentaProveedor()` extraído para no repetir el insert en cada test. Gate completo limpio: `npx tsc --noEmit` sin errores, `npx eslint .` sin errores nuevos (solo 5 warnings preexistentes en `convex/_generated/*` y `auth.config.ts`, no tocados por este cambio), `npx vitest run` → 6/6 passing (3 DA-001 + 3 DA-002). DA-003 queda desbloqueado de verdad (dependía de DA-001 `done` y DA-002 `done`, ambos ya cumplidos) — próximo candidato lógico.
- 🔧 **Gap retroactivo encontrado y corregido al cerrar DA-002: el status trail de DA-001 nunca se terminó de propagar el 2026-08-06.** Al ir a actualizar `04-SPEC-INVENTORY.md`/`06-TEST-INVENTORY.md` para DA-002, se encontró que DA-001 solo había actualizado la tabla "Resumen" de `04-SPEC-INVENTORY.md` (columna `Implemented`) — pero no: (1) su propio header `Status:` en `05-specs/DA-001-schema-cuentas-proveedores.md` (seguía `approved`, debía ser `implemented` por CONVENTIONS.md §4); (2) la fila de DA-001 en la "Matriz de trazabilidad" de `04-SPEC-INVENTORY.md` (seguía `draft`, nunca se había ni siquiera puesto en `approved` ahí); (3) los 3 tests `T-DA001-U01/U02/U03` en `06-TEST-INVENTORY.md` (matriz, "Cobertura por Spec" y "Resumen" seguían `defined`, pese a estar `passing` desde el 2026-08-06 según `docs/project/07-tests/DA-001.md` y este mismo log). Los 4 puntos corregidos hoy junto con el cierre de DA-002, para no repetir el mismo hueco. **Aprendizaje para sesiones futuras:** el paso 2-3 del protocolo de work unit de `AGENT.md` ("Actualiza status del spec en 04... Actualiza status de tests en 06...") cubre más de un documento por tipo de cambio (header del spec individual + matriz del inventario, no solo la tabla "Resumen") — conviene, al cerrar un spec, tocar los 3 lugares explícitamente en vez de solo el dashboard agregado.
- ✅ **Gap del párrafo anterior cerrado el mismo día, a pedido de Laly, antes de arrancar DA-003.** Las 14 filas de la "Matriz de trazabilidad" de `04-SPEC-INVENTORY.md` que seguían en `draft` se corrigieron a `approved`, copiando el header `Status:` real verificado spec por spec en `05-specs/` (fix mecánico, sin contenido inventado). DA-001/DA-002 quedan `implemented`, las otras 14 quedan `approved` — matriz ahora consistente con la tabla "Resumen" y con el changelog de ese documento. Ver changelog de `04-SPEC-INVENTORY.md`.

### 2026-08-11

- ✅ **DA-003 (Schema de Dominios) → `done`.** Tabla `dominios` agregada a `convex/schema.ts` (9 campos, índices `by_nombre`/`by_cuentaProveedor`/`by_servidor`) tal cual el spec, sincronizada con `npx convex dev --once` contra `dev/blissful-clam-842` (`[+] dominios.by_cuentaProveedor`, `[+] dominios.by_nombre`, `[+] dominios.by_servidor` confirmados en la salida). 2/2 tests de `docs/project/07-tests/DA-003.md` (`T-DA003-U01`, `T-DA003-U03`) agregados a `convex/schema.test.ts` reutilizando el helper `seedCuentaProveedor()` ya existente. Gate completo limpio: `npx tsc --noEmit` sin errores, `npx eslint .` sin errores nuevos (mismos 5 warnings preexistentes de sesiones anteriores, ninguno en el código tocado), `npx vitest run` → 8/8 passing (3 DA-001 + 3 DA-002 + 2 DA-003). Status propagado a los 3 lugares en el mismo paso de cierre, no como corrección retroactiva (aprendizaje explícito de la sesión de DA-002, 2026-08-07): header de `05-specs/DA-003-schema-dominios.md` (`approved` → `implemented`, DoD marcado `[x]`), fila de DA-003 en la matriz de `04-SPEC-INVENTORY.md` + tabla "Resumen" (`Data`: `Approved=0, Implemented=3`; `Total`: `Approved=13, Implemented=3`), y `06-TEST-INVENTORY.md` (matriz, "Cobertura por Spec" y "Resumen": `Unit` 4 defined/8 passing). Los 3 DA de Fase 1 quedan completos — BE-001, BE-002 y BE-003 (que dependían de sus respectivos schemas) quedan totalmente desbloqueados; próximo candidato lógico es BE-001 (primero en el orden de dependencia del Track A).
- ✅ **BE-001 (Backend de Cuentas de Proveedores) → `done`.** `convex/cuentasProveedores.ts` implementado tal cual el spec: `list`/`get`/`create`/`update`/`remove`, RN1-RN5 (incluida RN5 revalidada en `update` — `proveedor`/`emailCuenta` no vacíos si vienen en el patch, no solo en `create`, mismo patrón ya cerrado en sesiones de DA), `get` resuelve `servidores`/`dominios` vinculados (F-1.4 AC3), `remove` bloquea con vínculos activos (RN2). 8/8 tests de `docs/project/07-tests/BE-001.md` en `convex/cuentasProveedores.test.ts` (helper `asRole(t, role)` sobre `t.withIdentity({ subject, org_role })` para mockear rol vía Clerk custom claim, mismo mecanismo que `convex/lib/auth.ts` espera). Gate completo limpio: `npx tsc --noEmit`, `npx eslint .` (mismos 5 warnings preexistentes), `npx vitest run` → 16/16 passing (8 de DA-001/002/003 + 8 nuevos). Status propagado a los 3 lugares en el mismo paso: header de `05-specs/BE-001-backend-cuentas-proveedores.md` (`approved` → `implemented`, DoD `[x]`), matriz + "Resumen" de `04-SPEC-INVENTORY.md` (`Backend`: `Approved=2, Implemented=1`; `Total`: `Approved=12, Implemented=4`), y `06-TEST-INVENTORY.md` (`Integration`: 32 defined/8 passing; `Total`: 64 defined/16 passing). BE-002 (Servidores) es el siguiente en el Track A — depende de DA-002 (`done`) y del patrón de validación de referencia recién usado acá, sin bloqueo real.
- ✅ **BE-002 (Backend de Servidores) → `done`.** `convex/servidores.ts` implementado tal cual el spec: `list`/`get`/`create`/`update`/`remove`, RN1-RN6 (RN1 revalidada en `update` — `cuentaProveedorId` debe seguir apuntando a una cuenta real si viene en el patch; RN3 de `nombre` no vacío también en `update`, mismo patrón que BE-001 RN5), `get` resuelve `cuentaProveedor`/`dominios` vinculados (F-1.4 AC2), `remove` desvincula (no bloquea) los dominios que apuntaban al servidor (RN6). 7/7 tests de `docs/project/07-tests/BE-002.md` en `convex/servidores.test.ts`, mismo helper `asRole()` que BE-001, más un helper local `seedCuentaProveedor()` (insert directo, sin pasar por `cuentasProveedores.create`, para mantener el archivo autocontenido). Gate completo limpio: `npx tsc --noEmit`, `npx eslint .` (mismos 5 warnings preexistentes), `npx vitest run` → 23/23 passing. Status propagado a los 3 lugares en el mismo paso: header de `05-specs/BE-002-backend-servidores.md` (`approved` → `implemented`, DoD `[x]`), matriz + "Resumen" de `04-SPEC-INVENTORY.md` (`Backend`: `Approved=1, Implemented=2`; `Total`: `Approved=11, Implemented=5`), y `06-TEST-INVENTORY.md` (`Integration`: 25 defined/15 passing; `Total`: 57 defined/23 passing). BE-003 (Dominios) es el último del Track A — depende de DA-003 (`done`) y del patrón de validación de referencias ya usado en BE-001/BE-002.
- ✅ **BE-003 (Backend de Dominios) → `done`.** `convex/lib/dominios.ts` (`computeEstado`, umbral de 30 días inclusivo, `<=`) y `convex/dominios.ts` implementados tal cual el spec: `list`/`get`/`create`/`update`/`remove`, RN1-RN8 (RN1 unicidad de `nombre` revalidada en `update` excluyendo el propio registro; RN3/RN4 referencias a `cuentaProveedorId`/`servidorId` revalidadas si vienen en el patch; `nombre` no vacío también en `update`, mismo patrón que BE-001/BE-002; `estado` nunca se acepta como input ni se persiste, siempre derivado en `list`/`get`), `get` resuelve `cuentaProveedor`/`servidor` vinculados (F-1.4 AC1). 13/13 tests de `docs/project/07-tests/BE-003.md` en `convex/dominios.test.ts`, mismo helper `asRole()`, más `seedCuentaProveedor()`/`seedServidor()` locales; `T-BE003-I13` confirma explícitamente que el documento crudo (`ctx.db.get`, sin pasar por la function `get`) no tiene una clave `estado`. Gate completo limpio: `npx tsc --noEmit`, `npx eslint .` (mismos 5 warnings preexistentes), `npx vitest run` → 36/36 passing. Status propagado a los 3 lugares en el mismo paso: header de `05-specs/BE-003-backend-dominios.md` (`approved` → `implemented`, DoD `[x]`), matriz + "Resumen" de `04-SPEC-INVENTORY.md` (`Backend`: `Approved=0, Implemented=3`; `Total`: `Approved=10, Implemented=6`), y `06-TEST-INVENTORY.md` (`Integration`: 12 defined/28 passing; `Total`: 44 defined/36 passing). **Los 3 BE de Fase 1 quedan completos — cierra el Track A del Sprint 1.** Pendiente para dejar Sprint 1 100% `done`: escribir los 12 tests de NF-001 (T-NF001-I01..I12), posible recién ahora que existen los 3 BE que ejercitan RBAC real (ver spec NF-001, sección "Verificación", y "Riesgos del sprint" más abajo — no hecho en esta sesión, no pedido).
- ✅ **NF-001 (Autenticación y control de acceso por rol) → `done`.** Los 12 tests T-NF001-I01..I12 escritos en `convex/lib/auth.test.ts`, llamando a las mutations/queries reales de `cuentasProveedores`/`servidores`/`dominios` (BE-001/002/003) — no a una estructura simulada, tal como exigía la sección "Verificación" del spec. Cubren las 12 combinaciones rol × acción sin colapsar ninguna: Viewer rechazado en `create`/`update`/`remove` de las 3 entidades (I02-I04); Developer permitido en `create`/`update` pero rechazado en `remove` (I05-I07); Manager permitido en `remove` (I08, con 3 cuentas/servidor/dominio separados para no chocar con RN2 de BE-001) y sin capacidad de gestión de roles (I09 — revisión de superficie de API vía `@ts-expect-error` más rechazo runtime por la validación estricta de args de Convex); Admin con control total create→update→remove en las 3 entidades (I10); los 4 roles con acceso de lectura vía `list`/`get` (I11); y una llamada directa a Convex, bypaseando por completo la UI, rechazada igual que si viniera del cliente (I12). Los 12 pasaron en el primer intento, sin necesidad de tocar `convex/lib/auth.ts` ni ningún BE. Gate completo limpio: `npx tsc --noEmit`, `npx eslint .` (mismos 5 warnings preexistentes), `npx vitest run` → **48/48 passing** (36 previos + estos 12). Status propagado a los 3 lugares en el mismo paso: header de `05-specs/NF-001-autenticacion-y-control-de-acceso-por-rol.md` (`approved` → `implemented`, DoD `[x]`, sección "Verificación" cerrada con fecha), matriz + "Resumen" de `04-SPEC-INVENTORY.md` (`Non-functional`: `Approved=2, Implemented=1`; `Total`: `Approved=9, Implemented=7`), y `06-TEST-INVENTORY.md` (`Integration`: 0 defined/40 passing — el 100% de los tests de integración del inventario quedan escritos y verdes). **Con esto, todo el Sprint 1 queda `done` salvo NF-002/NF-003, que siguen `partial` a propósito** (sus tests M dependen de UI, se cierran en Sprint 2 según lo planeado desde v1 de este documento).

### 2026-08-12

- ⚠️ **FE-001 a FE-006 → `partial`.** Sprint 2 completo en código, sin bloqueos de negocio reales (ninguna pausa necesaria). Detalle por spec:
  - **shadcn/ui inicializado por primera vez** (`npx shadcn@latest init` + `add table badge sheet input label textarea select switch calendar popover skeleton sonner card`) — no existía scaffold de UI hasta ahora. `lib/utils.ts` (`cn()`) generado por el CLI.
  - **FE-001** (`app/dominios/`, `DominiosTable.tsx`, `EstadoBadge.tsx`, `DominioDetailCard.tsx`): tabla ordenada por `fechaVencimiento` asc, colapsa a cards en mobile, `EstadoBadge` cubre los 6 valores reales de estado del catálogo (activo/por_vencer/vencido/activa/inactiva/inactivo) aunque su test unit documentado solo cubre 4 (tal cual el spec). Sección "Relacionados" del wireframe NO implementada — explícitamente diferida a FE-007 en el propio texto del spec.
  - **FE-002/FE-003**: mismo patrón, reutilizan `EstadoBadge`. `ServidoresTable` resuelve el nombre del proveedor con un `useQuery(api.cuentasProveedores.list)` adicional (lookup client-side por id) — `servidores.list` (BE-002) no lo resuelve y no hay AC que pida tocar ese spec ya cerrado.
  - **FE-004/FE-005/FE-006** (`CuentaProveedorForm.tsx`/`ServidorForm.tsx`/`DominioForm.tsx`, `SecretosWarning.tsx` compartido, `NativeSelect.tsx` compartido): un solo componente por entidad para crear/editar (prop `mode`), viven en un `Sheet` sin ruta dedicada, triggers "Nuevo X" en la lista y "Editar" en el detalle (agregado a los 3 `DetailCard` de FE-001/002/003 — la lógica vive ahí porque el wireframe de detalle no lo dibuja pero la prosa de FE-004/005/006 sí lo exige explícitamente). **Decisión de fidelidad, no de negocio:** ningún campo usa `required` nativo — el texto "no hay validación de campo-vacío optimista en cliente, la fuente de verdad es el backend" (repetido en los 3 specs) se toma literal; confirmado necesario porque el script de `T-FE004-U01` en el propio spec envía el formulario vacío y espera que la mutation se invoque igual. Selects son `<select>` nativo (`NativeSelect.tsx`), no el Select de shadcn (listbox custom) — así los scripts E2E documentados (`.selectOption()`) siguen siendo válidos tal cual están escritos. `DominioForm` omite la clave `servidorId` del patch por completo (no `undefined`) cuando el usuario elige "— ninguno —" en modo edición, porque `dominios.update` no soporta desvincular explícito (BE-003 "Qué NO hace", límite documentado, no un bug nuevo).
  - **`lib/roles.ts`** (rol cliente vía `useAuth().orgRole`, mismo origen que `convex/lib/auth.ts` — prefijo `"org:"`), **`lib/useOrgMembers.ts`** (`useOrganization({ memberships: ... })` de Clerk, resuelve el selector de "Responsable" y el nombre mostrado en tablas/detalle en vez del id crudo), **`lib/parseFechaVencimiento.ts`**/**`lib/formatFecha.ts`** (convención de timezone de FE-006, con test unit de control que confirma que difiere del bug de medianoche UTC).
  - **`components/recursos/QueryErrorBoundary.tsx`** (nuevo, no nombrado en ningún spec pero necesario): estado "Error" de FE-001/002/003 asume que una query fallida puede mostrarse con un `toast`, pero `useQuery` de Convex relanza el error de forma síncrona en el render — solo un error boundary de React (class component) puede capturarlo sin tumbar la página. Implementado una vez, compartido entre las 3 entidades.
  - **Gate completo verde:** `npx tsc --noEmit` (0 errores), `npx eslint .` (0 errores, mismos 5 warnings preexistentes), `npx vitest run` → **56/56 passing** (48 previos + `T-FE001-U01`, `T-FE004-U01`, `T-FE006-U01`). `npx next build` corrido además como verificación extra (no exigida por el gate de `CLAUDE.md`, pero razonable dado el volumen de código nuevo) — compiló limpio, las 8 rutas nuevas listadas correctamente.
  - **Por qué `partial` y no `done`:** de los 32 tests planificados del sprint, solo los 3 unit corrieron y pasaron. Las 13 E2E (Playwright, instalado esta sesión — `playwright.config.ts`, `tests/e2e/helpers.ts`, `tests/e2e/fe-00{1..6}.spec.ts`) están escritas con selectores reales contra la UI construida, pero **no ejecutadas**: requieren 4 usuarios de prueba reales (uno por rol) en la organización de Clerk del proyecto, con env vars `E2E_<ROL>_EMAIL`/`PASSWORD` — infraestructura que no existe y no es configurable desde este ambiente (sin acceso al dashboard de Clerk). `loginAs()` fue escrito para fallar explícitamente si esas env vars faltan, en vez de simular un login que no puede verificar — ninguna E2E se reporta como `passing` sin haber corrido de verdad. Las 9 Manual requieren ejecución humana (Laly), como siempre. **Decisión de status, no ambigua, aplicando precedente ya establecido:** mismo criterio que NF-002/NF-003 en Sprint 1 — código completo + gate verde no promueve el status del spec a `implemented` si su DoD de tests no está 100% cumplido; los 6 specs quedan `approved`, marcados `⚠️ partial` en el dashboard de este sprint.
  - **Fuera de alcance de esta sesión, a propósito:** NF-002 (`T-NF002-M01`) y NF-003 (`T-NF003-M01`) ya son ejecutables (existen las 6 vistas y los 3 formularios que sus tests manuales necesitan) pero no se tocaron — la tarea pedida fue específicamente FE-001..006, cerrarlos también hubiera sido scope creep no pedido. Quedan anotados como "ya ejecutables, pendientes" en la tabla de tests de este sprint.

---

## Defectos

_Sin defectos registrados — la implementación no ha comenzado._

| ID | Título | Spec afectado | Severidad | Status | Sprint |
|---|---|---|---|---|---|
| — | — | — | — | — | — |

---

## Dashboard de progreso

### Por Spec (global)

| Status | Count | % |
|---|---|---|
| ⬜ Pending | 3 | 19% |
| 🔄 In progress | 0 | 0% |
| ✅ Done | 7 | 44% |
| ⚠️ Partial | 6 | 37% |
| ❌ Blocked | 0 | 0% |
| **Total** | **16** | **100%** |

`✅ Done`: DA-001 — schema `cuentasProveedores` + 3/3 tests passing (2026-08-06). DA-002 — schema `servidores` + 3/3 tests passing (2026-08-07). DA-003 — schema `dominios` + 2/2 tests passing (2026-08-11). BE-001 — CRUD de cuentas de proveedores + 8/8 tests passing (2026-08-11). BE-002 — CRUD de servidores + 7/7 tests passing (2026-08-11). BE-003 — CRUD de dominios + `computeEstado` + 13/13 tests passing (2026-08-11). NF-001 — `requireAuth`/`requireRole` + 12/12 tests passing (2026-08-11), cerrado como efecto colateral de que los 3 BE ya existieran, según lo planeado desde el inicio.

`⚠️ Partial`: FE-001 a FE-006 (2026-08-12) — código + gate + tests unit propios (`T-FE001-U01`, `T-FE004-U01`, `T-FE006-U01`) 100% completos; E2E (13, escritas en `tests/e2e/`, sin ejecutar por falta de usuarios de prueba de Clerk) y Manual (9, requieren ejecución humana) pendientes. Mismo criterio que NF-002/NF-003 en Sprint 1 (siguen `⬜ pending` acá — ver nota de "Pending" abajo — porque a diferencia de las FE, en ellas no se tocó código ni tests en esta sesión, fuera del alcance pedido).

`⬜ Pending`: FE-007 (Sprint 3, no empezado), NF-002 y NF-003 (sus tests manuales ya son ejecutables desde que existe la UI de Sprint 2, pero no se corrieron en esta sesión — fuera del alcance pedido, ver log del 2026-08-12).

`❌ Blocked`: ninguno — BE-001, BE-002 y BE-003 pasaron a `⬜ pending` el 2026-08-06 al cruzarse el gate de NF-001 + DA-001 `done` (ver Sprint 1 y log del 2026-08-06).

### Por Test (global)

| Status | Count | % |
|---|---|---|
| ⬜ Pending | 29 | 36% |
| ✅ Passing | 51 | 64% |
| ❌ Failing | 0 | 0% |
| ⏭️ Skipped | 0 | 0% |
| **Total** | **80** | **100%** |

### Defectos

| Status | Count |
|---|---|
| 🔴 Open | 0 |
| 🟡 In progress | 0 |
| 🟢 Fixed | 0 |
| ✅ Verified | 0 |
| ⚪ Wontfix | 0 |

## Changelog

- v1 (2026-08-04): Plan inicial con 3 sprints (Sprint 1: backend completo — NF-001, DA-001/002/003, BE-001/002/003, NF-002/003; Sprint 2: UI completa — FE-001 a FE-006; Sprint 3: navegación cruzada — FE-007), siguiendo el orden de dependencias confirmado por Laly. Fechas propuestas, sujetas a ajuste — el orden y las dependencias son lo fijo, el calendario es estimado.
- v1 (2026-08-04): El riesgo de `identity.org_role` no verificado (mencionado en "Riesgos del sprint") solo vivía ahí — no bloqueaba nada explícito en la tabla de specs, así que era saltable por accidente. Corregido: BE-001, BE-002 y BE-003 pasan de `⬜ pending` a `❌ blocked` en la tabla de specs de Sprint 1, con la condición exacta de desbloqueo (el ítem específico del DoD de NF-001, no "NF-001 done" en general) repetida en cada fila y en el diagrama de dependencias. Dashboard actualizado (13 pending + 3 blocked = 16). Aprobado por Laly.
