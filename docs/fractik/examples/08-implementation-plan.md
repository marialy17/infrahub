# Ejemplo Nivel 08: Implementation Plan-Log (proyecto Fractik)

> Documento de ejemplo del framework. Muestra el template `08-implementation-plan.md` resuelto para el proyecto Fractik (Fase 1, en curso). En un proyecto real este contenido vive en `docs/project/08-IMPLEMENTATION-PLAN.md` y se actualiza cada sesión.

---

# Implementation Plan-Log: Fractik

> **ID:** IMPL-fractik
> **Versión:** 1
> **Fecha inicio:** 2026-0-01
> **Padres:** SPECS-fractik, TESTS-fractik

---

## Sprints

### Sprint 1: Foundation

> **Objetivo:** App deployada con auth, org switcher, sidebar y dark mode
> **Fechas:** 2026-07-28 → 2026-07-30
> **Status:** completed

#### Specs planificados

| Spec | Tipo | Feature | Status | Asignado a | Notas |
|---|---|---|---|---|---|
| NF-001 | NF | F-10.1 | ✅ done | Claude Code | |
| NF-002 | NF | F-10.2 | ✅ done | Claude Code | |
| FE-001 | FE | F-10.3 | ✅ done | Claude Code | |
| FE-002 | FE | F-10.4 | ✅ done | Claude Code | |

#### Tests planificados

| Test | Tipo | Spec | Status | Notas |
|---|---|---|---|---|
| T-NF001-I01 | I | NF-001 | ✅ passing | |
| T-NF001-I02 | I | NF-001 | ✅ passing | |
| T-NF002-U01 | U | NF-002 | ✅ passing | |

### Sprint 2: Data Model + CRUD

> **Objetivo:** Crear proyectos, capabilities, features, specs y tests con datos persistentes
> **Fechas:** 2026-07-31 → 2026-08-02
> **Status:** active

#### Specs planificados

| Spec | Tipo | Feature | Status | Asignado a | Notas |
|---|---|---|---|---|---|
| DA-001 | DA | F-1.1 | ✅ done | Claude Code | |
| DA-002 | DA | F-2.1 | ✅ done | Claude Code | |
| DA-003 | DA | F-2.2 | ✅ done | Claude Code | |
| DA-004 | DA | F-2.4 | 🔄 in_progress | Claude Code | Schema listo, falta index optimization |
| DA-005 | DA | F-2.5 | ⬜ pending | | Depende de DA-004 |
| DA-006 | DA | F-2.3 | ⬜ pending | | Paralelo con DA-004 |
| BE-001 | BE | F-1.1 | ✅ done | Claude Code | |
| BE-004 | BE | F-2.1 | ✅ done | Claude Code | |
| BE-005 | BE | F-2.2 | 🔄 in_progress | Claude Code | |
| BE-007 | BE | F-2.4 | ⬜ pending | | Depende de DA-004 |
| FE-003 | FE | F-1.1 | ⬜ pending | | Depende de BE-001 |
| FE-006 | FE | F-2.1 | ⬜ pending | | Depende de BE-004 |

#### Tests planificados

| Test | Tipo | Spec | Status | Notas |
|---|---|---|---|---|
| T-DA001-U01 | U | DA-001 | ✅ passing | |
| T-BE001-I01 | I | BE-001 | ✅ passing | |
| T-BE004-I01 | I | BE-004 | ✅ passing | |
| T-BE005-I01 | I | BE-005 | ⬜ pending | Espera move entre capabilities |
| T-DA004-U01 | U | DA-004 | ⬜ pending | |
| T-DA004-U02 | U | DA-004 | ⬜ pending | |
| T-BE007-I01 | I | BE-007 | ⬜ pending | |
| T-BE007-I02 | I | BE-007 | ⬜ pending | |
| T-BE007-I03 | I | BE-007 | ⬜ pending | |
| T-BE007-I04 | I | BE-007 | ⬜ pending | |
| T-BE007-U01 | U | BE-007 | ⬜ pending | |

#### Dependencias

```
DA-001 → BE-001 → FE-003
DA-002 → BE-004 → FE-006
DA-003 → BE-005
DA-004 → BE-007          DA-006 (paralelo)
DA-005 (después de DA-004)
```

#### Tracks paralelos

- Track A: DA-001 → BE-001 → FE-003 (projects)
- Track B: DA-002 → BE-004 → FE-006 (capabilities)
- Track C: DA-003 → BE-005 (features)
- Track D: DA-004 → BE-007 (specs) || DA-006 (stories)
- Track E: DA-005 (test cases, después de DA-004)

#### Riesgos del sprint

1. DA-004 bloquea el track D completo y DA-005; si la optimización de índices se alarga, adelantar DA-006 y FE-003 (independientes). Plan B: aprobar índices actuales y abrir spec de optimización aparte.

---

## Log de implementación

### 2026-04-01

- ✅ NF-001: Auth con Clerk configurado y funcionando
- ✅ NF-002: Multi-tenancy pattern implementado con getAuthUser()
- ✅ FE-001: Sidebar con collapse/expand y org switcher
- ✅ FE-002: Layout con dark/light mode y Shadcn base
- Sprint 1 completado

### 2026-04-03

- ✅ DA-001: Schema projects con validators e índices
- ✅ DA-002: Schema capabilities
- ✅ BE-001: CRUD mutations para projects
- 🔄 DA-003: Schema features (80%, falta acceptance criteria validator)

### 2026-04-04

- ✅ DA-003: Schema features completado
- ✅ BE-004: CRUD mutations capabilities
- 🔄 BE-005: Features mutations (60%, move entre capabilities pendiente)
- 🔄 DA-004: Schema specs (90%, revisando índices)
- 🐛 DEF-001: Slug duplicado no se maneja → BE-001 afectado
- 📝 Convención descubierta: los sortOrder se asignan en incrementos de 1000 para permitir inserciones intermedias sin renumerar → migrar a ARCH sección 3.3

---

## Defectos

| ID | Título | Spec afectado | Severidad | Status | Sprint |
|---|---|---|---|---|---|
| DEF-001 | Slug duplicado permite crear proyectos con mismo slug en misma org | BE-001 | high | open | 2 |

### DEF-001: Slug duplicado

> **Severidad:** high
> **Spec afectado:** BE-001 (CRUD mutations projects)
> **Descubierto en:** Sprint 2
> **Status:** open

**Descripción:** projects.create no valida unicidad de slug dentro de la org. Dos proyectos pueden tener el mismo slug, causando conflicto en rutas.

**Pasos para reproducir:**
1. Crear proyecto "My Project" (slug: my-project)
2. Crear otro proyecto "My Project" (intenta slug: my-project)
3. Ambos se crean sin error

**Resultado esperado:** Segundo proyecto genera slug "my-project-2" o muestra error.
**Resultado actual:** Ambos quedan con slug "my-project".
**Fix:** Agregar check de unicidad en create mutation: query by_org_slug, si existe, append "-{n}".

---

## Dashboard de progreso

### Sprint 2 - Specs

| Status | Count | % |
|---|---|---|
| ⬜ Pending | 5 | 41% |
| 🔄 In progress | 2 | 17% |
| ✅ Done | 5 | 42% |
| ⚠️ Partial | 0 | 0% |
| ❌ Blocked | 0 | 0% |
| **Total** | **12** | **100%** |

### Sprint 2 - Tests

| Status | Count | % |
|---|---|---|
| ⬜ Pending | 8 | 73% |
| ✅ Passing | 3 | 27% |
| ❌ Failing | 0 | 0% |
| ⏭️ Skipped | 0 | 0% |
| **Total** | **11** | **100%** |

### Defectos

| Status | Count |
|---|---|
| 🔴 Open | 1 |
| 🟡 In progress | 0 |
| 🟢 Fixed | 0 |
| ✅ Verified | 0 |
| ⚪ Wontfix | 0 |

## Changelog

- v1 (2026-04-01): plan inicial con Sprints 1 y 2.
