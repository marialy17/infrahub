# Ejemplo Nivel 05: Specs (proyecto Fractik)

> Documento de ejemplo del framework. Muestra el template `05-spec.md` resuelto: un spec Backend completo (BE-007) y versiones compactas de los otros tres tipos. En un proyecto real cada spec es un archivo individual en `docs/project/05-specs/`, ej. `docs/project/05-specs/BE-007-crud-mutations-specs.md`.

---

## Ejemplo completo tipo BE

# BE-007: CRUD mutations specs

> **Tipo:** Backend
> **Feature:** F-2.4 (CRUD de Specs)
> **ACs cubiertos:** AC1, AC2, AC3, AC8, AC9
> **Status:** approved
> **Dependencias:** DA-004 (Schema de specs), NF-002 (Multi-tenancy por orgId)
> **Architecture ref:** ARCH-fractik sección 3.3 (patrones de mutation), 3.5 (seguridad)

## Qué hace

Mutations de Convex para el ciclo de vida de specs: crear, editar contenido y metadatos, cambiar status y eliminar con cascade de sus test cases. Toda operación valida pertenencia a la organización activa.

## Qué NO hace

- No renderiza markdown ni maneja UI de edición (eso es FE-009)
- No computa readiness ni gaps (eso es BE-009 y BE-011)
- No expone endpoints HTTP (eso es BE-012; estas mutations son la lógica que BE-012 reutiliza)

## Functions

### specs.create

```typescript
export const create = mutation({
  args: {
    featureId: v.id("features"),
    title: v.string(),
    content: v.optional(v.string()),
    technicalNotes: v.optional(v.string()),
    constraints: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // 1. getAuthUser(ctx) → orgId, userId
    // 2. Validar feature existe y feature.orgId === orgId (si no: "Not found")
    // 3. Validar title no vacío (RN1)
    // 4. Insert con status "draft", createdBy, createdAt, updatedAt
  },
});
```

### specs.update

```typescript
// args: specId + campos opcionales (title, content, technicalNotes, constraints)
// Validar spec existe y orgId coincide; title no vacío si viene; updatedAt = now
```

### specs.updateStatus

```typescript
// args: specId, status (union de literales del ciclo draft→implemented + deprecated)
// Validar transición legal (RN3); updatedAt = now
```

### specs.remove

```typescript
// args: specId
// Validar orgId; borrar en cascade todos los testCases con by_spec (RN4); luego el spec
```

## Reglas de negocio

- RN1: `title` es requerido y no puede ser vacío ni solo espacios.
- RN2: el status inicial de todo spec es `draft`.
- RN3: transiciones de status válidas: draft→reviewed→approved→implemented; `deprecated` desde cualquiera. No se permite saltar hacia adelante (draft→approved) ni regresar a `draft`.
- RN4: eliminar un spec elimina sus test cases (cascade); la UI debe pedir confirmación cuando existen (AC8).
- RN5: un feature puede tener N specs (AC9); no hay límite impuesto en backend.

## Manejo de errores

- Sin session: throw "Not authenticated".
- Spec o feature de otra org: throw "Not found" (nunca "Unauthorized"; no revelar existencia).
- Title vacío: throw "Title is required".
- Transición ilegal de status: throw "Invalid status transition".

## Contexto para el agente

- DA-004 (schema de la tabla `specs`: campos e índices)
- ARCH-fractik sección 3.3 (patrón canónico de mutation con getAuthUser)
- ARCH-fractik sección 3.5 (regla "Not found" para cross-org)

## Definition of Done

- [ ] Las 4 mutations implementadas en `convex/specs.ts` siguiendo el patrón canónico
- [ ] RN1-RN5 con validación server-side
- [ ] Cross-org retorna "Not found" en las 4 mutations
- [ ] Tests de este spec en passing (docs/project/07-tests/BE-007.md)
- [ ] Status actualizado en 04-SPEC-INVENTORY y log en 08

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-BE007-I01 | Crear spec con campos válidos | I | happy |
| T-BE007-I02 | Cambiar status de spec | I | happy |
| T-BE007-I03 | Crear spec sin título | I | error |
| T-BE007-I04 | Eliminar spec con cascade | I | happy |
| T-BE007-U01 | Cross-org denegado en mutations | U | edge |

---

## Ejemplo compacto tipo NF

# NF-002: Multi-tenancy por orgId

> **Tipo:** Non-functional | **Feature:** F-10.2 | **ACs:** AC1-AC5 | **Status:** approved | **Architecture ref:** ARCH-fractik AD-4, sección 3.5

- **Requisito:** todo dato del sistema aislado por organización.
- **Criterio de cumplimiento:** 100% de queries y mutations validan orgId; todo acceso cross-org retorna "Not found".
- **Implementación:** campo `orgId` en todas las tablas, helper `getAuthUser()`, filtrado post-fetch, índice `by_org`.
- **Impacto:** todos los specs BE-* y DA-* deben cumplir este patrón.
- **Verificación:** unit test cross-org obligatorio en cada spec BE.

## Ejemplo compacto tipo FE

# FE-009: Spec editor (markdown + preview)

> **Tipo:** Frontend | **Feature:** F-2.4 | **ACs:** AC4-AC7 | **Status:** draft | **Dependencias:** BE-007

- **Componentes:** `spec-card.tsx`, `spec-editor.tsx`, `spec-status-badge.tsx`, `spec-form.tsx` en `src/components/app/specs/`
- **Wireframe:** card colapsable → expandida con preview renderizado → modo edit con textarea.
- **Comportamiento:** toggle edit/preview sin perder contenido; status dropdown en el badge; estados loading (skeleton), empty ("No hay specs aún"), error (toast).
- **Responsive:** misma estructura en mobile, textarea con height reducido.
- **Paquetes:** react-markdown + remark-gfm + rehype-highlight.

## Ejemplo compacto tipo DA

# DA-004: Schema de specs

> **Tipo:** Data | **Feature:** F-2.4 | **ACs:** AC1-AC3 | **Status:** approved

- **Tabla:** `specs`, especificaciones técnicas vinculadas a features.
- **Campos:** 11, incluyendo `orgId`, `featureId`, `title`, `content` (markdown), `status`, timestamps.
- **Índices:** `by_feature` (listar specs de un feature), `by_org` (aislamiento multi-tenant).
- **Relaciones:** pertenece a `features` (N:1); tiene `testCases` (1:N).
- **Integridad:** title no vacío, status default "draft", cascade delete de testCases al eliminar.
