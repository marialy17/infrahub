# Fractik Template 06: Test Inventory

> **Nivel:** 06 de 08
> **Responde:** ¿Qué tests existen, de qué tipo, y qué specs cubren? (trazabilidad specs → tests)
> **Responsable:** agente de AI genera, humano revisa y aprueba
> **Input requerido:** 04-SPEC-INVENTORY en `approved` y specs individuales en `approved`
> **Output:** `docs/project/06-TEST-INVENTORY.md`
> **Hijos:** los tests individuales (nivel 07) se crean a partir de este inventario
> **Ejemplo completo:** `examples/06-test-inventory.md`

---

## Template

```markdown
# Test Inventory: {Nombre del Producto}

> **ID:** TESTS-{slug}
> **Versión:** {n}
> **Fecha:** {YYYY-MM-DD}
> **Autor:** {nombre / agente}
> **Status:** draft | reviewed | approved
> **Padre:** SPECS-{slug}

---

## Tipos de Test

| Tipo | Letra | Cuándo usar | Velocidad | Herramienta en este proyecto |
|---|---|---|---|---|
| Unit | U | Lógica aislada, una function, un validator | ms | {ej. Vitest} |
| Integration | I | Flujo que cruza capas (UI → backend → DB) | segundos | {ej. Vitest + convex-test} |
| E2E | E | Flujo completo en browser real | seg-min | {ej. Playwright} |
| Manual | M | Validación visual, UX subjetiva, cross-browser | minutos | humano |

## Convención de IDs

```
T-{SPECID}-{TIPO}{nn}

  SPECID = ID del spec padre sin guion interno (BE007, FE009, DA004)
  TIPO   = U | I | E | M
  nn     = secuencia dentro del tipo (01, 02...)

Ejemplos: T-BE007-U01, T-FE009-I01, T-NF002-M01
```

## Matriz de trazabilidad

| Test ID | Título | Tipo | Spec | Categoría | Status |
|---|---|---|---|---|---|
| {id} | {título} | U/I/E/M | {spec ID} | happy/error/edge | defined/passing/failing/skipped/blocked |

## Cobertura por Spec

{Para cada spec: qué tests lo cubren y qué categorías están cubiertas.
Un spec sin tests es un gap que bloquea su despacho (gate G3).}

### {Spec ID}: {título}

| Test | Categoría | Status |
|---|---|---|
| {test ID} | happy path | ✅ passing / ⬜ defined |

**Cobertura:** ✅/⬜ Happy path | ✅/⬜ Error cases | ✅/⬜ Edge cases

## Gaps

{Specs sin tests, o specs críticos sin error/edge cases. Si no hay,
decirlo explícitamente.}

## Resumen

| Tipo | Total | Defined | Passing | Failing | Skipped | Blocked |
|---|---|---|---|---|---|---|
| Unit | {n} | {n} | {n} | {n} | {n} | {n} |
| Integration | {n} | {n} | {n} | {n} | {n} | {n} |
| E2E | {n} | {n} | {n} | {n} | {n} | {n} |
| Manual | {n} | {n} | {n} | {n} | {n} | {n} |
| **Total** | **{n}** | **{n}** | **{n}** | **{n}** | **{n}** | **{n}** |

## Changelog

- v{n} ({YYYY-MM-DD}): {qué cambió y por qué}
```

---

## Regla de distribución por spec

Cobertura mínima para un spec típico:

- 1-2 happy path (integration de preferencia)
- 1 error case (integration o unit)
- 0-1 edge case (unit)
- 0-1 manual (solo si hay validación visual)

Specs críticos (auth, integridad de datos, multi-tenancy, pagos) requieren error Y edge cases obligatorios. No sobre-testear: un test que no protege contra un bug real no vale el costo de mantenerlo.

## Guía de llenado

- Este inventario se actualiza en dos momentos: al definir los tests (Fase B) y cada vez que un agente ejecuta tests durante la implementación (Fase C). La matriz es la fuente de verdad del estado de los tests.
- La herramienta por tipo se decide una vez aquí (alineada al Architecture) y aplica a todos los tests de ese tipo.
- Preferir integration sobre unit cuando el costo es similar: valida más superficie por test.

## Checklist de completitud

- [ ] Cada spec del Spec Inventory tiene al menos 1 test
- [ ] Cada spec tiene al menos 1 happy path
- [ ] Specs críticos tienen error y edge cases
- [ ] Cada test tiene tipo, categoría y status
- [ ] Herramienta definida por tipo de test
- [ ] Cobertura por spec documentada
- [ ] Sección de gaps explícita
- [ ] Resumen cuantitativo actualizado
