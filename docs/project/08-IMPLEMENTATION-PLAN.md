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
| NF-001 | NF | F-2.1 | 🔄 in_progress | Claude Code | Primero de todos — `requireAuth`/`requireRole` del que dependen BE-001/002/003. Código de `convex/lib/auth.ts` y `middleware.ts` ya escrito (2026-08-04), fiel al spec. **Falta lo que no se puede hacer sin cuentas reales:** scaffold (Next.js/Convex/Clerk), JWT template de Clerk con `org_role`, y sobre todo la verificación de `identity.org_role` contra una identidad autenticada real — el ítem del DoD que desbloquea BE-001/002/003. Sin eso, NF-001 no pasa a `done` ni cruza el gate, sin importar que el código ya exista. |
| DA-001 | DA | F-1.2 | ⬜ pending | | Sin dependencias de otro DA. |
| DA-002 | DA | F-1.3 | ⬜ pending | | Depende de DA-001 (`servidores.cuentaProveedorId` la referencia). |
| DA-003 | DA | F-1.1 | ⬜ pending | | Depende de DA-001 y DA-002 (referencia ambas). |
| BE-001 | BE | F-1.2, F-1.4 | ❌ blocked | | **Bloqueado hasta que el DoD de NF-001 marque explícitamente "Formato real de `identity.org_role` verificado contra una identidad autenticada real" — no alcanza con que NF-001 esté `done` en general.** Si `getRole` se escribe sobre el supuesto documentado sin verificar, y el campo real difiere, este spec (y BE-002/003) heredan el bug. Depende también de DA-001. |
| BE-002 | BE | F-1.3, F-1.4 | ❌ blocked | | **Mismo bloqueo que BE-001** (verificación de `identity.org_role`) — no desbloquea antes ni independientemente. Depende también de DA-002 y del patrón de validación de referencia ya resuelto en BE-001. |
| BE-003 | BE | F-1.1, F-1.4 | ❌ blocked | | **Mismo bloqueo que BE-001/BE-002.** Depende también de DA-003 y del patrón de BE-001/BE-002. El más grande de los 16 specs (8 RN, 13 tests) — si el sprint se atrasa, es el candidato más probable. |
| NF-002 | NF | (transversal) | ⬜ pending | | Verificable en paralelo desde que BE-001 usa su primer índice — no bloquea la secuencia. Su test `T-NF002-M01` (percepción de carga instantánea) solo se puede correr completo cuando existan vistas en Sprint 2 — se marca ⚠️ partial al cierre de este sprint, no ✅ done, y se cierra en Sprint 2. |
| NF-003 | NF | (transversal) | ⬜ pending | | La revisión de schema (DA-001/002/003 sin campos de secretos) se cierra en este sprint. Su DoD completo (`SecretosWarning.tsx` en los 3 formularios) depende de FE-004/005/006 — igual que NF-002, se marca ⚠️ partial al cierre de Sprint 1 y se cierra en Sprint 2. |

#### Tests planificados

80 tests en total documentados en `06-TEST-INVENTORY.md`; este sprint cubre los de NF-001, DA-001/002/003 y BE-001/002/003 completos (12 + 3+3+2 + 8+7+13 = 48 tests), más los de NF-002/NF-003 que no dependen de UI:

| Test | Tipo | Spec | Status | Notas |
|---|---|---|---|---|
| T-NF001-I01 a I12 | I | NF-001 | ⬜ pending | Los 12, sin colapsar — gate de merge en CI desde este sprint en adelante |
| T-DA001-U01 a U03 | U | DA-001 | ⬜ pending | |
| T-DA002-U01 a U03 | U | DA-002 | ⬜ pending | |
| T-DA003-U01, U03 | U | DA-003 | ⬜ pending | |
| T-BE001-I01 a I08 | I | BE-001 | ⬜ pending | |
| T-BE002-I01 a I07 | I | BE-002 | ⬜ pending | |
| T-BE003-I01 a I13 | I | BE-003 | ⬜ pending | El más grande — priorizar T-BE003-I13 (estado no persistido) por ser el más propenso a regresión silenciosa |
| T-NF003-U01 | U | NF-003 | ⬜ pending | Revisión de nombres de campo, no depende de UI |
| T-NF002-M01, T-NF003-M01 | M | NF-002, NF-003 | ⬜ pending | No ejecutables hasta Sprint 2 (requieren vistas/formularios) — quedan `blocked` hasta entonces, no `failing` |

Ver `06-TEST-INVENTORY.md` para el detalle completo de cada test (setup, ejecución, resultado esperado).

#### Dependencias

```
NF-001 (requireAuth / requireRole)
  │
  ├── ⚠️ GATE: identity.org_role verificado contra identidad real ── (bloquea lo de abajo)
  │
  ├────────────┬────────────┐
  ▼            │            │
DA-001 ──────► DA-002 ────► DA-003        (DA-001/002/003 NO dependen del gate — solo de NF-001 existiendo)
  │              │            │
  ▼              ▼            ▼
BE-001 ──────► BE-002 ────► BE-003        (BE-001/002/003 SÍ dependen del gate — ❌ blocked hasta que se cruce)
```

`DA-002` referencia `DA-001`; `DA-003` referencia ambas. `BE-001/002/003` dependen cada uno de su propio DA y de `NF-001` — pero específicamente del gate de verificación de `identity.org_role` dentro de NF-001, no solo de que el spec exista (ver Status `❌ blocked` en la tabla de specs de arriba). El orden BE-001→002→003 no es una dependencia estructural dura entre ellos (cada BE solo necesita su propio DA + el gate cruzado), pero se mantiene el mismo orden que los DA por consistencia de patrón (cada BE reutiliza el enfoque de validación de referencias del anterior).

```
NF-002 ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄►  (verificación continua, no bloquea)
NF-003 ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄►  (revisión de schema en este sprint; DoD completo en Sprint 2)
```

#### Tracks paralelos

- **Track A (crítico, secuencial):** NF-001 → DA-001 → DA-002 → DA-003 → BE-001 → BE-002 → BE-003. No paraleliza dentro de sí mismo — la secuencia fue un requisito explícito, no una limitación técnica en todos los pasos (DA/BE sí podrían reordenarse parcialmente, pero se mantiene el orden por consistencia y porque así lo pidió Laly).
- **Track B (paralelo, no bloqueante):** NF-002 — se verifica a medida que BE-001/002/003 usan sus índices.
- **Track C (paralelo, no bloqueante):** NF-003 — se revisa el schema a medida que DA-001/002/003 se completan.

#### Riesgos del sprint

1. **La pregunta abierta de NF-001 (formato real de `identity.org_role`) es un supuesto no verificado, no un hecho.** Si el campo real difiere de lo documentado, BE-001/002/003 heredan el supuesto equivocado (mismo tipo de error que `afterSignOutUrl` en el proyecto todo-list, según la propia advertencia del spec). Plan B: verificar contra una identidad autenticada real como primera tarea del sprint, antes de escribir `getRole` — no al final.
2. **El Track A es 100% secuencial y es el único camino crítico del sprint** — un bloqueo en cualquier DA/BE detiene todo lo que viene después, sin track paralelo de respaldo. Plan B: cada DA/BE ya está dimensionado para "una sesión de agente" (regla de Fractik, anti-patrón "specs novela") — si alguno se traba, partirlo en vez de forzarlo.
3. **NF-002/NF-003 quedan con DoD parcial al cierre de este sprint** (sus tests M dependen de UI). Riesgo bajo — es una consecuencia esperada de ser transversales, documentada de antemano, no un defecto — pero hay que recordar cerrarlos explícitamente al final de Sprint 2, no dejarlos "olvidados" en `partial`.

---

### Sprint 2: UI completa — listas, detalle y formularios por entidad

> **Objetivo:** Cualquier usuario autenticado puede ver, crear y editar los 3 tipos de recursos desde la app (listas, detalle sin relaciones cruzadas todavía, y formularios con validación de errores mostrada vía toast) — el catálogo es usable end-to-end para captura manual, la propuesta de valor central de Fase 1 (Vision: "de una búsqueda manual a consulta directa").
> **Fechas:** 2026-08-11 → 2026-08-15 (propuesto, 5 días)
> **Status:** planning

#### Specs planificados

| Spec | Tipo | Feature | Status | Asignado a | Notas |
|---|---|---|---|---|---|
| FE-001 | FE | F-1.1 | ⬜ pending | | Depende de BE-003 (dominios). Paralelo con FE-006 (mismo recurso, no depende de FE-001). |
| FE-002 | FE | F-1.2 | ⬜ pending | | Depende de BE-001 (cuentas). Paralelo con FE-004. |
| FE-003 | FE | F-1.3 | ⬜ pending | | Depende de BE-002 (servidores). Paralelo con FE-005. |
| FE-004 | FE | F-1.2 | ⬜ pending | | Depende de BE-001, no de FE-002 — puede ir en paralelo con la lista de la misma entidad. |
| FE-005 | FE | F-1.3 | ⬜ pending | | Depende de BE-002, no de FE-003. |
| FE-006 | FE | F-1.1 | ⬜ pending | | Depende de BE-003, BE-001 y BE-002 (selects de cuenta/servidor), no de FE-001. |

#### Tests planificados

32 tests (2 e2e + 1 unit + 1 manual de FE-001; 2 e2e + 1 manual de FE-002; 2 e2e + 1 manual de FE-003; 1 e2e happy + 1 e2e error + 1 unit + 2 manual de FE-004; 1 e2e happy + 1 e2e error + 2 manual de FE-005; 2 e2e happy + 1 e2e error + 2 manual + 1 unit de FE-006):

| Test | Tipo | Spec | Status | Notas |
|---|---|---|---|---|
| T-FE001-E01, E02, U01, M01 | E/U/M | FE-001 | ⬜ pending | |
| T-FE002-E01, E02, M01 | E/M | FE-002 | ⬜ pending | |
| T-FE003-E01, E02, M01 | E/M | FE-003 | ⬜ pending | |
| T-FE004-E01, E02, U01, M01, M02 | E/U/M | FE-004 | ⬜ pending | M02 valida el fix de RN5 aplicado en BE-001 durante revisión |
| T-FE005-E01, E02, M01, M02 | E/M | FE-005 | ⬜ pending | |
| T-FE006-E01, E02, E03, M01, M02, U01 | E/M/U | FE-006 | ⬜ pending | U01 es el test de timezone (fin de día en zona local) — priorizarlo, protege contra un bug real de "vencido un día antes/después" |
| T-NF002-M01 | M | NF-002 | ⬜ pending | Se cierra en este sprint — ya existen las 6 vistas que el test necesita |
| T-NF003-M01 | M | NF-003 | ⬜ pending | Se cierra en este sprint — ya existen los 3 formularios con `SecretosWarning.tsx` |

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

1. **Si Sprint 1 cerró con tests fallando o sin correr, este sprint construye UI sobre un backend no verificado.** Plan B: correr la suite completa de Sprint 1 (`npx vitest run`) antes de arrancar, no asumir que "specs done" implica "tests passing".
2. **Sin librería de formularios** (decisión explícita en FE-004/005/006 — no está en el stack aprobado). Si el volumen de validación por campo se vuelve tedioso con estado controlado a mano, la tentación es agregar `react-hook-form` a mitad de sprint. Plan B: si aparece fricción real, se abre como propuesta de ADR en Architecture, no se decide ad-hoc en un spec de Fase 1.
3. **6 specs en paralelo real requiere que los 3 BE de Sprint 1 ya estén 100% done**, no solo "done" en el nombre — un defecto tardío descubierto en BE-002 durante Sprint 2 bloquearía tanto FE-003 como FE-005 a la vez (mismo Track). Plan B: si aparece, se registra como `DEF-{nnn}` (ver sección Defectos) vinculado al BE afectado, y ambos FE de ese track pausan hasta el fix.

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
| ⬜ Pending | 12 | 75% |
| 🔄 In progress | 1 | 6% |
| ✅ Done | 0 | 0% |
| ⚠️ Partial | 0 | 0% |
| ❌ Blocked | 3 | 19% |
| **Total** | **16** | **100%** |

`🔄 In progress`: NF-001 — código escrito, pendiente de scaffold y verificación del gate (ver log del 2026-08-04).

`❌ Blocked`: BE-001, BE-002, BE-003 — los 3 bloqueados por el mismo gate (verificación de `identity.org_role` en NF-001, ver Sprint 1).

### Por Test (global)

| Status | Count | % |
|---|---|---|
| ⬜ Pending | 80 | 100% |
| ✅ Passing | 0 | 0% |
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
