# Architecture: InfraHub

> **ID:** ARCH-infrahub
> **Versión:** 2
> **Fecha:** 2026-08-03
> **Autor:** Laly (con asistencia de Claude Code)
> **Status:** approved
> **Padre:** V-infrahub

---

## Alcance de esta versión

Cubre únicamente lo necesario para **Fase 1** de la Vision: los recursos Dominios, Cuentas de Proveedores y Servidores, sus relaciones, y el control de acceso por rol. No incluye integraciones con APIs de proveedores (AWS, Cloudflare, GitHub API — Vision las pospone explícitamente), notificaciones (Resend, Fase 4), ni el modelo de datos de Aplicaciones/Repositorios/Ambientes (Fase 2).

## 1. Stack

| Capa | Tecnología | Por qué (para este producto) |
|---|---|---|
| Frontend | Next.js (App Router) + TypeScript | Ya decidido en la Vision; App Router + Server Components encaja con un catálogo mayormente de lectura con formularios puntuales de alta/edición. |
| Backend + DB | Convex | Reactividad en tiempo real: si Emilio reasigna un responsable, Rodrigo lo ve sin refrescar. Backend+DB+funciones en un solo sistema, sin infraestructura propia que mantener — alineado al principio "catálogo, no operación". |
| Auth y roles | Clerk | Los 4 roles (Admin/Manager/Developer/Viewer) ya existen como primitiva de Clerk; evita construir un sistema de permisos propio para Fase 1. |
| UI | Tailwind 4 + shadcn/ui | Componentes accesibles ya resueltos, alineado al principio "minimalista y rápido" (dar de alta un recurso debe tomar segundos). |
| Env vars | Doppler (dev/stg/prod) | Ya decidido en la Vision; separa secretos de proveedor por ambiente sin `.env` commiteados. |
| Deploy | Vercel | Integración nativa con Next.js; preview deploy automático por PR, útil para revisar cambios de UI del catálogo antes de mergear. |
| Repositorio | GitHub | Ya decidido en la Vision. |
| Notificaciones | Resend | **Fuera de alcance en Fase 1** — entra en Fase 4. |

## 2. Decisiones de Arquitectura (ADRs)

### AD-1: Convex como única fuente de datos, sin capa ORM adicional

- **Contexto:** el catálogo necesita reflejar cambios de estado (dueño, vencimiento) sin que el usuario tenga que refrescar, y el equipo es pequeño (Laly construye y mantiene sola en Fase 1).
- **Decisión:** usar las queries y mutations de Convex directamente contra el schema, sin ORM ni capa de abstracción intermedia.
- **Alternativas descartadas:** Postgres + Prisma — da más control de queries complejas, pero exige mantener infraestructura de base de datos propia, lo que va contra el principio "minimalista y rápido" para un equipo de una persona.
- **Consecuencias:** acoplamiento fuerte a Convex (migrar de proveedor sería costoso), a cambio de velocidad de desarrollo y reactividad gratis.

### AD-2: Roles de Clerk como única fuente de autorización en Fase 1

- **Contexto:** la Vision ya fija 4 roles (Admin, Manager, Developer, Viewer) sin mencionar necesidad de permisos granulares por recurso individual.
- **Decisión:** el rol de cada usuario vive en Clerk (organization role o metadata); Convex lo lee de la identidad autenticada en cada query/mutation, sin tabla de roles propia.
- **Alternativas descartadas:** tabla `roles`/`permisos` en Convex — más flexible a futuro (permisos por recurso individual), pero duplica lo que Clerk ya resuelve y no lo pide ningún AC de Fase 1.
- **Consecuencias:** cambiar el rol de alguien requiere el dashboard de Clerk (o una UI de administración que llame a su API) — no hay UI propia de gestión de roles hasta Fase 5+, como ya indica la Vision.

### AD-3: Captura manual de datos en Fase 1, sin integración con APIs de proveedores

- **Contexto:** el supuesto #2 de la Vision confirma que en Fase 1 los datos se actualizan manualmente, sin integración automática con AWS/GitHub todavía.
- **Decisión:** todos los campos de dominios, cuentas de proveedores y servidores (incluida fecha de vencimiento) se capturan por formulario. Ninguna sincronización automática con proveedores externos en esta fase.
- **Alternativas descartadas:** integrar la API de AWS o de registradores de dominio desde Fase 1 — la Vision lo pospone explícitamente y el supuesto #3 ya identifica el riesgo de carga manual.
- **Consecuencias:** los datos pueden desactualizarse si no se mantienen (riesgo ya registrado en la Vision); no hay verificación automática de que un campo como "fecha de vencimiento" siga siendo correcto.

### AD-4: Relaciones modeladas como referencias directas, no como tabla de relaciones genérica

- **Contexto:** la Vision pide relaciones first-class (dominio → servidor → proveedor → responsable), no datos sueltos.
- **Decisión:** cada entidad de Fase 1 tiene campos de referencia explícitos (`Dominio.cuentaProveedorId`, `Dominio.servidorId` opcional, `Servidor.cuentaProveedorId`, `responsableId` en las tres) en vez de una tabla polimórfica de relaciones.
- **Alternativas descartadas:** tabla genérica `relaciones` (origen, destino, tipo) — más flexible para la vista de grafo de Fase 3, pero over-engineering para solo 3 tipos de entidad en Fase 1.
- **Consecuencias:** cuando llegue Fase 3 (vista CMDB tipo grafo), probablemente se necesite una capa de agregación que lea estas referencias directas para construir el grafo, en vez de tenerlo ya modelado así.

## 3. Patrones y Convenciones

### 3.1 Estructura de proyecto

```
infrahub/
├── app/
│   ├── (auth)/                  # login/signup vía Clerk
│   ├── dominios/
│   │   ├── page.tsx             # lista
│   │   └── [id]/page.tsx        # detalle
│   ├── cuentas-proveedores/
│   │   ├── page.tsx
│   │   └── [id]/page.tsx
│   ├── servidores/
│   │   ├── page.tsx
│   │   └── [id]/page.tsx
│   └── layout.tsx
├── components/
│   ├── ui/                      # shadcn/ui, sin modificar a mano
│   └── recursos/                # componentes compartidos entre los 3 tipos de recurso
├── convex/
│   ├── schema.ts
│   ├── dominios.ts
│   ├── cuentasProveedores.ts
│   ├── servidores.ts
│   └── lib/
│       └── auth.ts              # helpers de rol compartidos por las funciones
├── lib/                          # utilidades de cliente (formateo de fechas, etc.)
├── docs/
│   ├── fractik/                  # framework, solo lectura
│   └── project/                  # documentos generados del proyecto
└── CLAUDE.md
```

### 3.2 Naming conventions

| Artefacto | Convención | Ejemplo |
|---|---|---|
| Archivos de componente | PascalCase | `ServidorTable.tsx` |
| Archivos de utilidad | camelCase | `formatFechaVencimiento.ts` |
| Funciones Convex (query/mutation) | camelCase, verbo primero | `listDominios`, `createServidor`, `assignResponsable` |
| Tablas Convex | camelCase, plural | `dominios`, `cuentasProveedores`, `servidores` |
| Variables y funciones TS | camelCase | `fechaVencimiento` |
| Componentes React | PascalCase | `DominioCard` |
| ENV vars (Doppler) | SCREAMING_SNAKE_CASE | `CONVEX_DEPLOY_KEY` |
| Branches | `tipo/slug` | `feature/dominios-crud`, `fix/fecha-vencimiento-timezone` |
| Commits | Conventional Commits | `feat(dominios): agregar estado calculado por vencimiento` |
| IDs de producto Fractik | según CONVENTIONS.md | `F-1.2`, `BE-004` |

### 3.3 Patrones de código

**Query Convex (lectura, con chequeo de identidad):**

```typescript
// convex/dominios.ts
export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError("No autenticado");
    return await ctx.db.query("dominios").collect();
  },
});
```

**Mutation Convex (escritura, con chequeo de rol):**

```typescript
// convex/dominios.ts
export const create = mutation({
  args: {
    nombre: v.string(),
    cuentaProveedorId: v.id("cuentasProveedores"),
    servidorId: v.optional(v.id("servidores")),
    fechaVencimiento: v.number(),
    autoRenovacion: v.boolean(),
    responsableId: v.string(),
  },
  handler: async (ctx, args) => {
    await requireRole(ctx, ["admin", "manager"]); // helper en convex/lib/auth.ts
    return await ctx.db.insert("dominios", { ...args, estado: computeEstado(args.fechaVencimiento) });
  },
});
```

**Componente + hook de datos (cliente):**

```tsx
// app/dominios/page.tsx
export default function DominiosPage() {
  const dominios = useQuery(api.dominios.list);
  if (dominios === undefined) return <SkeletonTable />;
  return <DominiosTable data={dominios} />;
}
```

El agente copia estos tres patrones para cada tipo de recurso (dominios, cuentasProveedores, servidores); no inventa una estructura distinta por recurso.

**Testing (`convex-test`):**

`vitest.config.mts` debe declarar `environment: "edge-runtime"`, no `"node"` (el default de Vitest) — `convex-test` lo requiere para simular el runtime de Convex correctamente (ver `convex/_generated/ai/guidelines.md`, sección "Testing guidelines"); además de la dependencia `@edge-runtime/vm`. Descubierto implementando DA-001 (2026-08-06): con `environment: "node"` los tests fallan. No es el default de ningún template de Vitest, así que cada spec nuevo que agregue su primer archivo de test lo hereda de esta config compartida, no lo redescubre.

### 3.4 Manejo de errores

- **Server (Convex):** las funciones lanzan `ConvexError` con un mensaje apto para mostrar al usuario (ej. "No puedes eliminar una cuenta de proveedor con recursos vinculados"). Nunca se lanza un error técnico crudo (stack trace, mensaje de driver) al cliente.
- **Client:** toda mutation se llama envuelta en `try/catch`; el error se muestra con el componente `toast` de shadcn/ui, nunca con `alert()` ni silenciosamente ignorado.
- **Logging:** en Fase 1, el log es el dashboard de Convex. Decisión: no se integra un servicio externo de logging/observabilidad (Sentry, Axiom, etc.) por ahora — el dashboard nativo de Convex alcanza para esta escala; se reconsidera si se vuelve un problema real.

### 3.5 Seguridad y auth

- Clerk protege todas las rutas vía middleware; un usuario no autenticado nunca ve una página del catálogo.
- Toda query y mutation de Convex valida rol e identidad **en el servidor**, nunca solo ocultando botones en la UI — un `curl` directo a Convex con un rol insuficiente debe fallar igual.
- Matriz de permisos (según sección Usuarios de la Vision):

| Acción | Admin | Manager | Developer | Viewer |
|---|---|---|---|---|
| Ver recursos | ✅ | ✅ | ✅ | ✅ |
| Editar un recurso existente | ✅ | ✅ | ✅ | ❌ |
| Crear un recurso nuevo | ✅ | ✅ | ✅ | ❌ |
| Eliminar un recurso | ✅ | ✅ | ❌ | ❌ |
| Gestión de usuarios/roles | ✅ | ❌ | ❌ | ❌ |

Fernando confirmó que Developer puede crear y editar recursos existentes y nuevos (dominios, cuentas de proveedores, servidores) — el mismo nivel que Manager en creación/edición. La única diferencia entre Developer y Manager es que Manager puede eliminar recursos y Developer no (ver fila "Eliminar un recurso" arriba).

- Nunca se debe: guardar credenciales o secretos reales en ningún campo (constraint explícito de la Vision); revelar en la UI o en un mensaje de error la existencia de un recurso a un rol que no debería verlo (no aplica multi-tenant en Fase 1, pero el principio de no-filtración se mantiene para futuros roles restringidos).

### 3.6 Logging y observabilidad

Fase 1: se depende del dashboard de Convex para ver logs de funciones y errores. No hay alerta proactiva de fallas ni servicio externo (decisión confirmada en 3.4). Se detecta que algo falló en producción revisando el dashboard de Convex o Vercel, no por un canal push — aceptable para el volumen de Fase 1 (decenas de recursos, uso de un puñado de personas).

## 4. Modelo de datos

**Entidades principales (Fase 1):**

```
cuentaProveedor ──┬── hospeda ──> servidor
                   └── registra ──> dominio

servidor <──(apunta a, opcional)── dominio

cuentaProveedor ──dueño──> responsable (usuario Clerk)
servidor        ──dueño──> responsable (usuario Clerk)
dominio          ──dueño──> responsable (usuario Clerk)
```

**Campos por entidad:**

- `cuentasProveedores`: `proveedor` (string, ej. "AWS", "Cloudflare", "GitHub"), `tipoProveedor` (enum: hosting | dominio | dns | email | cloud | otro), `responsableId` (string, Clerk user id), `emailCuenta` (string), `fechaRenovacion` (number, opcional), `notas` (string, opcional), `estado` (enum: activa | inactiva), `updatedBy` (string, Clerk user id), `updatedAt` (number, timestamp).
- `servidores`: `nombre` (string), `cuentaProveedorId` (id de `cuentasProveedores`), `ip` (string, opcional), `ambiente` (enum: dev | staging | prod), `responsableId` (string), `estado` (enum: activo | inactivo), `notas` (string, opcional), `updatedBy` (string, Clerk user id), `updatedAt` (number, timestamp).
- `dominios`: `nombre` (string, ej. "ejemplo.com"), `cuentaProveedorId` (id de `cuentasProveedores`, registrador), `servidorId` (id de `servidores`, opcional), `fechaVencimiento` (number, timestamp), `autoRenovacion` (boolean), `responsableId` (string), `estado` (enum: activo | por_vencer | vencido, calculado), `notas` (string, opcional), `updatedBy` (string, Clerk user id), `updatedAt` (number, timestamp).

**Reglas de integridad globales:**

- Toda entidad requiere `responsableId` no nulo — no puede guardarse sin dueño (principio "todo tiene dueño").
- No se puede eliminar una `cuentaProveedor` que tenga `servidores` o `dominios` con referencia activa a ella (se bloquea o se exige reasignar primero).
- `estado` de un dominio se calcula server-side a partir de `fechaVencimiento`, nunca se captura a mano.
- El campo `nombre` de `dominios` es único en el catálogo — un intento de crear un dominio duplicado se rechaza.
- Toda mutation de escritura (crear, editar, eliminar) actualiza `updatedBy` y `updatedAt` en la entidad afectada — trazabilidad básica; el Audit Log completo (historial de cambios, quién vio qué) se pospone a Fase 5.

## 5. Integraciones

Fase 1 no tiene integraciones de datos con proveedores externos (ver AD-3). Las únicas dependencias externas son de plataforma, no de catálogo:

| Sistema | Propósito | Conexión | Si falla |
|---|---|---|---|
| Clerk | Autenticación y roles | SDK de Next.js + middleware | Nadie puede iniciar sesión ni usar el catálogo — hard dependency, sin degradación posible. |
| Vercel | Hosting y deploy | Integración GitHub → build automático | El sitio deja de estar disponible o de desplegar cambios nuevos; no afecta datos (viven en Convex). |
| Doppler | Inyección de env vars por ambiente | Build-time / runtime según config | Sin las env vars correctas, el build falla o la app no puede conectar a Convex/Clerk — hard dependency en deploy. |

## 6. Ambientes y Deploy

### 6.1 Ambientes

| Ambiente | Branch | URL | Backend | Datos |
|---|---|---|---|---|
| Development | `feature/*` (local) | preview Vercel por PR | Convex dev deployment | Datos de prueba, no reales |
| Staging | `staging` | URL de staging en Vercel | Convex dev deployment (comparte deployment con Development) | Datos de prueba, compartidos con dev |
| Production | `main` | dominio de producción (por definir al momento del deploy) | Convex prod deployment | Datos reales |

Decisión: 2 deployments de Convex (dev y prod) para 3 ambientes de uso (dev/stg/prod) — staging comparte el deployment de dev en vez de tener uno propio, mismo patrón usado en el proyecto todo-list.

### 6.2 CI/CD

Vercel despliega automáticamente un preview por cada PR y la versión de producción al mergear a `main`. Antes de mergear, corre en CI (GitHub Actions) `tsc` (typecheck), `eslint` (lint) y `vitest` (tests) como gate de merge obligatorio — workflow en `.github/workflows/ci.yml`.

### 6.3 Branch strategy

- `main`: protegida, representa producción. Sin push directo (ya reflejado en `.claude/settings.local.json`, que niega `git push` sin confirmación).
- `feature/*`, `fix/*`: ramas de trabajo, una por feature o corrección.
- Merge a `main` vía Pull Request, no vía push directo ni merge local (`git merge`/`git checkout` de ramas ajenas también están denegados por defecto en la configuración local del proyecto).

## 7. CLAUDE.md derivado

Este documento genera la sección operativa del `CLAUDE.md` del repo: stack y versiones (sección 1), estructura de directorios (3.1), naming conventions (3.2), patrones de código canónicos (3.3), manejo de errores (3.4) y reglas de seguridad (3.5). Se regenera cada vez que esta sección 3 cambia. Ver `CLAUDE.md` en el root del repo para la versión vigente.

## Changelog

- v1 (2026-08-03): Borrador inicial de Architecture para Fase 1 (Dominios, Cuentas de Proveedores, Servidores), derivado de 01-VISION.md (`approved`). Incluye 4 ADRs y 4 preguntas abiertas marcadas ❓ pendientes de confirmación con Laly antes de pasar a `approved`.
- v1 (2026-08-03): Resueltas 4 de las 5 preguntas abiertas: trazabilidad básica (`updatedBy`/`updatedAt`) agregada al modelo de datos, unicidad de `nombre` en dominios confirmada, ambientes definidos (2 deployments Convex para 3 ambientes, staging comparte deployment de dev, mismo patrón que todo-list), y CI/CD con GitHub Actions (tsc/eslint/vitest) como gate de merge. Sobre permisos de Developer: Fernando confirmó que edita recursos existentes (matriz 3.5 actualizada); que también pueda crear recursos nuevos es una propuesta separada, no confirmada — pendiente de que Laly lo resuelva explícitamente con Fernando.
- v1 (2026-08-03): Confirmadas por Fernando las 2 preguntas que quedaban abiertas: Developer puede crear y editar recursos, mismo nivel que Manager salvo eliminar (matriz 3.5 sin ❓ restante). 0 de 5 preguntas abiertas — sin bloqueos pendientes para pasar a `approved`.
- v1 (2026-08-03): Status cambia de `draft` a `approved`. Aprobado por Laly, responsable de definir y avanzar el proyecto — mismo criterio de aprobación que `01-VISION.md`, sin gate formal de Fernando.
- v2 (2026-08-07): Migrado a 3.3 el gotcha de `convex-test`/`edge-runtime` descubierto implementando DA-001 (2026-08-06, ver log de esa fecha en `08-IMPLEMENTATION-PLAN.md`): quedaba solo como comentario en `vitest.config.mts`, no documentado como decisión no obvia pese a que la sección 7/`CLAUDE.md` lo espera ahí. Pendiente anotado explícitamente al cierre de esa sesión, resuelto en esta. `CLAUDE.md` regenerado en el mismo paso (sección 3.3, CONVENTIONS.md §7).
