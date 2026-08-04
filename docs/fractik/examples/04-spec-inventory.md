# Ejemplo Nivel 04: Spec Inventory (proyecto Fractik)

> Documento de ejemplo del framework. Muestra el template `04-spec-inventory.md` resuelto para el proyecto Fractik (Fase 1, parcial). En un proyecto real este contenido vive en `docs/project/04-SPEC-INVENTORY.md`.

---

# Spec Inventory: Fractik

> **ID:** SPECS-fractik
> **Versión:** 1
> **Fecha:** 2026-04-01
> **Autor:** Claude (generado) / Fernando Vázquez (revisión)
> **Status:** approved
> **Padres:** REQ-fractik, ARCH-fractik

---

## Tipos de Spec

| Tipo | Prefijo | Qué define en este proyecto |
|---|---|---|
| Non-functional | NF- | Auth patterns, multi-tenancy rules, rate limiting, accesibilidad |
| Backend | BE- | Convex schema functions, queries, mutations, HTTP Actions |
| Frontend | FE- | Componentes React, rutas App Router, layout, responsive |
| Data | DA- | Tablas Convex, índices, relaciones, reglas de integridad |

## Matriz de trazabilidad

| Spec ID | Título | Tipo | Feature | ACs cubiertos | Status |
|---|---|---|---|---|---|
| NF-001 | Auth pattern con Clerk | NF | F-10.1 | AC1-AC6 | approved |
| NF-002 | Multi-tenancy por orgId | NF | F-10.2 | AC1-AC5 | approved |
| NF-003 | Rate limiting en HTTP Actions | NF | F-8.1 | AC6 | draft |
| DA-001 | Schema de projects | DA | F-1.1 | AC1-AC4 | approved |
| DA-002 | Schema de capabilities | DA | F-2.1 | AC1-AC3, AC7 | approved |
| DA-003 | Schema de features | DA | F-2.2 | AC1-AC3, AC6 | approved |
| DA-004 | Schema de specs | DA | F-2.4 | AC1-AC3, AC9 | approved |
| DA-005 | Schema de tests | DA | F-2.5 | AC1-AC4 | approved |
| DA-006 | Schema de userStories | DA | F-2.3 | AC1-AC3 | approved |
| DA-007 | Schema de visionVersions | DA | F-1.3 | AC2-AC4 | approved |
| DA-008 | Schema de apiKeys | DA | F-8.10 | AC1-AC3 | approved |
| BE-001 | CRUD mutations projects | BE | F-1.1 | AC1, AC2, AC5, AC6 | approved |
| BE-002 | Query dashboard metrics | BE | F-1.2 | AC1-AC4 | draft |
| BE-003 | Vision versioning mutations | BE | F-1.3 | AC2-AC6 | draft |
| BE-004 | CRUD mutations capabilities | BE | F-2.1 | AC1-AC7 | approved |
| BE-005 | CRUD mutations features | BE | F-2.2 | AC1-AC7 | approved |
| BE-006 | CRUD mutations userStories | BE | F-2.3 | AC1-AC4 | approved |
| BE-007 | CRUD mutations specs | BE | F-2.4 | AC1-AC3, AC8, AC9 | approved |
| BE-008 | CRUD mutations tests | BE | F-2.5 | AC1-AC6 | approved |
| BE-009 | Gap detection queries | BE | F-3.1 | AC1-AC7 | draft |
| BE-010 | Coverage aggregation query | BE | F-3.2 | AC1-AC5 | draft |
| BE-011 | Readiness computation query | BE | F-3.3 | AC1-AC4 | draft |
| BE-012 | HTTP Actions read endpoints | BE | F-8.1 | AC1-AC5, AC7 | draft |
| BE-013 | API key management | BE | F-8.10 | AC1-AC6 | draft |
| FE-001 | Navigation shell | FE | F-10.3 | AC1-AC6 | approved |
| FE-002 | Layout base + theming | FE | F-10.4 | AC1-AC6 | approved |
| FE-003 | Project creation flow | FE | F-1.1 | AC3-AC6 | draft |
| FE-004 | Dashboard project cards | FE | F-1.2 | AC1-AC5 | draft |
| FE-005 | Vision editor + version timeline | FE | F-1.3 | AC1, AC4-AC6 | draft |
| FE-006 | Capability list + inline edit | FE | F-2.1 | AC4-AC6 | draft |
| FE-007 | Feature detail view | FE | F-2.2 | AC3-AC5 | draft |
| FE-008 | User story form | FE | F-2.3 | AC1-AC4 | draft |
| FE-009 | Spec editor (markdown + preview) | FE | F-2.4 | AC4-AC7 | draft |
| FE-010 | Test form (steps editor) | FE | F-2.5 | AC2, AC3, AC5 | draft |
| FE-011 | Tree view navigation | FE | F-2.6 | AC1-AC7 | draft |
| FE-012 | Drag & drop reorder | FE | F-2.7 | AC1-AC5 | draft |
| FE-013 | Gaps panel | FE | F-3.1 | AC5-AC7 | draft |
| FE-014 | Coverage dashboard bars | FE | F-3.2 | AC1-AC5 | draft |
| FE-015 | Readiness checklist UI | FE | F-3.3 | AC1-AC3 | draft |
| FE-016 | API key management page | FE | F-8.10 | AC3, AC4 | draft |

## Cobertura por Feature (ejemplo F-2.4)

### F-2.4: CRUD de Specs

| AC | Spec(s) | Cubierto |
|---|---|---|
| AC1: Crear con título y contenido markdown | DA-004, BE-007 | ✅ |
| AC2: Notas técnicas, constraints, dependencias | DA-004, BE-007 | ✅ |
| AC3: Status inicial "draft" | DA-004, BE-007 | ✅ |
| AC4: Editor con toggle edit/preview | FE-009 | ✅ |
| AC5: Code blocks con syntax highlighting | FE-009 | ✅ |
| AC6: Tablas markdown renderizadas | FE-009 | ✅ |
| AC7: Badge de color por status | FE-009 | ✅ |
| AC8: Eliminar con cascade + confirmación | BE-007 | ✅ |
| AC9: Un feature puede tener múltiples specs | DA-004, BE-007 | ✅ |

## Gaps

Sin gaps en las capabilities incluidas: 100% de los ACs de C-10, C-1, C-2, C-3 y C-8 tienen al menos un spec asignado. (F-8.2, F-8.4 y F-8.5 comparten specs BE-012/BE-013 con endpoints adicionales; ver notas en cada spec.)

## Orden de creación sugerido

1. NF-001, NF-002 (transversales: todo BE/DA depende de sus reglas)
2. DA-001 → DA-008 (modelo de datos completo)
3. BE-001 → BE-013 (cada BE después de su DA correspondiente)
4. FE-001 → FE-016 (cada FE después de su BE correspondiente)
5. NF-003 (junto con BE-012, que la implementa)

## Resumen

| Tipo | Total | Draft | Reviewed | Approved | Implemented |
|---|---|---|---|---|---|
| Non-functional | 3 | 1 | 0 | 2 | 0 |
| Data | 8 | 0 | 0 | 8 | 0 |
| Backend | 13 | 7 | 0 | 6 | 0 |
| Frontend | 16 | 14 | 0 | 2 | 0 |
| **Total** | **40** | **22** | **0** | **18** | **0** |

## Changelog

- v1 (2026-04-01): inventario inicial de Fase 1 aprobado.
