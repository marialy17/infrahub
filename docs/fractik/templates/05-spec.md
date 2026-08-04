# Fractik Template 05: Spec (por tipo)

> **Nivel:** 05 de 08
> **Responde:** ¿Cómo se implementa cada pieza?
> **Responsable:** agente de AI genera, humano revisa y aprueba
> **Input requerido:** 04-SPEC-INVENTORY en `approved` y las secciones de patrones del 02-ARCHITECTURE
> **Output:** un archivo por spec en `docs/project/05-specs/{ID}-{slug}.md`
> **Ejemplo completo:** `examples/05-spec.md`

El tipo de spec determina qué template usar. Los cuatro comparten cabecera y cierre; cambian las secciones del cuerpo.

| Tipo | Prefijo | Cuándo usar |
|---|---|---|
| Non-functional | NF- | Performance, seguridad, accesibilidad, multi-tenancy, infraestructura |
| Backend | BE- | Lógica de negocio, queries, mutations, endpoints, validaciones server-side |
| Frontend | FE- | Componentes UI, rutas, interacciones, layout, responsive |
| Data | DA- | Tablas, schemas, índices, relaciones, integridad |

---

## Cabecera común (todos los tipos)

```markdown
# {TIPO}-{nnn}: {Título}

> **Tipo:** Non-functional | Backend | Frontend | Data
> **Feature:** F-{c}.{n} ({nombre})
> **ACs cubiertos:** {lista}
> **Status:** draft | reviewed | approved | implemented
> **Dependencias:** {specs que deben estar implemented antes, o "Ninguna"}
> **Architecture ref:** ARCH-{slug} sección {n} {si aplica}
```

## Cierre común (todos los tipos)

```markdown
## Contexto para el agente

{Qué debe leer el agente además de este spec: secciones específicas del
Architecture, specs de dependencia, decisiones AD-{n} relevantes.
Mantenerlo mínimo: solo lo necesario para implementar sin preguntar.}

## Definition of Done

- [ ] {condición verificable 1, ej. "mutations validan orgId"}
- [ ] {condición verificable 2}
- [ ] Tests de este spec en passing (ver docs/project/07-tests/{ID}.md)
- [ ] Status actualizado en 04-SPEC-INVENTORY y log en 08

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-{ID}-U01 | {título} | U | happy/error/edge |
```

---

## Template NF: Non-functional Spec

```markdown
{cabecera común}

## Requisito

{Qué propiedad no-funcional debe cumplir el sistema. Una oración.}

## Criterio de cumplimiento

{Cómo se mide. Métrica concreta, threshold. "Rápido" no; "p95 < 200ms" sí.}

## Implementación

{Cómo se logra técnicamente. Patrón, helper, configuración.}

## Impacto

{Qué specs BE/FE/DA deben cumplir con esto. Este spec actúa como regla
transversal para ellos.}

## Verificación

{Cómo se valida: tipo de test, herramienta, frecuencia.}

{cierre común}
```

## Template BE: Backend Spec

```markdown
{cabecera común}

## Qué hace

{Lógica de negocio. 2-3 oraciones.}

## Qué NO hace

{Límites explícitos: qué queda fuera y en qué spec vive.}

## Functions

### {nombre de la function}

```typescript
// Signature completa: args con tipos, retorno, validaciones.
// Seguir el patrón canónico de ARCH sección 3.3.
```

## Endpoints (si aplica)

| Método | Ruta | Auth | Descripción |
|---|---|---|---|

## Reglas de negocio

{Validaciones, constraints, casos límite. Numeradas para que los tests
puedan referenciarlas: RN1, RN2...}

## Manejo de errores

{Qué errores lanza, con qué mensaje, y qué NO debe revelar.}

{cierre común}
```

## Template FE: Frontend Spec

```markdown
{cabecera común}

## Qué muestra

{Qué ve el usuario. 2-3 oraciones.}

## Rutas

| Ruta | Componente | Descripción |
|---|---|---|

## Componentes

```
src/components/{área}/
  {archivo}.tsx  → {responsabilidad}
```

## Wireframe

{ASCII wireframe del layout. Suficiente para que el agente no invente
la disposición.}

## Comportamiento

{Interacciones y los 4 estados obligatorios: loading, empty, error,
populated. Qué pasa en cada acción del usuario.}

## Responsive

{Cambios en mobile vs desktop, breakpoints.}

## Accesibilidad

{Navegación por teclado, focus, labels, contraste. Lo específico de este
componente; lo global vive en specs NF.}

## Paquetes (si aplica)

{Librerías adicionales a instalar, con versión.}

{cierre común}
```

## Template DA: Data Spec

```markdown
{cabecera común}

## Tabla

{Nombre y propósito. Una tabla por spec DA, salvo tablas triviales
fuertemente acopladas.}

## Schema

```typescript
{definición completa con validators e índices, siguiendo el patrón
del stack (ej. defineTable en Convex, schema de Prisma, etc.)}
```

## Campos

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|

## Índices

| Nombre | Campos | Uso (qué query lo necesita) |
|---|---|---|

## Relaciones

{Con qué tablas y cardinalidad (1:N, N:M). Qué pasa al borrar el padre.}

## Reglas de integridad

{Constraints, cascades, unicidad, defaults, y quién las hace cumplir
(la DB o la capa de aplicación).}

## Migración (si aplica)

{Si la tabla ya existe en producción: pasos de migración y rollback.}

{cierre común}
```

---

## Guía de llenado

- **Un spec = una sesión de agente.** Si al escribirlo necesitas "y además", son dos specs.
- **Copiar patrones, no inventarlos:** los snippets deben seguir los canónicos del Architecture 3.3. Si el patrón no existe ahí, primero se agrega al Architecture.
- **"Qué NO hace" es obligatorio en BE:** es la sección que evita que el agente implemente de más.
- **La sección "Contexto para el agente"** define el paquete de contexto del work unit; sin ella, el despachador tiene que adivinar qué cargar.

## Checklist de completitud (por tipo)

### Todos
- [ ] Cabecera con feature, ACs, dependencias y status
- [ ] Contexto para el agente (referencias mínimas)
- [ ] Definition of Done verificable
- [ ] Tabla de tests asociados (puede llenarse al crear el nivel 07)

### NF
- [ ] Requisito claro y criterio con threshold concreto
- [ ] Implementación técnica definida
- [ ] Impacto en otros specs listado

### BE
- [ ] Functions con signatures completas
- [ ] "Qué NO hace" explícito
- [ ] Reglas de negocio numeradas
- [ ] Manejo de errores (incluyendo qué no revelar)

### FE
- [ ] Wireframe ASCII
- [ ] Componentes con estructura de archivos
- [ ] Los 4 estados: loading, empty, error, populated
- [ ] Responsive y accesibilidad

### DA
- [ ] Schema con validators e índices
- [ ] Campos con tipo y descripción
- [ ] Relaciones con cardinalidad y comportamiento al borrar
- [ ] Reglas de integridad con responsable (DB vs app)
