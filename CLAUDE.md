# CLAUDE.md

> Derivado de `docs/project/02-ARCHITECTURE.md` sección 7. Se regenera cuando cambia la sección 3 de ese documento — no editar las convenciones aquí directamente, edítalas en el Architecture y regenera.

## Stack (Fase 1)

Next.js (App Router) + TypeScript, Convex (backend/DB), Clerk (auth, roles: Admin/Manager/Developer/Viewer), Tailwind 4 + shadcn/ui, Doppler (env vars: dev/stg/prod), Vercel (deploy), GitHub (repo).

**Nota:** el proyecto aún no tiene scaffold (`package.json` no existe todavía). Los comandos de abajo son los que aplican una vez inicializado.

## Comandos

- Instalar dependencias: `npm install`
- Typecheck: `npx tsc --noEmit`
- Lint: `npx eslint .`
- Tests (una corrida, como en CI): `npx vitest run`
- Tests en modo watch (desarrollo local): `npx vitest`
- Un solo archivo de test: `npx vitest run ruta/al/archivo.test.ts`

Estos cuatro (`tsc --noEmit`, `eslint .`, `vitest run`) son el gate de merge obligatorio en CI (`.github/workflows/ci.yml`).

## Estructura de directorios

```
infrahub/
├── app/
│   ├── (auth)/                  # login/signup vía Clerk
│   ├── dominios/
│   ├── cuentas-proveedores/
│   └── servidores/
├── components/
│   ├── ui/                      # shadcn/ui, sin modificar a mano
│   └── recursos/                # componentes compartidos entre tipos de recurso
├── convex/
│   ├── schema.ts
│   ├── dominios.ts
│   ├── cuentasProveedores.ts
│   ├── servidores.ts
│   └── lib/auth.ts              # helpers de rol compartidos
├── lib/
└── docs/
    ├── fractik/                  # framework, solo lectura
    └── project/                  # documentos generados del proyecto
```

## Naming conventions

| Artefacto | Convención | Ejemplo |
|---|---|---|
| Archivos de componente | PascalCase | `ServidorTable.tsx` |
| Archivos de utilidad | camelCase | `formatFechaVencimiento.ts` |
| Funciones Convex | camelCase, verbo primero | `listDominios`, `createServidor` |
| Tablas Convex | camelCase, plural | `dominios`, `cuentasProveedores`, `servidores` |
| Componentes React | PascalCase | `DominioCard` |
| ENV vars (Doppler) | SCREAMING_SNAKE_CASE | `CONVEX_DEPLOY_KEY` |
| Branches | `tipo/slug` | `feature/dominios-crud` |
| Commits | Conventional Commits | `feat(dominios): agregar estado calculado por vencimiento` |

## Patrones de código

Toda query/mutation de Convex valida identidad y rol en el servidor antes de leer o escribir — nunca solo se oculta un botón en la UI. Ejemplos canónicos (query, mutation con chequeo de rol, componente que consume una query) en `docs/project/02-ARCHITECTURE.md` sección 3.3 — cópialos, no inventes una estructura distinta por recurso.

**Testing (`convex-test`):** `vitest.config.mts` usa `environment: "edge-runtime"`, no `"node"` — `convex-test` lo requiere (detalle en `docs/project/02-ARCHITECTURE.md` sección 3.3).

## Manejo de errores

- Server (Convex): lanzar `ConvexError` con mensaje apto para el usuario, nunca un stack trace crudo.
- Client: toda mutation envuelta en `try/catch`, error mostrado con `toast` de shadcn/ui.

## Reglas duras

- Ningún campo de `dominios`, `cuentasProveedores` o `servidores` almacena contraseñas, tokens o secretos reales — solo metadata administrativa.
- Ninguna entidad puede guardarse sin `responsableId` (principio "todo tiene dueño").
- No se elimina una `cuentaProveedor` con `servidores` o `dominios` vinculados activamente.
- El campo `nombre` de `dominios` es único en el catálogo.
- Toda mutation de escritura actualiza `updatedBy`/`updatedAt` en la entidad afectada.
- Sin push directo a `main`; merge vía Pull Request.

## Arquitectura y modelo de datos

> Resumen de contexto que requiere cruzar varios documentos de `docs/project/` para reconstruir. A diferencia de las secciones de arriba, esto **no** se regenera automáticamente desde `02-ARCHITECTURE.md` §7 — si el modelo de datos o las ADRs cambian, actualiza esta sección a mano junto con el documento fuente.

**Relaciones entre entidades (Fase 1):**

```
cuentaProveedor ──┬── hospeda ──> servidor
                   └── registra ──> dominio

servidor <──(apunta a, opcional)── dominio

cuentaProveedor ──dueño──> responsable (usuario Clerk)
servidor        ──dueño──> responsable (usuario Clerk)
dominio          ──dueño──> responsable (usuario Clerk)
```

Cada entidad se modela con campos de referencia directos (`Dominio.cuentaProveedorId`, `Dominio.servidorId` opcional, `Servidor.cuentaProveedorId`) en vez de una tabla polimórfica de relaciones — decisión deliberada (AD-4) para no sobre-diseñar con solo 3 tipos de entidad; la vista de grafo de Fase 3 probablemente necesite una capa de agregación sobre estas referencias.

**Decisiones de arquitectura no obvias (ver ADRs completas en `docs/project/02-ARCHITECTURE.md` §2):**

- **Convex sin ORM (AD-1):** queries/mutations van directo contra el schema, sin capa de abstracción intermedia — implica acoplamiento fuerte a Convex, a cambio de reactividad y velocidad para un equipo de una persona.
- **Clerk como única fuente de autorización (AD-2):** el rol vive en Clerk (org role/metadata), no en una tabla `roles` propia. Cambiar el rol de alguien requiere el dashboard de Clerk — no hay UI propia de gestión de roles hasta Fase 5+.
- **Captura manual, sin integraciones de proveedor (AD-3):** en Fase 1 no hay sync automático con AWS/GitHub/etc.; todos los campos (incluida `fechaVencimiento`) se llenan a mano y pueden desactualizarse.

**Matriz de permisos** (validada en servidor en cada query/mutation, nunca solo ocultando UI):

| Acción | Admin | Manager | Developer | Viewer |
|---|---|---|---|---|
| Ver recursos | ✅ | ✅ | ✅ | ✅ |
| Crear / editar un recurso | ✅ | ✅ | ✅ | ❌ |
| Eliminar un recurso | ✅ | ✅ | ❌ | ❌ |
| Gestión de usuarios/roles | ✅ | ❌ | ❌ | ❌ |

**Ambientes:** 3 ambientes de uso (dev/staging/prod) sobre solo 2 Convex deployments — staging comparte el deployment de dev en vez de tener uno propio (mismo patrón que el proyecto todo-list). `main` es la única rama protegida; deploy a producción es automático vía Vercel al mergear. Detalle completo en `02-ARCHITECTURE.md` §6.

**Estado del proyecto:** Fase 1 aún no tiene scaffold ni specs individuales generados (`docs/project/05-specs/` no existe todavía) — `04-SPEC-INVENTORY.md` está `approved` con 16 specs planeados (3 DA, 3 BE, 7 FE, 3 NF) pero ninguno escrito. Antes de implementar código, sigue el protocolo de `docs/fractik/AGENT.md` para saber qué documento generar a continuación.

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

<!-- convex-ai-start -->

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read
`convex/_generated/ai/guidelines.md` first** for important guidelines on
how to correctly use Convex APIs and patterns. The file contains rules that
override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running
`npx convex ai-files install`.

<!-- convex-ai-end -->
