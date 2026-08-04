# Fractik: Workflow de Documentación e Implementación

> **Versión:** 2.0
> **Fecha:** 2026-07-11
> **Propósito:** Procedimiento paso a paso para llevar un proyecto desde la idea hasta la implementación usando los 8 niveles de Fractik. Define fases, gates de aprobación, responsables y criterios de salida.

---

## Vista general del flujo

```
FASE A: Definición          FASE B: Especificación         FASE C: Ejecución
(humano + AI)               (AI genera, humano revisa)     (agentes + humano supervisa)

01 Vision ──approved──┐
                      ├──→ 04 Spec Inventory ──→ 05 Specs ──approved──┐
02 Architecture ──────┤                                               ├──→ 08 Plan ──→ despacho
   approved           ├──→ 06 Test Inventory ──→ 07 Tests ──defined──┘      a agentes
03 Requirements ──────┘
   approved
```

Cada flecha `approved` es un gate: el nivel siguiente no inicia hasta que el anterior lo cruza.

---

## FASE A: Definición (niveles 01 a 03)

### Paso 1: Vision (nivel 01)

- **Responsable:** humano (líder de producto), con AI como asistente de redacción.
- **Template:** `templates/01-vision.md`
- **Output:** `docs/project/01-VISION.md`
- **Duración típica:** 1-3 sesiones de trabajo.

Actividades: describir el problema con datos, la solución en una oración expandida, los límites explícitos ("Qué NO es"), usuarios como personas concretas, 3-6 principios de diseño opinionados, métricas de éxito y constraints técnicos.

**Gate G1 (Vision approved):**
- [ ] Checklist de completitud del template en verde
- [ ] Revisada por los stakeholders relevantes
- [ ] Status cambiado a `approved` con versión y fecha

### Paso 2: Architecture (nivel 02) y Requirements (nivel 03), en paralelo

Ambos dependen solo de la Vision y pueden trabajarse simultáneamente, con sincronización: si un requirement exige una decisión técnica nueva, se documenta como ADR en el Architecture; si una decisión de arquitectura limita un requirement, se ajusta el requirement.

**Architecture:**
- **Responsable:** humano (líder técnico) + AI.
- **Template:** `templates/02-architecture.md`
- **Output:** `docs/project/02-ARCHITECTURE.md` + `CLAUDE.md` derivado en el root del repo.

**Requirements:**
- **Responsable:** humano (líder de producto) + AI.
- **Template:** `templates/03-product-requirements.md`
- **Output:** `docs/project/03-PRODUCT-REQUIREMENTS.md`

**Gate G2 (Architecture + Requirements approved):**
- [ ] Checklists de ambos templates en verde
- [ ] Cada feature tiene al menos 3 ACs verificables y 1 user story
- [ ] `CLAUDE.md` generado y colocado en el repo
- [ ] Ambos documentos en `approved`

---

## FASE B: Especificación (niveles 04 a 07)

Esta fase la ejecuta típicamente un agente a partir de los documentos aprobados en Fase A. El humano revisa y aprueba.

### Paso 3: Spec Inventory (nivel 04)

- **Input:** 03-PRODUCT-REQUIREMENTS (features y ACs) + 02-ARCHITECTURE (tipos de spec relevantes al stack).
- **Template:** `templates/04-spec-inventory.md`
- **Output:** `docs/project/04-SPEC-INVENTORY.md`

El agente recorre cada feature y propone la lista de specs (NF/BE/FE/DA) necesarios para cubrir el 100% de los ACs. La matriz de trazabilidad es el entregable central: cada AC debe aparecer cubierto por al menos un spec. Un AC sin spec es un gap que bloquea el gate.

### Paso 4: Specs individuales (nivel 05)

- **Input:** 04-SPEC-INVENTORY + secciones de patrones del Architecture.
- **Template:** `templates/05-spec.md` (elegir sub-template por tipo: NF, BE, FE o DA)
- **Output:** un archivo por spec en `docs/project/05-specs/{ID}-{slug}.md`

Orden de creación recomendado por feature: primero DA (modelo de datos), luego BE (lógica que usa ese modelo), luego FE (UI que consume ese backend), y NF donde aplique transversalmente. Los specs se escriben en `draft`, se revisan y se aprueban individualmente.

### Paso 5: Test Inventory (nivel 06) y Tests (nivel 07)

- **Input:** 04-SPEC-INVENTORY y los specs approved.
- **Templates:** `templates/06-test-inventory.md` y `templates/07-test.md`
- **Output:** `docs/project/06-TEST-INVENTORY.md` + un archivo por spec en `docs/project/07-tests/{SPECID}.md`

Cobertura mínima por spec: 1-2 happy path, 1 error case, y edge cases en specs críticos (auth, integridad de datos, multi-tenancy). No sobre-testear: un test que no protege contra un bug real no vale su costo de mantenimiento.

**Gate G3 (spec despachable):** un spec puede convertirse en work unit cuando:
- [ ] Spec en status `approved`
- [ ] Sus specs de dependencia (ej. el DA del que depende un BE) están `approved` o `implemented`
- [ ] Tiene al menos 1 test `defined` de happy path
- [ ] Su feature padre alcanza readiness suficiente (descripción, ACs, story)

---

## FASE C: Ejecución (nivel 08)

### Paso 6: Implementation Plan

- **Responsable:** humano decide prioridades; el agente propone sprints, dependencias y tracks paralelos.
- **Template:** `templates/08-implementation-plan.md`
- **Output:** `docs/project/08-IMPLEMENTATION-PLAN.md` (documento vivo)

Cada sprint tiene un objetivo demostrable ("al terminar se puede X"), specs y tests asignados, y un diagrama de dependencias que identifica qué puede ejecutarse en paralelo.

### Paso 7: Despacho e implementación

Por cada work unit (spec + sus tests):

1. El agente recibe el paquete de contexto (ver "Instrucciones para AI coders" en README.md).
2. Implementa siguiendo los patrones del Architecture / CLAUDE.md.
3. Ejecuta los tests definidos y registra resultados.
4. Actualiza los tres documentos de estado: 04 (status del spec), 06 (status de tests), 08 (log + dashboard + defectos).

**Gate G4 (spec done):**
- [ ] Código implementado según el spec
- [ ] Tests del spec en `passing` (o `skipped` con justificación documentada)
- [ ] Spec en `implemented` en el inventario
- [ ] Entrada en el log del nivel 08 con fecha

Un feature está `done` cuando todos sus specs están `implemented` y sus tests `passing`.

### Paso 8: Retroalimentación al framework

Al cerrar cada sprint, revisar: qué preguntas hizo el agente durante la implementación (respuestas van al spec o al Architecture), qué defectos se repitieron (¿falta un patrón o un NF spec?), y si los tamaños de work unit fueron correctos (¿specs muy grandes o muy chicos?).

---

## Manejo de cambios

| Cambio | Qué se actualiza |
|---|---|
| Cambia la visión del producto | Nueva versión de 01-VISION. Revisar si invalida capabilities del 03. |
| Nueva decisión técnica | Nuevo ADR en 02-ARCHITECTURE + regenerar CLAUDE.md si afecta convenciones. |
| Nuevo feature o cambio de alcance | Actualizar 03, luego 04 (nuevos specs), luego 06 (nuevos tests). Los inventarios hacen visible el gap automáticamente. |
| Spec cambia después de `implemented` | El spec regresa a `reviewed`, sus tests a `defined`, y se agenda re-implementación en el 08. |
| Defecto encontrado en producción | `DEF-{nnn}` en el 08, vinculado al spec afectado. Si el defecto revela un AC faltante, actualizar 03 y 04. |

Regla general: los cambios fluyen de arriba hacia abajo (01 → 08). Nunca editar un spec para que coincida con código que se desvió; primero decidir si la desviación es correcta (actualizar spec) o es un defecto (registrar DEF).

## Anti-patrones a evitar

1. **Documentar después de implementar.** El framework pierde su valor si los specs se escriben para justificar código existente.
2. **Saltarse los inventarios.** Sin el 04 y el 06 no hay trazabilidad ni detección de gaps; son el corazón del framework.
3. **Specs novela.** Un spec debe ser implementable en una sesión de agente. Si no cabe, se parte.
4. **Aprobar por fatiga.** El status `approved` es un contrato con el agente: lo que está aprobado se implementa tal cual.
5. **Estado en el chat.** Todo avance, bloqueo o defecto se registra en el nivel 08, no en la conversación.
