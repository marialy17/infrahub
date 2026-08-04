# Ejemplo Nivel 01: Vision (proyecto Fractik)

> Documento de ejemplo del framework. Muestra el template `01-vision.md` resuelto para el proyecto Fractik. En un proyecto real este contenido vive en `docs/project/01-VISION.md`.

---

# Vision: Fractik

> **ID:** V-fractik
> **Versión:** 4
> **Fecha:** 2026-03-26
> **Autor:** Fernando Vázquez / Claude
> **Status:** approved

## El problema

Los agentes de codificación (Claude Code, Cursor, Codex) son extremadamente capaces ejecutando, pero operan con contexto fragmentado. La información de producto vive en archivos markdown dispersos sin relaciones formales. El humano es el puente entre la documentación y el agente: lee, interpreta, empaqueta contexto mentalmente, y lo comunica. Esto es lento, propenso a errores, y no escala. No hay infraestructura para validar consistencia (¿este feature tiene spec? ¿este spec tiene tests?) ni para orquestar múltiples agentes en paralelo.

El cuello de botella no es la escritura de código. Es la ingeniería de contexto y la orquestación.

## La solución

Una plataforma de meta-desarrollo que transforma cómo se concibe, estructura, orquesta y ejecuta el desarrollo de software con agentes de AI.

Opera en dos capas:

- Capa 1 (Trazabilidad): sistema relacional donde la visión se descompone en unidades de trabajo precisas (Vision → Capabilities → Features → Specs → Test Cases), todas interconectadas y consultables via MCP y CLI.
- Capa 2 (Orquestación): motor event-driven que empaqueta work units autocontenidas, las despacha a agentes, recibe resultados, y actualiza estado automáticamente.

## Qué NO es

- No es un IDE ni un editor de código
- No es un project manager genérico (JIRA, Linear)
- No es un sistema de documentación (Notion, Confluence)
- No reemplaza al agente de codificación, lo alimenta
- No toma decisiones de producto, las estructura

## Usuarios

- **Fernando (CEO/tech lead):** Define visión, toma decisiones de producto, valida calidad. Necesita ver el estado completo del producto en un vistazo y tener confianza de que lo que se despacha al agente está bien definido.
- **Claude Code (agente):** Ejecuta implementación. Necesita specs precisos, test cases claros, y contexto arquitectónico suficiente para trabajar sin ambigüedad.
- **Equipo futuro (desarrolladores):** Consultan specs, reportan status, entienden el producto rápidamente al unirse.

## Principios de diseño

1. **Conversación primero:** el punto de entrada es un chat, no un formulario.
2. **Contexto como producto:** la salida no es un documento, es un paquete de contexto optimizado para agentes.
3. **Eventos como flujo:** todo cambio de estado es un evento que puede disparar acciones downstream.
4. **Estructura progresiva:** no se requiere todo definido desde el inicio, pero el sistema muestra gaps en todo momento.
5. **Agente-agnóstico:** funciona con cualquier agente via MCP y CLI.
6. **Humano en el loop, no en el camino:** el humano decide, la plataforma ejecuta la logística.

## Métricas de éxito

- Tiempo de definición: ¿cuánto toma ir de "idea" a "specs listos para implementar"? Target: 50% menos que con markdown manual.
- Tasa de éxito de primera ejecución: ¿el agente implementa correctamente al primer intento? Target: >70% (vs ~40% con contexto ad-hoc).
- Coverage de specs: % de features con specs completos y test cases. Target: 100% antes de despachar a agentes.
- Tiempo de ciclo: de "spec approved" a "feature done". Medir y reducir.

## Supuestos y riesgos

1. **Los agentes mejoran, no desaparecen:** asumimos que el desarrollo con agentes crece. Si el paradigma cambia (ej. agentes que auto-descubren contexto perfecto), la Capa 1 pierde valor. Impacto: alto, probabilidad: baja.
2. **La estructura no mata la velocidad:** asumimos que el costo de definir specs se recupera en menos retrabajos. Si documentar cuesta más de lo que ahorra, el producto no se adopta. Se valida con la métrica de tiempo de definición desde Fase 1.
3. **MCP se consolida como estándar:** la interfaz de agentes apuesta por MCP + CLI. Si el estándar pivota, hay que re-implementar la capa de integración (no el core). Impacto: medio.
4. **Convex escala para el caso de uso:** asumimos que la reactividad de Convex soporta árboles de producto grandes. Se valida con proyectos reales en Fase 1.

## Fases (roadmap de alto nivel)

- **Fase 1:** Trazabilidad core: jerarquía CRUD completa, gaps, coverage, agent interface de lectura (MCP + CLI).
- **Fase 2:** Conversación guiada: AI que ayuda a descomponer visión en capabilities/features/specs.
- **Fase 3:** Orquestación básica: work units, despacho manual a agentes, actualización de estado.
- **Fase 4:** Vinculación con código: source maps, impact analysis.
- **Fase 5:** Orquestación avanzada: despacho automático, calibración de work units, múltiples agentes en paralelo.

## Stack / Constraints técnicos

- Next.js 15 (App Router) + React 19 + TypeScript
- Convex (backend, DB, real-time, scheduled functions)
- Clerk (auth, multi-tenancy por organización)
- Shadcn/ui + Tailwind CSS
- Vercel (deploy)
- Agent Interface: Convex HTTP Actions → MCP Server + CLI (@fractik/cli)
- GitHub + CI/CD para integración con código

## Changelog

- v4 (2026-03-26): agregados supuestos/riesgos y fases; aprobada.
- v3 (2026-03-20): principios de diseño refinados tras review.
- v2 (2026-03-12): reescrito "El problema" con foco en ingeniería de contexto.
- v1 (2026-03-05): borrador inicial.
