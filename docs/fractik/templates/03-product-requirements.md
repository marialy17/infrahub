# Fractik Template 03: Product Requirements

> **Nivel:** 03 de 08
> **Responde:** ¿Qué se construye? (capabilities, features, user stories, ACs)
> **Responsable:** humano (líder de producto), con AI como asistente
> **Input requerido:** 01-VISION en status `approved`
> **Output:** `docs/project/03-PRODUCT-REQUIREMENTS.md`
> **Hijos:** 04-SPEC-INVENTORY se deriva de este documento
> **Ejemplo completo:** `examples/03-product-requirements.md`

---

## Template

```markdown
# Product Requirements: {Nombre del Producto}

> **ID:** REQ-{slug}
> **Versión:** {n}
> **Fecha:** {YYYY-MM-DD}
> **Autor:** {nombre}
> **Status:** draft | reviewed | approved
> **Padre:** V-{slug}

---

## Resumen del producto

{2-3 oraciones. Qué es, para quién, qué problema resuelve.
Referencia a la Vision para contexto completo.}

## Alcance de esta versión

{Qué fase(s) de la Vision cubre este documento y qué queda explícitamente
fuera. Un agente no debe encontrar aquí features de fases futuras sin
marcar.}

## Mapa de capabilities

{Vista de alto nivel antes de entrar en detalle.}

| ID | Capability | Features | Prioridad | Fase |
|---|---|---|---|---|
| C-{n} | {nombre} | {count} | critical/high/medium/low | {fase} |

---

## C-{n}: {Nombre de la Capability}

> **Prioridad:** critical | high | medium | low
> **Dependencias:** {otras capabilities requeridas, o "Ninguna"}

### Propósito

{Una oración: qué área funcional cubre.}

### Alcance

**Incluye:** {qué}
**No incluye:** {qué, y dónde vive lo excluido}

### F-{c}.{n}: {Nombre del Feature}

> **Prioridad:** {prioridad}
> **Dependencias:** {features requeridos, o "Ninguna"}
> **Status:** draft | defined | spec_ready | in_progress | done

{Descripción en 2-3 oraciones.}

**Acceptance Criteria:**
- [ ] AC1: {criterio verificable}
- [ ] AC2: {criterio verificable}
- [ ] AC3: {criterio verificable}

**User Stories:**

**US-{c}.{n}.{k}:** Como {persona}, quiero {acción} para {beneficio}.
- AC1: {criterio}
- AC2: {criterio}

### F-{c}.{n+1}: {Siguiente Feature}
{...repetir estructura...}

---

## C-{n+1}: {Siguiente Capability}
{...repetir estructura...}

---

## Requisitos no funcionales globales

{Requisitos transversales que no pertenecen a un feature: performance,
seguridad, accesibilidad, compliance. Aquí se enuncian como requisito
verificable; su implementación se detalla en specs NF-* (nivel 05).}

| ID ref | Requisito | Criterio medible |
|---|---|---|
| NFR-{n} | {qué debe cumplir el sistema} | {métrica y threshold} |

## Resumen cuantitativo

| Capability | Features | User Stories | ACs |
|---|---|---|---|
| C-{n}: {nombre} | {count} | {count} | {count} |
| **Total** | **{total}** | **{total}** | **{total}** |

## Changelog

- v{n} ({YYYY-MM-DD}): {qué cambió y por qué}
```

---

## Guía de granularidad

### Capability
- Explicable en una oración sin "y" ni "también"
- 3-15 features por capability
- No se traslapa con otras capabilities

### Feature
- Demostrable en 2 minutos
- 3-10 acceptance criteria
- Al menos 1 user story
- Si requiere 5+ specs, probablemente hay que partirlo

### User Story
- Persona concreta (no "el usuario")
- Acción específica (no "gestionar")
- Beneficio real (no la acción repetida con otras palabras)
- 2-5 ACs propios

### Acceptance Criteria
- Verificable: puedes escribir un test para validarlo
- No subjetivo: "funciona correctamente" no es un AC
- Independiente: no depende de la interpretación de quien lo lee
- Los ACs del feature describen el sistema; los ACs de la story describen la experiencia de la persona

## Guía de llenado

- La numeración de features es `F-{capability}.{secuencia}` (F-2.4 es el cuarto feature de C-2). Los IDs no se reciclan: si un feature se elimina, su número no se reutiliza.
- Las dependencias declaradas aquí alimentan el orden de sprints en el nivel 08; ser honesto con ellas evita bloqueos en la ejecución.
- Los NFR globales evitan repetir "debe ser rápido y seguro" en cada feature; los specs NF los materializan una sola vez.

## Checklist de completitud

- [ ] Resumen del producto en 2-3 oraciones
- [ ] Alcance de la versión explícito (qué fases cubre)
- [ ] Mapa de capabilities con conteos y prioridades
- [ ] Cada capability tiene propósito en una oración y alcance (incluye / no incluye)
- [ ] Cada feature tiene descripción de 2-3 oraciones
- [ ] Cada feature tiene al menos 3 ACs verificables
- [ ] Cada feature tiene al menos 1 user story en formato persona/acción/beneficio con sus propios ACs
- [ ] Dependencias entre capabilities y entre features identificadas
- [ ] Requisitos no funcionales globales con criterio medible
- [ ] Resumen cuantitativo al final
- [ ] Un agente puede entender el sistema completo leyendo solo este documento
