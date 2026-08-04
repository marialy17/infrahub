# Ejemplo Nivel 06: Test Inventory (proyecto Fractik)

> Documento de ejemplo del framework. Muestra el template `06-test-inventory.md` resuelto para el proyecto Fractik (parcial). En un proyecto real este contenido vive en `docs/project/06-TEST-INVENTORY.md`.

---

# Test Inventory: Fractik

> **ID:** TESTS-fractik
> **Versión:** 1
> **Fecha:** 2026-04-01
> **Autor:** Claude (generado) / Fernando Vázquez (revisión)
> **Status:** approved
> **Padre:** SPECS-fractik

---

## Tipos de Test

| Tipo | Letra | Cuándo usar | Velocidad | Herramienta en este proyecto |
|---|---|---|---|---|
| Unit | U | Lógica aislada, una function, un validator | ms | Vitest + convex-test |
| Integration | I | Flujo que cruza capas (UI → backend → DB) | segundos | Vitest + Testing Library |
| E2E | E | Flujo completo en browser real | seg-min | Playwright |
| Manual | M | Validación visual, UX subjetiva, cross-browser | minutos | humano |

## Matriz de trazabilidad

| Test ID | Título | Tipo | Spec | Categoría | Status |
|---|---|---|---|---|---|
| T-NF001-I01 | Login con Clerk redirect | I | NF-001 | happy | defined |
| T-NF001-I02 | Ruta protegida sin session | I | NF-001 | error | defined |
| T-NF002-U01 | Cross-org query retorna Not found | U | NF-002 | edge | defined |
| T-NF002-U02 | Cross-org mutation bloqueada | U | NF-002 | edge | defined |
| T-DA001-U01 | Schema projects acepta campos válidos | U | DA-001 | happy | defined |
| T-BE001-I01 | Crear proyecto con slug auto-generado | I | BE-001 | happy | defined |
| T-BE004-I01 | Crear capability con defaults | I | BE-004 | happy | defined |
| T-BE005-I01 | Mover feature entre capabilities | I | BE-005 | happy | defined |
| T-DA004-U01 | Schema acepta campos válidos | U | DA-004 | happy | defined |
| T-DA004-U02 | Rechaza title vacío | U | DA-004 | error | defined |
| T-BE007-I01 | Crear spec con campos válidos | I | BE-007 | happy | defined |
| T-BE007-I02 | Cambiar status de spec | I | BE-007 | happy | defined |
| T-BE007-I03 | Crear spec sin título | I | BE-007 | error | defined |
| T-BE007-I04 | Eliminar spec con cascade | I | BE-007 | happy | defined |
| T-BE007-U01 | Cross-org denegado en mutations | U | BE-007 | edge | defined |
| T-FE009-I01 | Toggle edit/preview | I | FE-009 | happy | defined |
| T-FE009-M01 | Syntax highlighting en code blocks | M | FE-009 | happy | defined |
| T-FE009-M02 | Tablas markdown renderizadas | M | FE-009 | happy | defined |
| T-FE011-E01 | Navegación completa del árbol | E | FE-011 | happy | defined |

## Cobertura por Spec (ejemplos)

### BE-007: CRUD mutations specs

| Test | Categoría | Status |
|---|---|---|
| T-BE007-I01 | happy path (crear) | ⬜ defined |
| T-BE007-I02 | happy path (status) | ⬜ defined |
| T-BE007-I03 | error (sin título) | ⬜ defined |
| T-BE007-I04 | happy path (delete cascade) | ⬜ defined |
| T-BE007-U01 | edge (cross-org) | ⬜ defined |

**Cobertura:** ✅ Happy path | ✅ Error cases | ✅ Edge cases

### FE-009: Spec editor

| Test | Categoría | Status |
|---|---|---|
| T-FE009-I01 | happy path (toggle) | ⬜ defined |
| T-FE009-M01 | happy path (highlighting) | ⬜ defined |
| T-FE009-M02 | happy path (tables) | ⬜ defined |

**Cobertura:** ✅ Happy path | ⬜ Error cases | ⬜ Edge cases

## Gaps

- FE-009 sin error cases (aceptado por ahora: los errores de guardado los cubre T-BE007-I03 en la capa BE; agregar error case de UI si aparece un defecto).
- Specs BE-002, BE-003, BE-009 a BE-013 aún en draft: sus tests se definirán al aprobarlos.

## Resumen

| Tipo | Total | Defined | Passing | Failing | Skipped | Blocked |
|---|---|---|---|---|---|---|
| Unit | 6 | 6 | 0 | 0 | 0 | 0 |
| Integration | 10 | 10 | 0 | 0 | 0 | 0 |
| E2E | 1 | 1 | 0 | 0 | 0 | 0 |
| Manual | 2 | 2 | 0 | 0 | 0 | 0 |
| **Total** | **19** | **19** | **0** | **0** | **0** | **0** |

## Changelog

- v1 (2026-04-01): inventario inicial de tests para specs approved.
