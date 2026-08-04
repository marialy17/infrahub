# Qué es este folder: /examples

Los 8 templates de Fractik resueltos para un producto real (Fractik mismo, la plataforma de meta-desarrollo). Sirven para ver cómo se ve cada nivel terminado: la granularidad correcta, el tono, el nivel de detalle.

**Cómo se usan:** como referencia de PATRÓN cuando el template solo no basta. "¿Qué tan detallado debe ser un ADR?" → ver `02-architecture.md`. "¿Cómo se ve una matriz de trazabilidad llena?" → ver `04-spec-inventory.md`.

**Lo que NUNCA se hace aquí:**

- No se copia su contenido a los documentos del proyecto: el stack, las decisiones, los features y los IDs de estos ejemplos pertenecen a OTRO producto. Tu proyecto tiene los suyos.
- No se editan: son parte del framework de solo lectura.
- No se confunden con los documentos del proyecto: los documentos reales viven en `docs/project/` con nombres en MAYÚSCULAS (`01-VISION.md`); estos ejemplos usan kebab-case (`01-vision.md`) precisamente para distinguirse.

**Advertencia para agentes:** si al generar un documento te descubres escribiendo "Convex", "Clerk", "specs.create" o "F-2.4" sin que el humano lo haya dicho, estás copiando el ejemplo en lugar de documentar el proyecto real. Detente y pregunta.
