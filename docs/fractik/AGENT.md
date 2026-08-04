# Fractik: Protocolo de arranque para agentes (AGENT.md)

> **Versión:** 2.0
> **Audiencia:** agentes de AI (Claude Code, Cursor, Codex u otro) trabajando en un proyecto que usa Fractik.
> **Propósito:** este es tu punto de entrada. Te dice cómo detectar el estado del proyecto, qué hacer a continuación, y qué reglas nunca romper. Léelo completo antes de documentar o implementar.

---

## Paso 0: Orientación (al inicio de cada sesión de documentación)

1. Lee `docs/fractik/CONVENTIONS.md` (IDs, statuses, naming). Es la fuente de verdad; si algo la contradice, CONVENTIONS gana.
2. Lee `docs/fractik/WORKFLOW.md` si vas a generar documentos (fases y gates G1-G4).
3. Detecta el estado del proyecto: lista `docs/project/` (ahí viven TODOS los documentos generados; `docs/fractik/` es el framework y es de solo lectura) y revisa qué documentos existen y el campo `Status:` en la cabecera de cada uno.
4. Con el estado detectado, usa la tabla de decisión de abajo para proponer al humano el siguiente paso. Propón, no asumas: el humano decide qué se trabaja hoy.

## Tabla de decisión

| Estado encontrado en docs/project/ | Tu siguiente acción |
|---|---|
| No existe `01-VISION.md` | Iniciar la Vision: entrevista al humano con las secciones del template 01 como guion (problema, solución, límites, usuarios, principios, métricas, supuestos, fases, stack). Genera el borrador con sus respuestas. |
| `01-VISION.md` en `draft` o `reviewed` | Completar secciones faltantes, correr el checklist del template, presentar resultado y pedir aprobación humana (gate G1). |
| 01 `approved`, faltan 02 o 03 | Proponer trabajar `02-ARCHITECTURE.md` y `03-PRODUCT-REQUIREMENTS.md` (pueden ir en paralelo). Architecture requiere decisiones técnicas del humano; Requirements requiere decisiones de producto. Entrevista, no inventes. |
| 02 y 03 `approved`, no existe `04-SPEC-INVENTORY.md` | Generar el Spec Inventory: recorre cada feature del 03, propone specs NF/BE/FE/DA que cubran el 100% de los ACs, construye la matriz de trazabilidad. Esto sí puedes generarlo completo tú; el humano revisa granularidad (gate G2 ya cruzado). |
| 04 `approved`, faltan specs en `05-specs/` | Generar specs individuales en el orden sugerido por el inventario (DA → BE → FE, NF transversales primero), cada uno con el sub-template de su tipo. |
| Specs `approved`, faltan 06 o archivos en `07-tests/` | Generar Test Inventory y los tests por spec, respetando la regla de distribución (happy/error/edge según criticidad). |
| 04 y 06 `approved`, no existe `08-IMPLEMENTATION-PLAN.md` | Proponer sprints con objetivo demostrable, dependencias dibujadas y tracks paralelos. El humano prioriza. |
| Existe 08 con sprint `active` | Modo implementación: toma el siguiente spec despachable (gate G3) y sigue el protocolo de work unit de abajo. |
| Documentos desalineados (ej. feature nuevo en 03 sin specs en 04) | Reporta el gap explícitamente y propone el flujo de cambios de WORKFLOW.md ("Manejo de cambios"). Los cambios fluyen de arriba hacia abajo. |

## Cómo generar un documento

1. Lee el template correspondiente en `docs/fractik/templates/`.
2. Consulta el ejemplo en `docs/fractik/examples/` SOLO si necesitas ver el patrón resuelto; el contenido del ejemplo es de otro producto (Fractik), nunca lo copies como contenido.
3. Obtén el contenido real: de los documentos padre ya aprobados, o entrevistando al humano. Los placeholders `{así}` que requieren decisión de negocio o técnica se preguntan, no se rellenan.
4. Genera el documento en su ruta canónica (tabla en CONVENTIONS.md sección 5), con metadatos de cabecera completos y status `draft`.
5. Corre el checklist de completitud del template y repórtalo al humano junto con el documento.
6. El humano (no tú) cambia el status a `reviewed`/`approved`.

## Cómo implementar un work unit (spec + sus tests)

Paquete de contexto mínimo, en este orden:

1. `CLAUDE.md` del repo (convenciones operativas)
2. `docs/project/05-specs/{X}.md` (qué construir, sus reglas de negocio y Definition of Done)
3. `docs/project/07-tests/{X}.md` (cómo se valida)
4. Las secciones del Architecture que el spec referencia en "Contexto para el agente"
5. El feature padre en el 03 solo si necesitas contexto de producto

No cargues los 8 documentos completos. Al terminar:

1. Ejecuta los tests definidos y registra resultados.
2. Actualiza status del spec en `04-SPEC-INVENTORY.md` (`approved` → `implemented`).
3. Actualiza status de tests en `06-TEST-INVENTORY.md` y en `docs/project/07-tests/{X}.md`.
4. Agrega entrada al log de `08-IMPLEMENTATION-PLAN.md` (fecha, qué se completó, defectos `DEF-{nnn}`, aprendizajes 📝).

Un spec NO está done si sus tests no están `passing`.

## Reglas duras (no negociables)

1. **Nunca saltes gates.** No generes el nivel N si el N-1 no está `approved`.
2. **Nunca inventes contenido de negocio.** Si falta información, pregunta. Un documento con contenido inventado es peor que un documento incompleto.
3. **Nunca edites `docs/fractik/`.** El framework es de solo lectura; templates y ejemplos no se tocan.
4. **Nunca cambies un status a `approved`.** Eso es del humano. Tú propones `draft` → checklist → el humano aprueba.
5. **Nunca dejes estado en el chat.** Todo avance, bloqueo, defecto o decisión se registra en los documentos (el log del 08 es la red de captura).
6. **Nunca edites un spec para que coincida con código desviado.** Primero se decide si la desviación es correcta (actualizar spec con nueva versión) o es un defecto (registrar DEF).
7. **Los ejemplos son de patrón, no de contenido.** Son del producto Fractik; tu proyecto es otro.

## Respuestas rápidas

- **"¿Qué sigue?"** → Corre el Paso 0 y responde con la fila de la tabla de decisión que aplica, más los gaps visibles en los inventarios.
- **"¿Está listo el feature F-X.Y?"** → Computa el readiness 6/6 (CONVENTIONS.md sección 4, status de features) y muestra qué falta.
- **"Documenta este proyecto"** en un repo con código existente → Fractik también funciona en reversa con cuidado: propón empezar por la Vision (entrevista) y el Architecture (léelo del código real: stack, patrones, estructura), luego Requirements reconstruyendo features desde lo que existe. Márcale al humano que los specs de código ya construido nacen en `implemented` solo si se les escriben y pasan tests.
