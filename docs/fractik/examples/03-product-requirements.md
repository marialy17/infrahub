# Ejemplo Nivel 03: Product Requirements (proyecto Fractik)

> Documento de ejemplo del framework. Muestra el template `03-product-requirements.md` resuelto para el proyecto Fractik (Fase 1). En un proyecto real este contenido vive en `docs/project/03-PRODUCT-REQUIREMENTS.md`.

---

# Product Requirements: Fractik

> **ID:** REQ-fractik
> **Versión:** 1
> **Fecha:** 2026-04-01
> **Autor:** Fernando Vázquez / Claude
> **Status:** approved
> **Padre:** V-fractik

---

## Resumen del producto

Fractik es una plataforma de meta-desarrollo que estructura y orquesta el desarrollo de software con agentes de AI. Descompone la visión de un producto en una jerarquía consultable (Vision → Capabilities → Features → Specs → Tests) y expone esa estructura via MCP y CLI para que los agentes operen con contexto preciso.

## Alcance de esta versión

Este documento cubre la Fase 1 de la Vision (Trazabilidad core): jerarquía CRUD completa, validación de gaps y agent interface de lectura. Quedan fuera: conversación guiada con AI (Fase 2), orquestación de work units (Fase 3), vinculación con código (Fase 4).

## Mapa de capabilities

| ID | Capability | Features | Prioridad | Fase |
|---|---|---|---|---|
| C-1 | Gestión de Proyectos y Visión | 3 | high | 1 |
| C-2 | Descomposición Jerárquica | 7 | critical | 1 |
| C-3 | Validación de Consistencia | 3 | high | 1 |
| C-8 | Agent Interface | 6 | critical | 1 |
| C-10 | Platform Foundation | 4 | critical | 1 |

---

## C-10: Platform Foundation

> **Prioridad:** critical
> **Dependencias:** Ninguna (es la base)

### Propósito

Infraestructura base: autenticación, multi-tenancy, navegación y layout visual.

### Alcance

**Incluye:** Auth con Clerk, multi-tenancy por org, sidebar, breadcrumbs, dark/light mode, layout responsive
**No incluye:** Lógica de negocio, CRUD de entidades de producto (eso es C-1, C-2)

### F-10.1: Auth con Clerk

> **Prioridad:** critical
> **Dependencias:** Ninguna
> **Status:** done

Integración con Clerk para autenticación. Login, signup, session management. Protección de rutas y redirect post-login.

**Acceptance Criteria:**
- [ ] AC1: Signup con email/password funciona
- [ ] AC2: Signup con Google OAuth funciona
- [ ] AC3: Post-signup crea organización personal automáticamente
- [ ] AC4: Post-login redirige a /dashboard
- [ ] AC5: Rutas protegidas redirigen a /sign-in sin session
- [ ] AC6: Sessions persisten entre visitas

**User Stories:**

**US-10.1.1:** Como usuario nuevo, quiero registrarme con email o Google para acceder a Fractik.
- AC1: Puedo elegir entre email/password y Google
- AC2: El proceso toma menos de 1 minuto
- AC3: Al terminar estoy en el dashboard listo para trabajar

**US-10.1.2:** Como usuario registrado, quiero hacer login rápidamente.
- AC1: Si tengo session activa, voy directo al dashboard
- AC2: Si no, el login me lleva a donde intenté ir originalmente

### F-10.2: Multi-tenancy por organización

> **Prioridad:** critical
> **Dependencias:** F-10.1
> **Status:** done

Aislamiento de datos por organización Clerk. Cada org ve solo sus proyectos, capabilities, features, etc.

**Acceptance Criteria:**
- [ ] AC1: Solo veo datos de la organización activa
- [ ] AC2: Crear cualquier entidad la asocia a la org activa
- [ ] AC3: Acceso a datos de otra org retorna "Not found"
- [ ] AC4: Org switcher permite cambiar entre orgs sin logout
- [ ] AC5: Org activa persiste entre sesiones

**User Stories:**

**US-10.2.1:** Como usuario de múltiples equipos, quiero cambiar de organización para ver los proyectos de cada equipo.
- AC1: El switcher está siempre visible en el sidebar
- AC2: Al cambiar, la vista se refresca con datos de la nueva org
- AC3: No necesito hacer logout/login

### F-10.3: Navigation Shell

> **Prioridad:** critical
> **Dependencias:** F-10.1
> **Status:** done

Sidebar colapsable, breadcrumbs contextuales, responsive.

**Acceptance Criteria:**
- [ ] AC1: Sidebar con estados expanded (240px) y collapsed (60px)
- [ ] AC2: Estado persiste en localStorage
- [ ] AC3: Breadcrumb refleja la ruta: Dashboard > Project > Capability > Feature
- [ ] AC4: Cada segmento del breadcrumb es clickable
- [ ] AC5: En mobile (< 768px), sidebar es drawer overlay
- [ ] AC6: Seleccionar item en mobile cierra el drawer

**User Stories:**

**US-10.3.1:** Como usuario, quiero saber dónde estoy en la jerarquía del producto.
- AC1: El breadcrumb me dice la ruta completa
- AC2: Puedo regresar a cualquier nivel con un click

**US-10.3.2:** Como usuario mobile, quiero navegar sin perder espacio de pantalla.
- AC1: El sidebar no ocupa espacio permanente
- AC2: Puedo abrirlo cuando lo necesito y se cierra al seleccionar

### F-10.4: Layout Base

> **Prioridad:** critical
> **Dependencias:** Ninguna (CSS/components)
> **Status:** done

Grid adaptable, dark/light mode, component library Shadcn.

**Acceptance Criteria:**
- [ ] AC1: Dark/light mode toggle en user menu
- [ ] AC2: Preferencia persiste entre sesiones
- [ ] AC3: Default respeta preferencia del SO
- [ ] AC4: App funcional de 375px a 2560px
- [ ] AC5: Componentes Shadcn con theme tokens consistentes
- [ ] AC6: Font: Inter para UI, JetBrains Mono para code/IDs

**User Stories:**

**US-10.4.1:** Como usuario, quiero alternar entre dark y light mode.
- AC1: Un click cambia el tema
- AC2: No tengo que configurar cada vez que abro la app

---

## C-1: Gestión de Proyectos y Visión

> **Prioridad:** high
> **Dependencias:** C-10

### Propósito

Crear y gestionar proyectos como contenedor raíz de la descomposición de producto.

### Alcance

**Incluye:** CRUD de proyectos, dashboard, vision statement con versionamiento
**No incluye:** Descomposición interna del proyecto (eso es C-2)

### F-1.1: Crear proyecto

> **Prioridad:** high
> **Dependencias:** C-10 (Foundation completa)
> **Status:** defined

Crear un proyecto con nombre, descripción y vision statement opcional. Auto-generación de slug desde el nombre.

**Acceptance Criteria:**
- [ ] AC1: Proyecto se crea con nombre (requerido) y descripción (opcional)
- [ ] AC2: Slug auto-generado en kebab-case, único dentro de la org
- [ ] AC3: Vision statement opcional al crear, editable después
- [ ] AC4: Vision statement acepta markdown
- [ ] AC5: Proyecto aparece inmediatamente en sidebar
- [ ] AC6: Redirect a la vista del proyecto después de crear

**User Stories:**

**US-1.1.1:** Como líder de producto, quiero crear un proyecto para iniciar la definición de un producto.
- AC1: El proceso de creación toma menos de 30 segundos
- AC2: Solo necesito un nombre para empezar
- AC3: Puedo agregar detalles después

### F-1.2: Dashboard de proyectos

> **Prioridad:** high
> **Dependencias:** F-1.1
> **Status:** defined

Vista principal post-login con todos los proyectos y métricas de alto nivel.

**Acceptance Criteria:**
- [ ] AC1: Grid de cards con nombre, descripción y métricas
- [ ] AC2: Métricas: total capabilities, features, % con specs, % con tests
- [ ] AC3: Última actividad como tiempo relativo
- [ ] AC4: Sorting por nombre, fecha, última actividad
- [ ] AC5: Empty state con ilustración y CTA para crear primer proyecto

**User Stories:**

**US-1.2.1:** Como líder de producto, quiero ver el estado de todos mis proyectos de un vistazo.
- AC1: Sin hacer click, veo cuánto está definido y cuánto falta
- AC2: Puedo identificar rápidamente qué proyecto necesita atención

### F-1.3: Versioning de vision statement

> **Prioridad:** medium
> **Dependencias:** F-1.1
> **Status:** defined

Edición del vision statement con historial de versiones y diff visual.

**Acceptance Criteria:**
- [ ] AC1: Editor markdown inline en la vista del proyecto
- [ ] AC2: Al guardar cambios, se crea una versión con timestamp y autor
- [ ] AC3: Nota de cambio opcional al guardar
- [ ] AC4: Timeline de versiones con fecha, autor y nota
- [ ] AC5: Click en versión anterior muestra su contenido
- [ ] AC6: Diff visual entre versión seleccionada y la actual

**User Stories:**

**US-1.3.1:** Como líder de producto, quiero ver cómo evolucionó la visión para entender decisiones pasadas.
- AC1: Puedo ver todas las versiones en orden cronológico
- AC2: Puedo comparar cualquier versión con la actual
- AC3: El diff me muestra qué se agregó y qué se quitó

---

## C-2: Descomposición Jerárquica

> **Prioridad:** critical
> **Dependencias:** C-1

### Propósito

Descomponer la visión en un árbol navegable: Capabilities → Features → User Stories + Specs → Test Cases.

### Alcance

**Incluye:** CRUD de todos los niveles, navegación visual del árbol, drag & drop
**No incluye:** Generación automática con AI (C-4), validación de gaps (C-3), vinculación con código (C-7)

### F-2.1: CRUD de Capabilities

> **Prioridad:** high
> **Dependencias:** F-1.1
> **Status:** defined

Capabilities como primer nivel de descomposición bajo el proyecto.

**Acceptance Criteria:**
- [ ] AC1: Crear con nombre (requerido), descripción opcional
- [ ] AC2: Prioridad default "medium", editable
- [ ] AC3: Status inicial "draft"
- [ ] AC4: Editar nombre, descripción, prioridad, status inline
- [ ] AC5: Eliminar sin features: confirmación simple
- [ ] AC6: Eliminar con features: warning con conteo + cascade con confirmación
- [ ] AC7: Ordenamiento via sortOrder

**User Stories:**

**US-2.1.1:** Como líder de producto, quiero organizar mi producto en áreas funcionales.
- AC1: Crear una capability toma menos de 10 segundos
- AC2: Puedo renombrar y repriorizar sin fricciones

### F-2.2: CRUD de Features

> **Prioridad:** high
> **Dependencias:** F-2.1
> **Status:** defined

Features como segundo nivel, hijos de una Capability.

**Acceptance Criteria:**
- [ ] AC1: Crear con nombre, descripción y acceptance criteria
- [ ] AC2: Criterios de aceptación como lista editable (add/edit/delete/reorder)
- [ ] AC3: Feature detail view muestra stories, specs y test cases asociados
- [ ] AC4: Indicadores de completitud (¿tiene stories? ¿specs? ¿tests?)
- [ ] AC5: Mover feature a otra capability sin perder relaciones
- [ ] AC6: Status progresa: draft → defined → spec_ready → in_progress → done
- [ ] AC7: spec_ready es computable (readiness 6/6)

**User Stories:**

**US-2.2.1:** Como líder de producto, quiero crear funcionalidades concretas dentro de cada área.
- AC1: Puedo definir qué debe cumplir el feature (ACs)
- AC2: Veo de un vistazo si el feature tiene todo definido

**US-2.2.2:** Como líder de producto, quiero reorganizar features si reestructuro el producto.
- AC1: Mover un feature no pierde nada de lo que ya definí

### F-2.3: CRUD de User Stories

> **Prioridad:** high
> **Dependencias:** F-2.2
> **Status:** defined

User stories con formato persona/acción/beneficio.

**Acceptance Criteria:**
- [ ] AC1: Campos separados para persona, acción, beneficio
- [ ] AC2: Composición automática: "Como {persona}, quiero {acción} para {beneficio}"
- [ ] AC3: Criterios de aceptación como lista editable
- [ ] AC4: Listadas dentro de feature detail view

**User Stories:**

**US-2.3.1:** Como líder de producto, quiero capturar escenarios de uso de cada feature.
- AC1: El formato me guía a pensar en quién, qué y por qué
- AC2: Puedo refinar los criterios de aceptación iterativamente

### F-2.4: CRUD de Specs

> **Prioridad:** high
> **Dependencias:** F-2.2
> **Status:** defined

Especificaciones técnicas en markdown vinculadas a features.

**Acceptance Criteria:**
- [ ] AC1: Crear con título (requerido) y contenido markdown
- [ ] AC2: Notas técnicas, constraints y dependencias opcionales
- [ ] AC3: Status: draft → reviewed → approved → implemented | deprecated
- [ ] AC4: Editor con toggle edit/preview
- [ ] AC5: Code blocks con syntax highlighting
- [ ] AC6: Tablas markdown renderizadas
- [ ] AC7: Badge de color por status
- [ ] AC8: Eliminar con test cases: confirmación + cascade
- [ ] AC9: Un feature puede tener múltiples specs

**User Stories:**

**US-2.4.1:** Como líder técnico, quiero definir cómo se implementa cada feature.
- AC1: Puedo escribir specs con código, tablas y formato
- AC2: Puedo trackear la madurez del spec (draft → approved)

### F-2.5: CRUD de Tests

> **Prioridad:** high
> **Dependencias:** F-2.4
> **Status:** defined

Tests vinculados a specs con steps verificables.

**Acceptance Criteria:**
- [ ] AC1: Crear con título, tipo (unit/integration/e2e/manual) y precondiciones
- [ ] AC2: Steps como pares (acción, resultado esperado)
- [ ] AC3: Steps reordenables
- [ ] AC4: Status: defined → passing | failing | skipped | blocked
- [ ] AC5: Badge visual por tipo
- [ ] AC6: Listados bajo su spec en feature detail view

**User Stories:**

**US-2.5.1:** Como QA/desarrollador, quiero definir cómo validar cada spec.
- AC1: Puedo definir precondiciones y steps verificables
- AC2: Puedo actualizar el status cuando ejecuto el test

### F-2.6: Navegación visual del árbol

> **Prioridad:** high
> **Dependencias:** F-2.1 a F-2.5
> **Status:** defined

Vista de árbol con la jerarquía completa, expand/collapse, navegación.

**Acceptance Criteria:**
- [ ] AC1: Muestra todos los niveles con iconos por tipo
- [ ] AC2: Badge de status en cada nodo
- [ ] AC3: Features muestran indicadores ✓/✗ para specs y tests
- [ ] AC4: Expand/collapse individual y por nivel
- [ ] AC5: Estado de collapse persiste durante la sesión
- [ ] AC6: Animación suave (< 200ms)
- [ ] AC7: Click en nodo navega a detail view

**User Stories:**

**US-2.6.1:** Como líder de producto, quiero ver la estructura completa de mi producto.
- AC1: De un vistazo veo todo el scope y dónde hay gaps
- AC2: Puedo enfocarme en un área colapsando el resto

### F-2.7: Drag & drop para reordenar

> **Prioridad:** medium
> **Dependencias:** F-2.6
> **Status:** defined

Reordenamiento de nodos dentro de su nivel via drag & drop.

**Acceptance Criteria:**
- [ ] AC1: Drag & drop dentro del mismo parent
- [ ] AC2: Drag handle visible al hover
- [ ] AC3: Feedback visual: ghost, insertion line
- [ ] AC4: Accesible por teclado (Enter, arrows, Enter)
- [ ] AC5: Reorden se refleja inmediatamente

**User Stories:**

**US-2.7.1:** Como líder de producto, quiero reordenar para reflejar prioridad o flujo lógico.
- AC1: Puedo reorganizar sin editar cada item individualmente

---

## C-3: Validación de Consistencia

> **Prioridad:** high
> **Dependencias:** C-2

### Propósito

Detectar gaps y medir completitud de la definición del producto.

### Alcance

**Incluye:** Detección de gaps, coverage dashboard, readiness por feature
**No incluye:** Impact analysis de código (Fase 4), alertas automáticas por cambios (Fase 4)

### F-3.1: Detección de gaps

> **Prioridad:** high
> **Dependencias:** F-2.2, F-2.4, F-2.5
> **Status:** defined

Queries que identifican nodos incompletos.

**Acceptance Criteria:**
- [ ] AC1: Detecta features sin specs
- [ ] AC2: Detecta specs sin tests
- [ ] AC3: Detecta capabilities sin features
- [ ] AC4: Detecta features sin user stories
- [ ] AC5: Cada gap muestra path completo (Capability > Feature > ...)
- [ ] AC6: Click en gap navega al nodo
- [ ] AC7: Lista se actualiza en tiempo real

**User Stories:**

**US-3.1.1:** Como líder de producto, quiero saber qué falta definir antes de implementar.
- AC1: Veo todos los gaps en un solo lugar
- AC2: Puedo ir directamente a llenar cada gap

### F-3.2: Coverage dashboard

> **Prioridad:** high
> **Dependencias:** F-3.1
> **Status:** defined

Visualización de completitud por capa.

**Acceptance Criteria:**
- [ ] AC1: Barras de progreso con porcentajes
- [ ] AC2: Colores: rojo (0-33%), amarillo (34-66%), azul (67-99%), verde (100%)
- [ ] AC3: Métricas: capabilities con features, features con specs, specs con tests, features con stories
- [ ] AC4: Click en métrica navega a gaps correspondientes
- [ ] AC5: Se actualiza en tiempo real (Convex reactivity)

**User Stories:**

**US-3.2.1:** Como líder de producto, quiero ver de un vistazo qué tan completa está la definición.
- AC1: Sin hacer click, sé el porcentaje de completitud por capa

### F-3.3: Readiness por feature

> **Prioridad:** medium
> **Dependencias:** F-3.1
> **Status:** defined

Evaluación de si un feature está listo para implementación.

**Acceptance Criteria:**
- [ ] AC1: Checklist de 6 items computada automáticamente
- [ ] AC2: Cada item muestra pass/fail con icono
- [ ] AC3: Score "X/6 ready" visible en feature detail view
- [ ] AC4: Si 6/6, feature puede marcarse como spec_ready

**Checklist de readiness (computed):**
1. Tiene descripción
2. Tiene al menos 1 criterio de aceptación
3. Tiene al menos 1 user story
4. Tiene al menos 1 spec
5. Todos sus specs tienen al menos 1 test
6. Todos sus specs están "approved" o superior

**User Stories:**

**US-3.3.1:** Como líder de producto, quiero saber si un feature está listo para despachar a un agente.
- AC1: El checklist me dice exactamente qué falta
- AC2: Cuando está 6/6, tengo confianza de que está bien definido

---

## C-8: Agent Interface

> **Prioridad:** critical
> **Dependencias:** C-2, C-3, C-10

### Propósito

Interfaz para que agentes consulten y actualicen Fractik via HTTP Actions, MCP y CLI.

### Alcance

**Incluye:** HTTP Actions como API, MCP Server, CLI Node.js, API keys
**No incluye:** Lógica de negocio (Convex functions), UI web (C-2, C-3)

### F-8.1: HTTP Actions (lectura)

> **Prioridad:** high
> **Dependencias:** C-2, C-3
> **Status:** defined

Endpoints de consulta sobre Convex HTTP Actions.

**Acceptance Criteria:**
- [ ] AC1: GET /api/projects retorna lista por org
- [ ] AC2: GET /api/projects/:id/tree retorna árbol completo
- [ ] AC3: GET /api/specs/:id retorna spec con tests y contexto
- [ ] AC4: GET /api/gaps/:projectId retorna reporte de gaps
- [ ] AC5: Auth por Bearer token (API key)
- [ ] AC6: Rate limit 100 req/min por key
- [ ] AC7: Response format: { data, meta: { timestamp, version } }

**User Stories:**

**US-8.1.1:** Como agente, quiero consultar la estructura de un proyecto para entender qué construir.
- AC1: Un solo request me da el árbol completo
- AC2: Cada nodo incluye ID, status y relaciones

### F-8.2: MCP Server (lectura)

> **Prioridad:** high
> **Dependencias:** F-8.1, F-8.10
> **Status:** defined

Adaptador MCP sobre las HTTP Actions.

**Acceptance Criteria:**
- [ ] AC1: Tools: query_project, get_spec, get_gaps
- [ ] AC2: Auth: OAuth 2.0 via Clerk
- [ ] AC3: Responses formateadas como texto para LLMs (no JSON crudo)
- [ ] AC4: Conectable desde Claude.ai

**User Stories:**

**US-8.2.1:** Como usuario en Claude.ai, quiero consultar Fractik sin salir de la conversación.
- AC1: Claude puede listar mis proyectos y consultar specs
- AC2: Las respuestas son legibles, no JSON

### F-8.3: CLI paquete base

> **Prioridad:** high
> **Dependencias:** F-8.1, F-8.10
> **Status:** defined

Paquete @fractik/cli con autenticación y output formateado.

**Acceptance Criteria:**
- [ ] AC1: npm install -g @fractik/cli funciona
- [ ] AC2: fractik --version y --help funcionales
- [ ] AC3: fractik config set api-key <key> almacena en ~/.fractikrc
- [ ] AC4: Fallback a env var FRACTIK_API_KEY
- [ ] AC5: Output con colores por default, --json para parseable
- [ ] AC6: Errores con mensaje claro y sugerencia de acción

**User Stories:**

**US-8.3.1:** Como desarrollador, quiero instalar y configurar el CLI en menos de 2 minutos.
- AC1: Install + config son 2 comandos
- AC2: fractik --help me dice cómo empezar

### F-8.4: CLI comandos de consulta

> **Prioridad:** high
> **Dependencias:** F-8.3
> **Status:** defined

Comandos para consultar proyectos, specs, features.

**Acceptance Criteria:**
- [ ] AC1: fractik project list muestra proyectos
- [ ] AC2: fractik project tree <slug> muestra árbol formateado
- [ ] AC3: fractik spec get <id> --with-tests retorna spec completo
- [ ] AC4: fractik feature show <id> --readiness muestra readiness
- [ ] AC5: Flags: --depth, --status para filtrar tree
- [ ] AC6: --json en todos los comandos

**User Stories:**

**US-8.4.1:** Como Claude Code, quiero obtener el spec que necesito implementar.
- AC1: Un comando me da spec + tests + contexto

### F-8.5: CLI consulta de gaps

> **Prioridad:** medium
> **Dependencias:** F-8.3, F-3.1
> **Status:** defined

Comandos para verificar completitud.

**Acceptance Criteria:**
- [ ] AC1: fractik gaps <slug> lista gaps agrupados por tipo
- [ ] AC2: fractik coverage <slug> muestra métricas
- [ ] AC3: Exit code 0 si no hay gaps, 1 si hay

**User Stories:**

**US-8.5.1:** Como script de CI, quiero verificar que todo está definido antes de avanzar.
- AC1: Exit code me permite usarlo en pipelines

### F-8.10: Auth para interfaces

> **Prioridad:** high
> **Dependencias:** F-10.1
> **Status:** defined

API keys para CLI, OAuth para MCP.

**Acceptance Criteria:**
- [ ] AC1: Formato de key: fk_live_<random32chars>
- [ ] AC2: Key almacenada hasheada (SHA-256)
- [ ] AC3: Key completa visible solo al crearla
- [ ] AC4: Crear, revocar y ver último uso desde Settings
- [ ] AC5: Key revocada deja de funcionar inmediatamente
- [ ] AC6: Rate limit 100 req/min por key

**User Stories:**

**US-8.10.1:** Como admin, quiero gestionar API keys para controlar acceso.
- AC1: Puedo crear keys con nombre descriptivo
- AC2: Puedo revocar keys comprometidas al instante
- AC3: Puedo ver cuándo se usó cada key

---

## Requisitos no funcionales globales

| ID ref | Requisito | Criterio medible |
|---|---|---|
| NFR-1 | Aislamiento multi-tenant total | 100% de queries/mutations validan orgId; acceso cross-org retorna "Not found" |
| NFR-2 | Protección de agent interface | Rate limit 100 req/min por API key; keys almacenadas hasheadas |
| NFR-3 | Reactividad de la UI | Cambios de status visibles en árbol y dashboard sin recargar (< 1s) |
| NFR-4 | Accesibilidad base | Navegación por teclado en árbol y drag & drop; componentes Radix/Shadcn |

## Resumen cuantitativo

| Capability | Features | User Stories | ACs |
|---|---|---|---|
| C-10: Platform Foundation | 4 | 6 | 23 |
| C-1: Proyectos y Visión | 3 | 3 | 17 |
| C-2: Descomposición | 7 | 8 | 45 |
| C-3: Validación | 3 | 3 | 16 |
| C-8: Agent Interface | 6 | 6 | 32 |
| **Total** | **23** | **26** | **133** |

## Changelog

- v1 (2026-04-01): versión inicial aprobada (Fase 1).
