# Vision: InfraHub

> **ID:** V-infrahub
> **Versión:** 1
> **Fecha:** 2026-08-03
> **Autor:** Laly (con asistencia de Claude Code)
> **Status:** approved

## El problema

La información de infraestructura tecnológica de la organización (dominios, servidores, cuentas de proveedores, licencias, repositorios) vive dispersa: hojas sueltas, memoria de una sola persona, o sin registrar en ningún lado. El costo concreto ya observado: dominios que casi vencen sin aviso previo, ambigüedad sobre quién es responsable de qué recurso, y tiempo perdido reconstruyendo contexto cada vez que alguien nuevo se integra o hay que auditar qué existe.

## La solución

Una plataforma interna (Internal Developer Platform) que centraliza el catálogo de activos tecnológicos de la empresa y las relaciones entre ellos, para que cualquier pregunta del tipo "¿quién es dueño de esto, dónde vive, cuándo vence, con qué se conecta" tenga respuesta en segundos, no en una búsqueda dispersa.

Opera como un catálogo relacional: cada recurso (aplicación, dominio, servidor, cuenta, repositorio) es una entidad con dueño y estado, y las relaciones entre ellos (aplicación → repositorio → dominio → servidor → proveedor → responsable) son first-class, no un dato suelto en una nota.

## Qué NO es

- No reemplaza herramientas especializadas (GitHub, AWS, Clerk, Vercel): las cataloga y relaciona, no las opera ni las sustituye.
- No es una herramienta de aprovisionamiento de infraestructura (no es Infrastructure-as-Code, no ejecuta cambios reales en proveedores).
- No es un sistema de documentación general de propósito amplio — confirmado con Fernando que no se traslapa con "Bóveda" (proyecto interno distinto, con propósito separado).
- No almacena credenciales ni contraseñas reales — solo metadata administrativa de cuentas.
- No es multi-tenant para clientes externos: uso exclusivamente interno.

## Usuarios

- **Juan (Admin):** control total del catálogo — alta/baja de recursos, gestión de usuarios y roles.
- **Fernando (Developer):** dueño del proyecto/negocio; prefiere acceso operativo de día a día en vez de administración del sistema.
- **Laly (Admin):** control total del catálogo — alta/baja de recursos, gestión de usuarios y roles. Construye la plataforma y mantiene el catálogo actualizado.
- **Rodrigo (Viewer):** consulta el estado de recursos sin necesidad de editarlos.
- **Emilio (Manager):** gestiona recursos dentro de su área (por ejemplo, asigna responsables, aprueba cambios, supervisa un equipo o departamento) — pero no toca configuración del sistema ni gestiona usuarios/roles de otros.

**Nota:** en Fase 1, InfraHub es de consumo humano únicamente; no hay interfaz para agentes de AI todavía (a evaluar en fases futuras).

## Principios de diseño

1. **Catálogo, no operación** — InfraHub muestra y relaciona recursos; no ejecuta cambios reales sobre ellos.
2. **Todo tiene dueño** — ningún recurso puede existir sin un responsable asignado.
3. **Relaciones primero** — el valor central es la cadena de conexiones entre recursos, no tablas aisladas sin vínculo.
4. **Minimalista y rápido** — inspirado en Linear/Vercel/Notion; registrar un recurso nuevo debe tomar segundos, no formularios largos.
5. **Nunca credenciales reales** — solo información administrativa (proveedor, fechas, responsable), jamás secretos.

## Métricas de éxito

- Tiempo para responder "¿quién es dueño de X y cuándo vence?": de una búsqueda manual (minutos/horas) a consulta directa en menos de 10 segundos.
- Cero renovaciones de dominio o SSL perdidas por falta de aviso, una vez activas las notificaciones (Fase 4).
- Adopción real: Fernando y el equipo lo consultan como fuente de verdad en vez de preguntar por Slack — definido como uso semanal sostenido: al menos 3 consultas por semana de cada usuario Admin/Developer durante 4 semanas post-lanzamiento.

## Supuestos y riesgos

1. **Supuesto:** Fernando adopta la herramienta tras ver la Fase 1 funcionando. Riesgo si no se valida: tiempo invertido sin uso real. Mitigación: Fase 1 chica y demostrable antes de construir más.
2. **Supuesto:** en la Fase 1, los datos se mantienen actualizados manualmente (sin integración automática con APIs de AWS/GitHub todavía).
3. **Supuesto:** el volumen de recursos en Fase 1 es manejable manualmente (decenas, no cientos). Riesgo si resulta falso: la carga manual de alta/actualización se vuelve un cuello de botella y el catálogo se desactualiza igual que las hojas sueltas que reemplaza — habría que priorizar integración automática (AWS/GitHub API) antes de lo planeado.

## Fases (roadmap de alto nivel)

- **Fase 1 (MVP para validar con Fernando):** Dominios + Cuentas de proveedores + Servidores. Resuelve el dolor ya conocido (vencimientos sin aviso, responsables ambiguos). Demostrable en días.
- **Fase 2:** Aplicaciones + Repositorios + Ambientes — conecta con el trabajo de documentación de proyectos que ya se hace vía Fractik.
- **Fase 3:** Vista CMDB tipo grafo con relaciones visuales entre todos los recursos de fases anteriores.
- **Fase 4:** Notificaciones (Resend) para vencimientos de dominios, SSL y licencias.
- **Fase 5+:** Equipos, Usuarios (roles), Licencias, Documentación, Audit Logs, Settings.

## Stack / Constraints técnicos

Next.js (App Router) + TypeScript, Convex (backend/DB), Clerk (auth, roles: Admin/Manager/Developer/Viewer), Resend (notificaciones, desde Fase 4), Doppler (env vars: dev/stg/prod), Tailwind 4 + shadcn/ui, Vercel (deploy), GitHub (repo).

Preparado para integrar más adelante (no en Fase 1): AWS, Cloudflare, Google Workspace, Microsoft 365, Cube, GitHub API.

## Changelog

- v1 (2026-07-31): Borrador inicial, iniciativa de Laly con luz verde conceptual de Fernando. Durante la redacción se confirmó sin traslape con "Bóveda" y se asignaron roles reales — Juan-Admin, Fernando-Developer, Rodrigo-Viewer, Emilio-Manager, Laly-Admin (mientras construye la plataforma).
- v1 (2026-08-03): Ajustes tras revisión de completitud contra el checklist del template 01: eliminada nota obsoleta sobre Bóveda en Fases (ya resuelto en "Qué NO es"), targets concretos agregados a las métricas de éxito, agregado supuesto sobre volumen manejable en Fase 1 con su riesgo, nota explícita de consumo humano únicamente en Fase 1 (sin interfaz de agentes de AI), y confirmación de Fernando sobre el Admin compartido (Juan + Laly) — resuelta la última pregunta abierta del documento.
- v1 (2026-08-03): Status cambia de `draft` a `approved`. La aprobación de este documento es de Laly, responsable de definir y avanzar el proyecto — no aplica un gate de aprobación formal de Fernando. Fernando mantiene visibilidad informal del avance, sin gate de aprobación formal en este proyecto.
