# Snippet para el CLAUDE.md del proyecto

> Copia el bloque de abajo al `CLAUDE.md` del root del proyecto (créalo si no existe). Es lo que hace que Claude Code descubra Fractik automáticamente en cada sesión: sin este bloque, el agente no sabe que `docs/fractik/` existe.

---

```markdown
## Documentación del proyecto (Fractik)

Este proyecto se documenta con el framework Fractik, ubicado en `docs/fractik/`.

- ANTES de crear o editar documentación de producto, o de implementar un
  feature/spec: lee `docs/fractik/AGENT.md` y sigue su protocolo.
- Los documentos del proyecto viven ÚNICAMENTE en `docs/project/`:
  `01-VISION.md`, `02-ARCHITECTURE.md`, `03-PRODUCT-REQUIREMENTS.md`,
  `04-SPEC-INVENTORY.md`, `05-specs/`, `06-TEST-INVENTORY.md`, `07-tests/`,
  `08-IMPLEMENTATION-PLAN.md`. Nunca generes documentos fuera de esa carpeta.
- `docs/fractik/` es el framework (templates, ejemplos, convenciones):
  es de SOLO LECTURA, nunca lo edites ni llenes templates in-place.
  Los ejemplos son de OTRO producto; úsalos como referencia de formato,
  nunca copies su contenido.
- Al terminar de implementar cualquier spec, actualiza los documentos de
  estado (04, 06 y el log del 08) como indica AGENT.md.
```
