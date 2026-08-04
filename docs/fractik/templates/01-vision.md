# Fractik Template 01: Vision

> **Nivel:** 01 de 08
> **Responde:** ¿Por qué existe el producto?
> **Responsable:** humano (líder de producto), con AI como asistente
> **Input requerido:** ninguno (es el punto de partida)
> **Output:** `docs/project/01-VISION.md`
> **Hijos:** 02-ARCHITECTURE y 03-PRODUCT-REQUIREMENTS se derivan de este documento
> **Ejemplo completo:** `examples/01-vision.md`

---

## Template

```markdown
# Vision: {Nombre del Producto}

> **ID:** V-{slug}
> **Versión:** {n}
> **Fecha:** {YYYY-MM-DD}
> **Autor:** {nombre}
> **Status:** draft | reviewed | approved

## El problema

{¿Qué problema existe hoy? ¿Quién lo sufre? ¿Qué cuesta no resolverlo?
Ser específico. No generalidades. Datos si hay.}

## La solución

{¿Qué construimos? En una oración: "Un/a {cosa} que {verbo} para {quién}."
Luego expandir: cómo funciona a alto nivel, qué lo hace diferente.}

## Qué NO es

{Límites explícitos, mínimo 3. Qué problemas adyacentes NO resolvemos.
Esto previene scope creep desde el día uno.}

## Usuarios

{¿Quién lo usa? Definir personas con nombre, rol y contexto.
No "los usuarios". Ser concreto. Incluir a los agentes de AI si son
consumidores del sistema.}

## Principios de diseño

{3-6 principios que guían todas las decisiones de producto.
Cada principio debe ser opinionado: si su opuesto también suena razonable,
es un buen principio. "Ser fácil de usar" no es un principio.
"Conversación primero, formularios después" sí lo es.}

## Métricas de éxito

{¿Cómo sabemos que funciona? Métricas concretas, medibles, con target.
No vanity metrics. Indicadores que cambien comportamiento.}

## Supuestos y riesgos

{Qué estamos asumiendo que podría no ser cierto (del mercado, del usuario,
de la tecnología) y qué riesgo representa. 3-5 supuestos con su impacto
si resultan falsos.}

## Fases (roadmap de alto nivel)

{2-5 fases con el enfoque de cada una, sin fechas comprometidas.
"Fase 1: X funcionando end-to-end. Fase 2: Y." Sirve para que
Requirements pueda priorizar capabilities por fase.}

## Stack / Constraints técnicos

{Stack tecnológico decidido o restricciones no negociables (presupuesto,
integraciones requeridas, compliance). El detalle y las razones viven
en 02-ARCHITECTURE; aquí solo lo que constriñe la visión.}

## Changelog

- v{n} ({YYYY-MM-DD}): {qué cambió y por qué}
```

---

## Guía de llenado

- **El problema** es la sección más importante: si el problema está mal descrito, todo lo demás hereda el error. Debe responder quién sufre, qué le cuesta, y por qué las soluciones actuales no bastan.
- **Qué NO es** se escribe pensando en las tentaciones futuras: ¿qué van a pedir que se le agregue? Decidir hoy qué se rechaza.
- **Principios de diseño** son criterios de desempate: cuando dos implementaciones sean válidas, el principio decide. Si un principio nunca descarta nada, es decorativo.
- **Supuestos y riesgos** alimenta las decisiones de fase: lo más riesgoso se valida primero.

## Checklist de completitud

- [ ] Problema descrito con especificidad (quién, qué, cuánto cuesta)
- [ ] Solución en una oración + expansión
- [ ] "Qué NO es" con al menos 3 límites explícitos
- [ ] Usuarios definidos como personas concretas con rol y contexto
- [ ] 3-6 principios opinionados (su opuesto sería razonable)
- [ ] Métricas medibles con target, no vanity
- [ ] Supuestos y riesgos identificados (3-5)
- [ ] Fases de alto nivel definidas
- [ ] Stack y constraints técnicos listados
- [ ] Metadatos completos y status asignado
