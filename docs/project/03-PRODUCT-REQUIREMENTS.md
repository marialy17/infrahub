# Product Requirements: InfraHub

> **ID:** REQ-infrahub
> **Versión:** 2
> **Fecha:** 2026-08-03
> **Autor:** Laly (con asistencia de Claude Code)
> **Status:** approved
> **Padre:** V-infrahub

---

## Resumen del producto

InfraHub es un catálogo interno relacional de activos tecnológicos que responde en segundos quién es dueño de un recurso, dónde vive y cuándo vence. Ver `01-VISION.md` para el contexto completo del problema y los principios de diseño.

## Alcance de esta versión

Cubre exclusivamente **Fase 1** de la Vision: Dominios, Cuentas de Proveedores y Servidores, sus relaciones, y el control de acceso por rol sobre esos tres recursos.

Explícitamente fuera de esta versión (fases futuras de la Vision, no incluidas aquí):
- Aplicaciones, Repositorios y Ambientes como entidad propia — Fase 2.
- Vista CMDB tipo grafo — Fase 3.
- Notificaciones de vencimiento (Resend) — Fase 4.
- Equipos, gestión de Usuarios/roles vía UI propia, Licencias, Documentación, Audit Logs, Settings — Fase 5+.

## Mapa de capabilities

| ID | Capability | Features | Prioridad | Fase |
|---|---|---|---|---|
| C-1 | Catálogo de Recursos Fase 1 | 4 | critical | Fase 1 |
| C-2 | Control de Acceso por Rol | 1 | critical | Fase 1 |

---

## C-1: Catálogo de Recursos Fase 1

> **Prioridad:** critical
> **Dependencias:** Ninguna

### Propósito

Permite registrar, consultar y mantener actualizados los dominios, cuentas de proveedores y servidores de la organización, con sus relaciones entre sí.

### Alcance

**Incluye:** alta, edición, consulta y baja de dominios, cuentas de proveedores y servidores; navegación entre recursos relacionados.
**No incluye:** integración automática con APIs de proveedores (queda en `02-ARCHITECTURE.md` AD-3, pospuesta), notificaciones de vencimiento (Fase 4, vive en un capability futuro).

### F-1.1: Gestión de Dominios

> **Prioridad:** critical
> **Dependencias:** Ninguna
> **Status:** draft

Permite registrar, editar, consultar y dar de baja dominios del catálogo, cada uno con su responsable, proveedor de registro, fecha de vencimiento y estado. Es la primera fuente de verdad para saber qué dominios existen y cuándo vencen.

**Acceptance Criteria:**
- [ ] AC1: Un Admin, Manager o Developer puede crear un dominio especificando nombre, responsable, cuenta de proveedor de registro, fecha de vencimiento y auto-renovación.
- [ ] AC2: El sistema calcula y muestra el estado del dominio (activo / por vencer / vencido) a partir de la fecha de vencimiento, con un umbral de "por vencer" de 30 días — confirmado por Fernando.
- [ ] AC3: Un dominio sin responsable asignado no puede guardarse.
- [ ] AC4: Cualquier usuario autenticado, sin importar su rol, puede ver la lista y el detalle de un dominio.
- [ ] AC5: Un Viewer no puede crear, editar ni eliminar un dominio.
- [ ] AC6: Un dominio puede vincularse opcionalmente a un Servidor del catálogo (a qué apunta).
- [ ] AC7: Eliminar un dominio requiere rol Admin o Manager, y registra `updatedBy`/`updatedAt` como trazabilidad básica de quién hizo el cambio y cuándo. El Audit Log completo (historial detallado de cambios) se pospone a Fase 5, como estaba previsto en la Vision.
- [ ] AC8: El sistema rechaza crear un dominio con un `nombre` que ya existe en el catálogo.
- [ ] AC9: Ningún campo del formulario está diseñado para contener contraseñas, tokens o secretos reales — la UI muestra un texto de advertencia junto al campo de texto libre (`notas`), mismo criterio que F-1.2 AC2. No hay validación automática de contenido contra patrones de secretos en Fase 1 (evita sobreingeniería para este problema); se confía en la guía visual.

**User Stories:**

**US-1.1.1:** Como Laly (Admin), quiero registrar un dominio nuevo con su fecha de vencimiento para no depender de mi memoria para saber cuándo renovarlo.
- AC1
- AC2

**US-1.1.2:** Como Rodrigo (Viewer), quiero consultar la lista de dominios y su estado para saber si algo está por vencer sin tener que preguntarle a alguien más.
- AC4

### F-1.2: Gestión de Cuentas de Proveedores

> **Prioridad:** critical
> **Dependencias:** Ninguna
> **Status:** draft

Cataloga las cuentas administrativas con proveedores externos (hosting, DNS, cloud, dominios, etc.), quién es responsable de cada una y, si aplica, cuándo se renueva. No almacena credenciales reales, solo metadata administrativa.

**Acceptance Criteria:**
- [ ] AC1: Un Admin, Manager o Developer puede registrar una cuenta de proveedor con nombre del proveedor, tipo (hosting/dominio/dns/email/cloud/otro), responsable y email de la cuenta.
- [ ] AC2: Ningún campo del formulario está diseñado para contener contraseñas, tokens o secretos reales — la UI muestra un texto de advertencia junto al campo. No hay validación automática de contenido contra patrones de secretos en Fase 1 (evita sobreingeniería para este problema); se confía en la guía visual.
- [ ] AC3: Una cuenta de proveedor sin responsable asignado no puede guardarse.
- [ ] AC4: Cualquier usuario autenticado puede ver la lista y detalle de cuentas de proveedores.
- [ ] AC5: Un Viewer no puede crear, editar ni eliminar una cuenta de proveedor.
- [ ] AC6: No se puede eliminar una cuenta de proveedor que tenga dominios o servidores vinculados activamente.

**User Stories:**

**US-1.2.1:** Como Juan (Admin), quiero ver qué cuentas de proveedor existen y quién es responsable de cada una para saber a quién contactar si hay un problema de facturación.
- AC1
- AC4

**US-1.2.2:** Como Emilio (Manager), quiero registrar una cuenta de proveedor nueva de mi área para mantener el catálogo actualizado sin depender de un Admin.
- AC1
- AC3

### F-1.3: Gestión de Servidores

> **Prioridad:** critical
> **Dependencias:** F-1.2 (un servidor debe vincularse a una cuenta de proveedor existente)
> **Status:** draft

Cataloga los servidores/instancias en uso, su proveedor de hosting, ambiente y responsable, para saber dónde vive cada pieza de infraestructura. Cada servidor queda vinculado a la cuenta de proveedor que lo hospeda, de modo que nunca existe como un dato suelto sin saber quién lo paga ni dónde vive administrativamente. Es la pieza que conecta, del lado de la infraestructura física/cloud, con los dominios que apuntan a él.

**Acceptance Criteria:**
- [ ] AC1: Un Admin, Manager o Developer puede registrar un servidor con nombre, cuenta de proveedor de hosting, ambiente (dev/staging/prod) y responsable.
- [ ] AC2: Un servidor sin responsable asignado no puede guardarse.
- [ ] AC3: Cualquier usuario autenticado puede ver la lista y detalle de servidores.
- [ ] AC4: Un Viewer no puede crear, editar ni eliminar un servidor.
- [ ] AC5: Un servidor debe estar vinculado a una cuenta de proveedor existente — no puede existir sin proveedor de hosting asociado.
- [ ] AC6: Ningún campo del formulario está diseñado para contener contraseñas, tokens o secretos reales — la UI muestra un texto de advertencia junto al campo de texto libre (`notas`), mismo criterio que F-1.2 AC2. No hay validación automática de contenido contra patrones de secretos en Fase 1 (evita sobreingeniería para este problema); se confía en la guía visual.

**User Stories:**

**US-1.3.1:** Como Fernando (Developer), quiero consultar qué servidor hospeda algo y en qué ambiente está para diagnosticar un problema rápido sin preguntar en Slack.
- AC3

**US-1.3.2:** Como Laly (Admin), quiero registrar un servidor nuevo con su proveedor y responsable para que quede trazado desde el día uno.
- AC1
- AC2

### F-1.4: Relaciones entre recursos

> **Prioridad:** high
> **Dependencias:** F-1.1, F-1.2, F-1.3

Expone las conexiones entre dominios, servidores y cuentas de proveedores como parte central de la experiencia, no como listas aisladas. Materializa el principio de diseño "relaciones primero" de la Vision: cada recurso muestra explícitamente con qué otros recursos está conectado, en vez de obligar a buscar esa conexión en otro lugar. Permite navegar de un recurso a los que están relacionados con él en un par de clics.

**Acceptance Criteria:**
- [ ] AC1: Desde el detalle de un dominio, se puede navegar directamente a su cuenta de proveedor de registro y, si está vinculado, a su servidor.
- [ ] AC2: Desde el detalle de un servidor, se puede ver qué cuenta de proveedor lo hospeda y qué dominios apuntan a él.
- [ ] AC3: Desde el detalle de una cuenta de proveedor, se puede ver todos los servidores y dominios vinculados a ella.
- [ ] AC4: Ninguna relación entre recursos se muestra como texto plano no navegable — todas son enlaces funcionales.

**User Stories:**

**US-1.4.1:** Como Rodrigo (Viewer), quiero pasar del dominio a su servidor y de ahí a la cuenta de proveedor en un par de clics para entender la cadena completa sin buscar en tres lugares distintos.
- AC1
- AC2

---

## C-2: Control de Acceso por Rol

> **Prioridad:** critical
> **Dependencias:** Ninguna

### Propósito

Garantiza que cada usuario solo pueda hacer, dentro del catálogo, lo que su rol permite.

### Alcance

**Incluye:** aplicar los 4 roles de Clerk (Admin/Manager/Developer/Viewer) a las acciones definidas en C-1.
**No incluye:** gestión de usuarios/roles de otros usuarios vía UI propia — en Fase 1 los roles se asignan directamente en Clerk; una UI de administración de usuarios vive en Fase 5+ ("Usuarios (roles)").

### F-2.1: Autenticación y permisos por rol

> **Prioridad:** critical
> **Dependencias:** Ninguna
> **Status:** draft

Todo acceso al catálogo requiere sesión autenticada vía Clerk; nadie ve ni un dato del catálogo sin haber iniciado sesión. Las acciones de crear, editar y eliminar están limitadas por rol según la matriz de `02-ARCHITECTURE.md` sección 3.5, y esa validación ocurre siempre en el servidor, no solo en la interfaz. Developer tiene el mismo nivel que Manager en creación y edición de recursos — confirmado por Fernando; la única diferencia entre ambos roles es que Manager puede eliminar recursos y Developer no.

**Acceptance Criteria:**
- [ ] AC1: Un usuario no autenticado no puede ver ninguna página del catálogo — se redirige a login.
- [ ] AC2: Un Admin puede crear, editar y eliminar cualquier recurso (dominio, cuenta de proveedor, servidor).
- [ ] AC3: Un Manager puede crear y editar recursos, pero no gestiona usuarios ni roles de otros ni accede a configuración del sistema.
- [ ] AC4: Un Viewer solo puede leer — nunca crear, editar ni eliminar ningún recurso.
- [ ] AC5: Todo chequeo de rol se valida en el servidor (Convex), nunca solo ocultando botones en la interfaz. Developer puede crear y editar recursos (dominios, cuentas de proveedores, servidores) — mismo nivel que Manager en esas dos acciones, confirmado por Fernando; solo Manager y Admin pueden eliminar.

**User Stories:**

**US-2.1.1:** Como Fernando (Developer), quiero tener acceso operativo sin permisos de administración para trabajar día a día sin poder romper configuración que no me corresponde.
- AC3
- AC4

---

## Requisitos no funcionales globales

| ID ref | Requisito | Criterio medible |
|---|---|---|
| NFR-1 | Toda acción de crear/editar/eliminar valida el rol del usuario en el servidor, no solo en la UI | Un test de integración por rol confirma que una llamada directa a Convex con rol insuficiente falla, incluso si la UI nunca hubiera mostrado el botón |
| NFR-2 | Tiempo de respuesta de consultas del catálogo | Consultar la lista o el detalle de un recurso responde en menos de 10 segundos end-to-end (métrica de éxito de la Vision) |
| NFR-3 | Ningún campo del sistema está diseñado para almacenar contraseñas, tokens o secretos reales | Revisión del schema de `02-ARCHITECTURE.md` sección 4 confirma que ningún campo de `dominios`/`cuentasProveedores`/`servidores` tiene ese propósito |

## Resumen cuantitativo

| Capability | Features | User Stories | ACs |
|---|---|---|---|
| C-1: Catálogo de Recursos Fase 1 | 4 | 7 | 25 |
| C-2: Control de Acceso por Rol | 1 | 1 | 5 |
| **Total** | **5** | **8** | **30** |

## Changelog

- v1 (2026-08-03): Borrador inicial de Requirements para Fase 1 (Dominios, Cuentas de Proveedores, Servidores, sus relaciones y control de acceso por rol), derivado de 01-VISION.md (`approved`). 3 preguntas abiertas marcadas ❓, coordinadas con las de `02-ARCHITECTURE.md`, pendientes de confirmación con Laly antes de pasar a `approved`.
- v1 (2026-08-03): Resueltas 3 de las 5 preguntas abiertas: trazabilidad básica al eliminar un dominio (F-1.1 AC7), validación de secretos limitada a guía visual (F-1.2 AC2), y agregado AC8 a F-1.1 (unicidad de nombre de dominio). Expandidas las descripciones de F-1.3, F-1.4 y F-2.1 a 2-3 oraciones. Permisos de Developer parcialmente resueltos: confirmado que edita recursos existentes (F-2.1 AC5, F-2.1 descripción); que también cree recursos nuevos queda como propuesta pendiente de confirmación explícita con Fernando, igual que el umbral de 30 días en F-1.1 AC2.
- v1 (2026-08-03): Confirmadas por Fernando las 2 preguntas que quedaban abiertas: Developer puede crear recursos (F-1.1/F-1.2/F-1.3 AC1 actualizados, F-2.1 AC5 y descripción cerrados) al mismo nivel que Manager salvo eliminar; umbral de 30 días para "por vencer" confirmado (F-1.1 AC2). 0 de 5 preguntas abiertas — sin bloqueos pendientes para pasar a `approved`.
- v1 (2026-08-03): Status cambia de `draft` a `approved`. Aprobado por Laly, mismo criterio de aprobación que `01-VISION.md` y `02-ARCHITECTURE.md`.
- v2 (2026-08-04): Versión incrementada de 1 a 2 (cambio sustantivo posterior a `approved`, CONVENTIONS.md §7). Gap de trazabilidad detectado al revisar NF-003: ese spec exige `SecretosWarning.tsx` en los 3 formularios (FE-004/005/006, ver su sección "Impacto"), pero solo F-1.2 AC2 respaldaba ese requisito con un AC — F-1.1 y F-1.3 no tenían el AC equivalente pese a que el campo `notas` es texto libre en las 3 tablas y el riesgo es idéntico. Agregados F-1.1 AC9 y F-1.3 AC6 (mismo criterio que F-1.2 AC2) para que la advertencia visual en Dominios y Servidores tenga respaldo explícito, no implícito. Confirmados por Laly el 2026-08-04. Status se mantiene `approved` (no vuelve a `draft`; el cambio es aditivo, no invalida ACs existentes).
