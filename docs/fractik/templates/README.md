# Qué es este folder: /templates

Formatos vacíos de los 8 niveles Fractik, con placeholders `{así}`.

**Cómo se usan:** se LEEN como formato de referencia y el documento resultante se genera en `docs/project/` con el contenido real del proyecto (rutas canónicas en `CONVENTIONS.md` sección 5).

**Lo que NUNCA se hace aquí:**

- No se llenan los placeholders in-place: estos archivos permanecen intactos.
- No se copian a `docs/project/` para llenarlos después: los documentos generados nacen ya con contenido y metadatos reales.
- No se editan ni se agregan templates dentro de un proyecto: si el framework necesita mejorar, se mejora en el repositorio maestro de Fractik y se reemplaza la carpeta `docs/fractik/` completa.

**Diferencia con `/examples`:** un template es el formato vacío (qué secciones van y cómo se llenan); un example es ese formato resuelto para el producto Fractik (cómo se ve terminado). Para generar un documento: template = estructura obligatoria, example = referencia visual opcional.
