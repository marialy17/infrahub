# Fractik Template 08: Implementation Plan-Log

> **Nivel:** 08 de 08
> **Responde:** ¿Cuándo se implementa qué, quién lo hace, y en qué estado está?
> **Responsable:** humano prioriza, agente propone plan y actualiza el log
> **Input requerido:** 04-SPEC-INVENTORY y 06-TEST-INVENTORY en `approved`
> **Output:** `docs/project/08-IMPLEMENTATION-PLAN.md` (documento VIVO: se actualiza cada sesión)
> **Ejemplo completo:** `examples/08-implementation-plan.md`

---

## Template

```markdown
# Implementation Plan-Log: {Nombre del Producto}

> **ID:** IMPL-{slug}
> **Versión:** {n}
> **Fecha inicio:** {YYYY-MM-DD}
> **Padres:** SPECS-{slug}, TESTS-{slug}

---

## Sprints

### Sprint {n}: {Nombre}

> **Objetivo:** {qué se puede demostrar al terminar; una oración}
> **Fechas:** {inicio} → {fin}
> **Status:** planning | active | completed

#### Specs planificados

| Spec | Tipo | Feature | Status | Asignado a | Notas |
|---|---|---|---|---|---|
| {id} | NF/BE/FE/DA | F-{c}.{n} | ⬜ pending / 🔄 in_progress / ✅ done / ⚠️ partial / ❌ blocked | {agente/persona} | {notas} |

#### Tests planificados

| Test | Tipo | Spec | Status | Notas |
|---|---|---|---|---|
| {id} | U/I/E/M | {spec} | ⬜ pending / ✅ passing / ❌ failing / ⏭️ skipped | {notas} |

#### Dependencias

{Qué specs deben completarse antes de otros dentro del sprint.
Diagrama ASCII de orden.}

#### Tracks paralelos

{Specs independientes que pueden despacharse a agentes simultáneos.
Cada track es una secuencia sin dependencias con los otros tracks.}

#### Riesgos del sprint

{Qué puede bloquear el objetivo del sprint y el plan B. 1-3 items.}

---

## Log de implementación

{Registro cronológico, se agrega una entrada por sesión de trabajo.
No es un plan, es un historial: qué pasó realmente.}

### {YYYY-MM-DD} {(sesión de {agente/persona}) si aplica}

- ✅ {spec ID}: {qué se completó}
- 🔄 {spec ID}: {qué está en progreso, % estimado, qué falta}
- ❌ {spec ID}: {qué falló y por qué}
- 🐛 DEF-{nnn}: {defecto descubierto} → {spec afectado}
- 📝 {decisión o aprendizaje que debe fluir a un doc superior}

---

## Defectos

| ID | Título | Spec afectado | Severidad | Status | Sprint |
|---|---|---|---|---|---|
| DEF-{nnn} | {corto} | {spec ID} | critical/high/medium/low | open/in_progress/fixed/verified/wontfix | {n} |

### DEF-{nnn}: {Título}

> **Severidad:** critical | high | medium | low
> **Spec afectado:** {ID}
> **Descubierto en:** Sprint {n}
> **Status:** open | in_progress | fixed | verified | wontfix

**Descripción:** {qué falla}
**Pasos para reproducir:** {cómo reproducir}
**Resultado esperado:** {qué debería pasar}
**Resultado actual:** {qué pasa}
**Fix:** {cómo se resolvió, o por qué wontfix}

---

## Dashboard de progreso

{Computado de las tablas anteriores. Actualizar al cierre de cada sesión.}

### Por Spec (global)

| Status | Count | % |
|---|---|---|
| ⬜ Pending | {n} | {%} |
| 🔄 In progress | {n} | {%} |
| ✅ Done | {n} | {%} |
| ⚠️ Partial | {n} | {%} |
| ❌ Blocked | {n} | {%} |
| **Total** | **{n}** | **100%** |

### Por Test (global)

| Status | Count | % |
|---|---|---|
| ⬜ Pending | {n} | {%} |
| ✅ Passing | {n} | {%} |
| ❌ Failing | {n} | {%} |
| ⏭️ Skipped | {n} | {%} |
| **Total** | **{n}** | **100%** |

### Defectos

| Status | Count |
|---|---|
| 🔴 Open | {n} |
| 🟡 In progress | {n} |
| 🟢 Fixed | {n} |
| ✅ Verified | {n} |
| ⚪ Wontfix | {n} |

## Changelog

- v{n} ({YYYY-MM-DD}): {cambios al PLAN, no al log; ej. re-priorización de sprints}
```

---

## Guía de uso

### Cuándo actualizar

| Qué | Cuándo |
|---|---|
| Status de specs | Cada vez que un spec cambia de estado (y espejo en el nivel 04) |
| Status de tests | Cada vez que un test se ejecuta (y espejo en el nivel 06) |
| Log | Al final de cada sesión de trabajo, humana o de agente |
| Defectos | Inmediatamente al descubrirlos |
| Dashboard | Al cierre de cada sesión (computable de las tablas) |

### Definición de un buen sprint

- Objetivo demostrable: "al terminar se puede {acción concreta en la app}".
- 5-15 specs; si son más, partir el sprint.
- Dependencias dibujadas ANTES de empezar: los bloqueos se descubren en papel, no en ejecución.
- Tracks paralelos identificados: es lo que permite despachar a múltiples agentes.

### Work units

La unidad de despacho a un agente es un spec con sus tests (ver AD del Architecture si se agrupan). El paquete de contexto del work unit se define en la sección "Contexto para el agente" del propio spec. Al despachar, registrar en el log quién lo tomó; al recibir, registrar resultado y actualizar los tres documentos de estado (04, 06, 08).

### Señal 📝 (aprendizajes)

Si durante la implementación se tomó una decisión que no estaba en ningún documento (una convención nueva, un límite descubierto, una respuesta del humano en el chat), se marca con 📝 en el log y se migra al documento correspondiente (spec, Architecture o Requirements) antes de cerrar el sprint. El log es la red de captura; los docs superiores son el destino final.

## Checklist de completitud

- [ ] Sprints con objetivo demostrable en una oración
- [ ] Cada sprint tiene specs y tests asignados
- [ ] Dependencias entre specs del sprint dibujadas
- [ ] Tracks paralelos identificados
- [ ] Riesgos del sprint con plan B
- [ ] Log actualizado por sesión
- [ ] Defectos registrados con severidad y spec afectado
- [ ] Dashboard actualizado
- [ ] Specs parciales tienen nota de qué falta
- [ ] Items 📝 migrados a sus documentos antes de cerrar el sprint
