# Fractik Template 04: Spec Inventory

> **Nivel:** 04 de 08
> **Responde:** ¿Qué specs existen, de qué tipo, y qué ACs cubren? (trazabilidad requirements → specs)
> **Responsable:** agente de AI genera, humano revisa y aprueba
> **Input requerido:** 03-PRODUCT-REQUIREMENTS y 02-ARCHITECTURE en status `approved`
> **Output:** `docs/project/04-SPEC-INVENTORY.md`
> **Hijos:** los specs individuales (nivel 05) se crean a partir de este inventario
> **Ejemplo completo:** `examples/04-spec-inventory.md`

---

## Template

```markdown
# Spec Inventory: {Nombre del Producto}

> **ID:** SPECS-{slug}
> **Versión:** {n}
> **Fecha:** {YYYY-MM-DD}
> **Autor:** {nombre / agente}
> **Status:** draft | reviewed | approved
> **Padres:** REQ-{slug}, ARCH-{slug}

---

## Tipos de Spec

{Adaptar la descripción de cada tipo al stack del proyecto (ver ejemplos
en CONVENTIONS.md sección 2).}

| Tipo | Prefijo | Qué define en este proyecto |
|---|---|---|
| Non-functional | NF- | {ej. auth patterns, multi-tenancy, rate limiting, a11y} |
| Backend | BE- | {ej. schema functions, queries, mutations, endpoints} |
| Frontend | FE- | {ej. componentes, rutas, layout, responsive} |
| Data | DA- | {ej. tablas, índices, relaciones, integridad} |

## Matriz de trazabilidad

{Tabla maestra: cada spec con su feature, tipo, ACs que cubre y status.
Esta tabla es la fuente de verdad del estado de los specs; se actualiza
cada vez que un spec cambia de status.}

| Spec ID | Título | Tipo | Feature | ACs cubiertos | Status |
|---|---|---|---|---|---|
| {TIPO}-{nnn} | {título} | NF/BE/FE/DA | F-{c}.{n} | AC1, AC3 | draft/reviewed/approved/implemented |

## Cobertura por Feature

{Para cada feature, qué specs cubren cada AC. Un AC sin spec es un gap
que bloquea el gate G3 del workflow.}

### F-{c}.{n}: {nombre}

| AC | Spec(s) | Cubierto |
|---|---|---|
| AC1: {texto} | {spec IDs} | ✅ / ⬜ |
| AC2: {texto} | {spec IDs} | ✅ / ⬜ |

## Gaps

{Lista explícita de ACs sin spec y features sin specs. Si está vacía,
decirlo: "Sin gaps: 100% de ACs cubiertos."}

## Orden de creación sugerido

{Secuencia recomendada para escribir los specs, respetando dependencias:
típicamente DA → BE → FE por feature, con NF transversales primero.}

## Resumen

| Tipo | Total | Draft | Reviewed | Approved | Implemented |
|---|---|---|---|---|---|
| Non-functional | {n} | {n} | {n} | {n} | {n} |
| Backend | {n} | {n} | {n} | {n} | {n} |
| Frontend | {n} | {n} | {n} | {n} | {n} |
| Data | {n} | {n} | {n} | {n} | {n} |
| **Total** | **{n}** | **{n}** | **{n}** | **{n}** | **{n}** |

## Changelog

- v{n} ({YYYY-MM-DD}): {qué cambió y por qué}
```

---

## Guía de llenado

- **Numeración global por tipo:** BE-001, BE-002... a lo largo de todo el proyecto, no por feature. El vínculo al feature vive en la matriz.
- **Un AC puede estar cubierto por varios specs** (el schema DA + la mutation BE + la UI FE), y un spec puede cubrir varios ACs. La matriz captura la relación N:M.
- **Los NFR globales del nivel 03** se materializan aquí como specs NF con su propio ID.
- **Este documento se genera bien con un agente:** recorrer cada feature del 03, proponer specs por tipo, y construir la matriz. El humano valida granularidad y nombres.
- **Regla de granularidad:** un spec debe ser implementable por un agente en una sesión. Si la descripción del spec necesita "y además...", probablemente son dos specs.

## Checklist de completitud

- [ ] Cada feature del Product Requirements tiene al menos 1 spec
- [ ] Cada AC de cada feature está cubierto por al menos 1 spec
- [ ] Sección de gaps explícita (vacía o con pendientes claros)
- [ ] Cada spec tiene tipo, feature, ACs y status
- [ ] NFR globales del nivel 03 materializados como specs NF
- [ ] Orden de creación sugerido con dependencias
- [ ] Matriz de trazabilidad completa
- [ ] Resumen cuantitativo por tipo y status
