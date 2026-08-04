# Fractik: Estrategia de modelos (Fable 5 documenta y revisa, Sonnet codea)

> **Versión:** 2.0
> **Fecha:** 2026-07-11
> **Propósito:** Cómo repartir el trabajo entre un modelo documentador/revisor (Fable 5) y un modelo constructor de código (Sonnet), con prompts de ejemplo y una política clara de cuándo hacer `/clear` para avanzar sprint por sprint sin saturar el contexto.

---

## Principio rector: el chat es desechable

Fractik externaliza todo el estado a los documentos (regla dura de `AGENT.md`: "nunca dejes estado en el chat"). La consecuencia práctica es que la ventana de contexto no guarda nada irreemplazable: el spec vive en `05-specs/`, el avance en el log del `08`, el código en git. Por eso puedes limpiar el contexto de forma agresiva sin miedo a perder trabajo.

Cada sesión carga un paquete de contexto pequeño, hace una sola cosa, escribe el resultado a disco, y se descarta. Un contexto limpio es un agente enfocado; un contexto largo es un agente que divaga y confunde specs entre sí.

## Por qué separar constructor y revisor

La verificación gana con ojos distintos. Un revisor que comparte modelo y contexto con quien construyó tiende a validar los mismos supuestos que produjeron el error. Aquí Sonnet escribe el código y Fable lo revisa: como Fable revisa el código de otro modelo, el beneficio de ojos frescos se mantiene aunque Fable haya ayudado a escribir los specs. En la capa de documentación (donde Fable construye), la diversidad la aporta tu revisión humana en cada gate.

---

## Los tres roles

| Fase / Actividad | Quién | Notas |
|---|---|---|
| Construir Fractik (niveles 01-08): visión, arquitectura, reqs, specs, tests, plan | **Fable 5 + tú** | Fable redacta con tu input; tú apruebas cada gate (G1-G4 de `WORKFLOW.md`) |
| Implementar work units (código + tests) | **Sonnet** | Coder de calidad; loop interno rápido de implementar/test/fix |
| Defectos simples durante el sprint | **Sonnet** | Los resuelve en línea sin escalar |
| Revisión de cierre de sprint (código vs spec, DoD, tests) | **Fable 5** | Ojos distintos sobre el código de Sonnet |
| Defectos complejos (rediseño, cruzan varios specs) | **Fable 5** | Escalación; Sonnet escribe la regresión del fix |
| Decisiones de producto y aprobaciones | **Tú** | Ningún modelo cambia un status a `approved` |

Si más adelante sumas un tercer modelo (por ejemplo Opus para los defectos más duros), entra en el tramo de "escalación" sin cambiar el resto del flujo.

---

## Dos loops: interno (Sonnet) y de cierre (Fable)

```
FASE DE DEFINICIÓN                    FASE DE EJECUCIÓN
(Fable 5 + tú)                        (Sonnet codea, Fable revisa)

/clear                                 ┌── por cada spec del sprint ──┐
  ▼                                    │  /clear                       │
[Fable] redacta nivel N                │    ▼                          │
  · lee template + docs padre          │  [Sonnet] implementa spec     │
  · genera doc en draft                │    · lee spec + tests + arch   │
  · corre checklist                    │    · código + tests en verde   │
  ▼                                    │    · auto-check Definition     │
[tú] revisas y apruebas (gate)         │      of Done                    │
  ▼                                    │    · commit (NO toca 04/06/08)  │
siguiente nivel                        │    · defecto duro → marca y para│
                                       │    ▼                          │
                                       │  siguiente spec               │
                                       └───────────────┬───────────────┘
                                                       ▼
                                            /clear + /model fable
                                                       ▼
                                       [Fable] revisión de cierre de sprint
                                         · por cada spec: diff vs spec, DoD, tests
                                         · clasifica hallazgos: simple | complejo
                                                       ▼
                                            ┌──────────┴───────────┐
                                         simple                 complejo
                                            ▼                       ▼
                                       [Sonnet] fija          [Fable] diagnostica
                                                              causa raíz y resuelve;
                                                              [Sonnet] escribe la
                                                              regresión que lo protege
                                            └──────────┬───────────┘
                                                       ▼
                                       actualiza estado (04/06/08) y cierra sprint
```

El estado (04 inventario de specs, 06 inventario de tests, 08 log) se actualiza solo cuando la revisión pasa. Un spec en `implemented` con tests rojos es una mentira en el inventario; el gate G4 de `WORKFLOW.md` existe para impedirlo.

---

## El riesgo de revisar en lote, y cómo blindarlo

Revisar por sprint (no por spec) es más eficiente, pero deja que un patrón malo del primer spec se repita en los siguientes antes de que alguien lo atrape. Tres salvaguardas lo neutralizan:

1. **Gate interno por spec:** Sonnet no cierra un spec sin tests en verde y sin auto-verificar su Definition of Done. Esto atrapa lo obvio antes de que llegue a la revisión.
2. **Spot check temprano:** Fable revisa los primeros 1-2 specs del sprint apenas estén, no espera al cierre. Si hay un problema sistémico (un patrón mal aplicado), se corrige antes de propagarse a los demás.
3. **Specs pequeños:** un spec = una sesión de Sonnet. Cuanto más chico el work unit, menos superficie donde un error se replique en silencio.

---

## Cuándo hacer /clear

Regla corta: **limpia en cada frontera de work unit y en cada frontera de gate.** El contexto debe contener exactamente una unidad de trabajo.

| Momento | ¿Clear? | Por qué |
|---|---|---|
| Fable terminó un nivel de documentación y lo aprobaste | Sí | El siguiente nivel usa otro template y otras fuentes |
| Sonnet terminó un spec (tests verdes + DoD auto-verificado) | Sí | El siguiente spec trae su propio paquete de contexto |
| En medio del loop implementar → test → fix de un spec (Sonnet) | No | Es una sola unidad de trabajo continua |
| Pasas de codear (Sonnet) a la revisión de cierre (Fable) | Sí + `/model fable` | La revisión con ojos frescos pierde valor si arrastra el contexto de Sonnet |
| Escalas un defecto complejo a Fable | Sí + `/model fable` | Carga solo el spec afectado y el diff relevante, no toda la sesión de codeo |
| Fable te da hallazgos y vuelves a Sonnet a corregir | Depende | Si el hallazgo es autocontenido (archivo:línea + qué falla), limpia y pégalo; si necesita el hilo, mantén |
| Cambio de fase (definición → implementación) | Sí | Contexto completamente distinto |
| Arrancas el día / retomas | Sí + "¿qué sigue?" | Que el agente redetecte el estado desde los docs (AGENT.md paso 0) |

Ante la duda, limpia. El costo de un clear de más es recargar el paquete de contexto (segundos); el de no limpiar entre work units es un agente que mezcla el spec BE-007 con el BE-008.

---

## Ejemplos de prompts

### A. Fable documenta un nivel (04-07)

**Construir (Fable), tras `/clear`:**

```
Genera el Spec Inventory (nivel 04) del proyecto.
Lee docs/fractik/templates/04-spec-inventory.md como formato,
docs/project/03-PRODUCT-REQUIREMENTS.md y docs/project/02-ARCHITECTURE.md como fuente.
Recorre cada feature y propón specs NF/BE/FE/DA que cubran el 100% de sus ACs.
Construye la matriz de trazabilidad y la sección de gaps.
Escríbelo en docs/project/04-SPEC-INVENTORY.md con status draft.
Corre el checklist de completitud del template y repórtamelo. No apruebes nada;
la aprobación es mía.
```

Tú revisas, pides ajustes, y cuando queda, tú cambias el status a `approved`.

### B. Sonnet implementa un work unit

```
Eres el coder. Implementa el work unit BE-007 siguiendo docs/fractik/AGENT.md.
Lee en este orden: CLAUDE.md, docs/project/05-specs/BE-007-*.md,
docs/project/07-tests/BE-007.md, y las secciones del Architecture que el spec
cite en "Contexto para el agente".
Sigue los patrones canónicos del Architecture; no los inventes.
Escribe los tests definidos y córrelos hasta que pasen.
Antes de terminar, auto-verifica el Definition of Done del spec y dime qué checks
cumpliste. NO actualices los inventarios (04/06/08); eso se hace tras la revisión.
Si un defecto te toma más de 3 intentos, o el arreglo toca algo fuera de este spec,
detente y márcalo como candidato a escalación en lugar de forzar una solución.
```

La última línea es la que convierte "defecto complejo" en un handoff limpio: Sonnet se detiene y lo marca en vez de dar vueltas.

### C. Fable revisa el cierre de sprint

**Tras `/clear` y `/model fable`:**

```
Eres revisor de cierre de sprint. Todavía no escribas código.
Sprint activo en docs/project/08-IMPLEMENTATION-PLAN.md.
Para CADA spec del sprint, revisa su diff contra su spec y sus tests:
1. Definition of Done: ¿cada checkbox se cumple en el código?
2. Reglas de negocio: ¿validadas server-side, no solo en UI?
3. Cada test definido: ¿existe, prueba algo real, y pasa?
4. Reglas transversales que apliquen (cross-org "Not found", etc.).
Reporta por spec: hallazgos con archivo:línea + severidad, y clasifica cada uno
como "simple" (fix mecánico) o "complejo" (rediseño o cruza varios specs).
No arregles nada aún; primero dame el reporte completo.
```

Revisa spec por spec dentro del sprint, no un diff gigante de una sola vez: mantiene cada revisión enfocada.

### D. Sonnet resuelve los defectos simples

```
La revisión de cierre marcó estos defectos simples:
[pegar los hallazgos "simple" con archivo:línea]
Corrige SOLO lo reportado, sin tocar nada más. Vuelve a correr los tests afectados.
Confírmame qué cambiaste por cada hallazgo.
```

### E. Fable resuelve un defecto complejo

**Tras `/clear` y `/model fable`:**

```
Resuelve el defecto complejo DEF-00X (ver docs/project/08-IMPLEMENTATION-PLAN.md).
Contexto: el spec afectado, los specs relacionados si el defecto cruza varios, y el
diff relevante.
Diagnostica la causa raíz ANTES de tocar código.
Si el arreglo cambia el contrato de un spec, NO edites el spec tú: propón el cambio
y detente para mi aprobación (regla dura de AGENT.md).
Si es solo código, corrígelo. Registra en el log del 08: causa raíz, fix aplicado,
y qué test de regresión debe protegerlo.
```

Después, que la regresión la escriba y corra **Sonnet**, no Fable: así quien arregló el defecto no es el único que valida su propio arreglo.

```
Fable resolvió DEF-00X. Escribe y corre el test de regresión que lo protege,
según la nota que Fable dejó en el log del 08. Confírmame que pasa.
```

### F. Actualizar estado y cerrar sprint

```
El sprint pasó revisión: defectos resueltos y tests en verde. Actualiza según AGENT.md:
- docs/project/04-SPEC-INVENTORY.md: specs del sprint → implemented
- docs/project/06-TEST-INVENTORY.md: sus tests → passing
- docs/project/08-IMPLEMENTATION-PLAN.md: cierra el sprint, log con fecha,
  dashboard recomputado, y marca 📝 los aprendizajes que deben migrar al spec
  o al Architecture.
```

---

## Handoff entre modelos

Cambias de modelo con `/model` y limpias con `/clear`. El patrón robusto es un solo hilo: Sonnet codea el sprint, `/clear`, `/model fable`, Fable revisa; para cada defecto complejo, `/clear`, `/model fable`, resuelve, y de vuelta a Sonnet para la regresión.

Si tu setup soporta subagentes con modelo propio, puedes dejar a Fable como subagente de revisión que Sonnet despacha sin que limpies a mano; cuesta más tokens (dos contextos vivos) pero fluye mejor dentro de un mismo spec. Regla mixta: subagente dentro de un spec, `/clear` duro entre specs y en el cierre de sprint.

## Tracks paralelos

El nivel 08 marca tracks independientes. Como cada work unit es autocontenido, puedes correr dos sesiones de Sonnet en paralelo (dos terminales), una por track, siempre que no compartan archivos (el diagrama de dependencias del sprint te dice cuáles son seguros). Fable entra al cierre, cuando ambos tracks ya cayeron. Empieza secuencial y agrega paralelismo cuando el diagrama sea claro.

## Escalación para lo crítico

Para specs de auth, integridad de datos, multi-tenancy o pagos, sube el rigor: pide a Fable dos pasadas con enfoques distintos (una de correctitud, otra de seguridad), y considera una revisión temprana de Sonnet sobre "¿este spec es implementable sin ambigüedad?" antes de codear. El costo extra se justifica donde un bug es caro. Para lo cosmético o de bajo riesgo, una sola pasada basta.

## Anti-patrones

1. **Que Fable revise con el contexto de Sonnet vivo.** Anula los ojos frescos. Limpia o usa subagente antes de revisar.
2. **No limpiar entre specs.** Sonnet mezcla work units y produce código que referencia el spec equivocado.
3. **Actualizar el inventario antes de la revisión.** Marca `implemented` algo que quizá no pasa. El estado se toca solo después del gate.
4. **Limpiar en medio de un fix.** Pierdes el hilo del problema y recargas todo. El loop implementar/test/fix de un spec es una sola sesión.
5. **Que Fable valide su propio fix de defecto complejo.** Que Sonnet escriba la regresión; así el que arregla no es el único que verifica.
6. **Dejar que Sonnet fuerce un defecto complejo.** Si le toma más de unos intentos o toca fuera del spec, que se detenga y escale, no que dé vueltas.
7. **Hallazgos vagos.** "Revisa que esté bien" no es verificable. Van con archivo:línea, qué falla y severidad, para que el fix sea quirúrgico.
