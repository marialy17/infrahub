# Fractik: Convenciones de IDs, Status y Naming

> **Versión:** 2.0
> **Fecha:** 2026-07-11
> **Propósito:** Fuente única de verdad para identificadores, ciclos de status y nombres de archivo en todos los documentos Fractik. Si un template o ejemplo contradice este documento, este documento gana.

---

## 1. Esquema de IDs

| Entidad | Formato | Ejemplo | Vive en |
|---|---|---|---|
| Vision | `V-{slug}` | `V-fractik` | 01 |
| Architecture | `ARCH-{slug}` | `ARCH-fractik` | 02 |
| Architecture Decision | `AD-{n}` | `AD-3` | 02 |
| Product Requirements | `REQ-{slug}` | `REQ-fractik` | 03 |
| Capability | `C-{n}` | `C-2` | 03 |
| Feature | `F-{c}.{n}` | `F-2.4` | 03 |
| User Story | `US-{c}.{n}.{k}` | `US-2.4.1` | 03 |
| Acceptance Criterion | `AC{n}` (local a su feature o story) | `F-2.4 AC3` | 03 |
| Spec Inventory | `SPECS-{slug}` | `SPECS-fractik` | 04 |
| Spec | `{TIPO}-{nnn}` con tipo NF, BE, FE o DA | `BE-007` | 05 |
| Test Inventory | `TESTS-{slug}` | `TESTS-fractik` | 06 |
| Test | `T-{SPECID}-{TIPO}{nn}` con tipo U, I, E o M | `T-BE007-U01` | 07 |
| Implementation Plan | `IMPL-{slug}` | `IMPL-fractik` | 08 |
| Defecto | `DEF-{nnn}` | `DEF-001` | 08 |

Notas:

- El `{slug}` es el del proyecto, en kebab-case (`fractik`, `mi-producto`).
- En IDs de test, el spec ID se escribe sin guion interno: `T-BE007-U01`, no `T-BE-007-U01`.
- La numeración `{nnn}` de specs es global por tipo dentro del proyecto (BE-001, BE-002...), no por feature.
- Los ACs se referencian siempre con su contexto: "F-2.4 AC3" o "US-2.4.1 AC1", nunca "AC3" a secas fuera de su sección.

## 2. Tipos de Spec

| Tipo | Prefijo | Qué define |
|---|---|---|
| Non-functional | `NF-` | Performance, seguridad, accesibilidad, multi-tenancy, rate limiting, infraestructura. Alineado al Architecture. |
| Backend | `BE-` | Lógica de negocio, queries, mutations, endpoints, validaciones server-side. |
| Frontend | `FE-` | Componentes UI, rutas, interacciones, layout, responsive, estados. |
| Data | `DA-` | Tablas, schemas, índices, relaciones, migraciones, reglas de integridad. |

## 3. Tipos de Test

| Tipo | Letra | Cuándo usar | Velocidad |
|---|---|---|---|
| Unit | `U` | Lógica aislada: una function, un validator | ms |
| Integration | `I` | Flujo que cruza capas (UI → backend → DB) | segundos |
| E2E | `E` | Flujo completo de usuario en browser real | segundos-minutos |
| Manual | `M` | Validación visual, UX subjetiva, cross-browser | minutos |

Categorías de test (ortogonales al tipo): `happy` | `error` | `edge`.

## 4. Ciclos de status

### Documentos (niveles 01, 02, 03, 04, 06, 08)

```
draft → reviewed → approved → (deprecated)
```

| Status | Significado |
|---|---|
| `draft` | En definición. Puede tener secciones incompletas. |
| `reviewed` | Revisado por stakeholders, feedback incorporado, pendiente de aprobación final. |
| `approved` | Contrato vigente. Los niveles hijos pueden generarse a partir de él. |
| `deprecated` | Sustituido por una versión nueva. Se conserva por historial. |

### Specs (nivel 05)

```
draft → reviewed → approved → implemented    (+ deprecated en cualquier punto)
```

`implemented` requiere tests `passing`. Si un spec `implemented` cambia, regresa a `reviewed`.

### Tests (nivel 07)

```
defined → passing | failing | skipped | blocked
```

| Status | Significado |
|---|---|
| `defined` | Escrito, no ejecutado (o no ejecutado desde el último cambio). |
| `passing` | Ejecutado y cumple el resultado esperado. |
| `failing` | Ejecutado y NO cumple. Debe existir un DEF o una corrección en curso. |
| `skipped` | Deliberadamente omitido. Requiere justificación escrita. |
| `blocked` | No puede ejecutarse (dependencia externa, ambiente). Documentar causa. |

### Features (nivel 03, computado)

```
draft → defined → spec_ready → in_progress → done
```

| Status | Criterio |
|---|---|
| `draft` | Existe con nombre, definición incompleta. |
| `defined` | Descripción + ACs + al menos 1 user story. |
| `spec_ready` | Readiness 6/6: descripción, ≥1 AC, ≥1 story, ≥1 spec, todos sus specs con ≥1 test, todos sus specs `approved` o superior. |
| `in_progress` | Al menos un spec del feature en implementación. |
| `done` | Todos sus specs `implemented`, todos sus tests `passing`. |

### Items del plan (nivel 08)

Specs en sprint: `⬜ pending` | `🔄 in_progress` | `✅ done` | `⚠️ partial` | `❌ blocked`
Tests en sprint: `⬜ pending` | `✅ passing` | `❌ failing` | `⏭️ skipped`
Defectos: `open` | `in_progress` | `fixed` | `verified` | `wontfix`

### Severidad de defectos

| Severidad | Criterio |
|---|---|
| `critical` | Bloquea funcionalidad core, sin workaround. |
| `high` | Funcionalidad importante afectada, workaround posible. |
| `medium` | Funcionalidad menor afectada, no bloquea el uso. |
| `low` | Cosmético o mejora de UX. |

## 5. Naming de archivos

### Documentos generados del proyecto

| Documento | Ruta |
|---|---|
| Vision | `docs/project/01-VISION.md` |
| Architecture | `docs/project/02-ARCHITECTURE.md` |
| Requirements | `docs/project/03-PRODUCT-REQUIREMENTS.md` |
| Spec Inventory | `docs/project/04-SPEC-INVENTORY.md` |
| Spec individual | `docs/project/05-specs/{ID}-{slug}.md` → `docs/project/05-specs/BE-007-crud-mutations-specs.md` |
| Test Inventory | `docs/project/06-TEST-INVENTORY.md` |
| Tests de un spec | `docs/project/07-tests/{SPECID}.md` → `docs/project/07-tests/BE-007.md` |
| Implementation Plan | `docs/project/08-IMPLEMENTATION-PLAN.md` |

### Framework

La carpeta `docs/fractik/` contiene `README.md`, `AGENT.md`, `WORKFLOW.md`, `CONVENTIONS.md`, `claude-md-snippet.md`, `templates/` y `examples/`, todos de solo lectura para el proyecto.

## 6. Metadatos de cabecera

Todo documento generado inicia con este bloque (los campos aplicables a su nivel):

```markdown
> **ID:** {según tabla de IDs}
> **Versión:** {n}
> **Fecha:** {YYYY-MM-DD}
> **Autor:** {nombre / agente}
> **Status:** {según ciclo de su nivel}
> **Padre:** {ID del documento padre}
```

Relaciones padre-hijo: `V` ← `ARCH`, `REQ` · `REQ`+`ARCH` ← `SPECS` · `SPECS` ← specs individuales · `SPECS` ← `TESTS` · specs ← tests individuales · `SPECS`+`TESTS` ← `IMPL`.

## 7. Versionado de documentos

- La versión es un entero que incrementa con cada cambio sustantivo posterior a `approved` (no por typos).
- Cada nueva versión registra en el propio documento una línea de changelog: `v{n} ({fecha}): {qué cambió y por qué}`.
- Los documentos nunca se borran: se marcan `deprecated` y se referencia la versión que los sustituye.

## 8. Estilo de redacción

- Español claro y directo; términos técnicos en inglés cuando son estándar (spec, feature, backend).
- ACs verificables: si no puedes escribir un test para validarlo, no es un AC ("funciona correctamente" no es un AC).
- Personas concretas, no "el usuario". Acciones específicas, no "gestionar".
- Sin contenido especulativo: lo que no está decidido se marca como pregunta abierta, no se rellena.
