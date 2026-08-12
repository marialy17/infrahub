# Test Inventory: InfraHub

> **ID:** TESTS-infrahub
> **Versión:** 1
> **Fecha:** 2026-08-04
> **Autor:** Claude Code (a partir de `04-SPEC-INVENTORY.md` y los 15 specs de nivel 05 en `approved`)
> **Status:** approved
> **Padre:** SPECS-infrahub

---

## Tipos de Test

| Tipo | Letra | Cuándo usar | Velocidad | Herramienta en este proyecto |
|---|---|---|---|---|
| Unit | U | Lógica aislada, un validator de schema, un helper puro (`computeEstado`) | ms | Vitest |
| Integration | I | Flujo que cruza capas (mutation/query de Convex → DB), incluye RBAC | segundos | Vitest + `convex-test` |
| E2E | E | Flujo completo en browser real | seg-min | Playwright |
| Manual | M | Validación visual, UX subjetiva, cross-browser | minutos | humano |

## Convención de IDs

```
T-{SPECID}-{TIPO}{nn}

  SPECID = ID del spec padre sin guion interno (BE001, FE004, DA003)
  TIPO   = U | I | E | M
  nn     = secuencia dentro del tipo (01, 02...)
```

## Alcance de este inventario

Cubre los **16 specs de nivel 05, todos en `approved`**: NF-001, NF-002, NF-003, DA-001, DA-002, DA-003, BE-001, BE-002, BE-003, FE-001 a FE-007. NF-002 se incorporó el 2026-08-04 tras su aprobación explícita (antes había quedado fuera de la v1 de este inventario por seguir en `draft` — ver "Changelog").

## Matriz de trazabilidad

| Test ID | Título | Tipo | Spec | Categoría | Status |
|---|---|---|---|---|---|
| T-NF001-I01 | Sin sesión intenta ver cualquier página del catálogo → rechaza, redirige a login | I | NF-001 | error | passing |
| T-NF001-I02 | Viewer intenta crear un recurso → rechaza | I | NF-001 | error | passing |
| T-NF001-I03 | Viewer intenta editar un recurso existente → rechaza | I | NF-001 | error | passing |
| T-NF001-I04 | Viewer intenta eliminar un recurso → rechaza | I | NF-001 | error | passing |
| T-NF001-I05 | Developer intenta crear un recurso nuevo → permite | I | NF-001 | happy | passing |
| T-NF001-I06 | Developer intenta editar un recurso existente → permite | I | NF-001 | happy | passing |
| T-NF001-I07 | Developer intenta eliminar un recurso → rechaza | I | NF-001 | error | passing |
| T-NF001-I08 | Manager intenta eliminar un recurso → permite | I | NF-001 | happy | passing |
| T-NF001-I09 | Manager intenta gestionar usuarios/roles de otros → rechaza | I | NF-001 | error | passing |
| T-NF001-I10 | Admin crea, edita y elimina cualquier recurso → permite los 3 casos | I | NF-001 | happy | passing |
| T-NF001-I11 | Cualquier rol autenticado consulta lista/detalle → permite en los 4 roles | I | NF-001 | happy | passing |
| T-NF001-I12 | Llamada directa a una mutation (sin UI) con rol sin permiso → rechaza igual que desde la UI | I | NF-001 | edge | passing |
| T-NF002-M01 | Cargar lista y detalle de cada recurso se siente instantáneo en desarrollo | M | NF-002 | happy | defined |
| T-NF003-M01 | Advertencia visible en los 3 formularios junto a los campos de texto libre | M | NF-003 | happy | defined |
| T-NF003-U01 | Ningún validator de `convex/schema.ts` usa un nombre de campo tipo password/token/apiKey | U | NF-003 | edge | defined |
| T-DA001-U01 | Insertar una cuenta con todos los campos requeridos | U | DA-001 | happy | passing |
| T-DA001-U02 | Insertar una cuenta con `tipoProveedor` fuera del enum falla la validación | U | DA-001 | error | passing |
| T-DA001-U03 | Índice `by_estado` retorna solo cuentas del estado consultado | U | DA-001 | edge | passing |
| T-DA002-U01 | Insertar un servidor con todos los campos requeridos | U | DA-002 | happy | passing |
| T-DA002-U02 | Insertar un servidor con `ambiente` fuera del enum falla la validación | U | DA-002 | error | passing |
| T-DA002-U03 | Índice `by_cuentaProveedor` retorna solo los servidores de esa cuenta | U | DA-002 | edge | passing |
| T-DA003-U01 | Insertar un dominio con todos los campos requeridos | U | DA-003 | happy | passing |
| T-DA003-U03 | Índice `by_nombre` encuentra un dominio existente por nombre exacto | U | DA-003 | edge | passing |
| T-BE001-I01 | Crear cuenta con campos válidos | I | BE-001 | happy | passing |
| T-BE001-I02 | Editar una cuenta existente | I | BE-001 | happy | passing |
| T-BE001-I03 | `get` retorna servidores y dominios vinculados | I | BE-001 | happy | passing |
| T-BE001-I04 | Crear cuenta sin `responsableId` falla | I | BE-001 | error | passing |
| T-BE001-I05 | Eliminar cuenta con servidores vinculados falla | I | BE-001 | edge | passing |
| T-BE001-I06 | Eliminar cuenta con dominios vinculados falla | I | BE-001 | edge | passing |
| T-BE001-I07 | Eliminar cuenta sin vínculos, permitida a Admin/Manager | I | BE-001 | happy | passing |
| T-BE001-I08 | Editar una cuenta con `proveedor` vacío falla | I | BE-001 | error | passing |
| T-BE002-I01 | Crear servidor con campos válidos | I | BE-002 | happy | passing |
| T-BE002-I02 | `get` retorna cuenta de proveedor y dominios vinculados | I | BE-002 | happy | passing |
| T-BE002-I03 | Crear servidor sin `cuentaProveedorId` válido falla | I | BE-002 | error | passing |
| T-BE002-I04 | Crear servidor sin `responsableId` falla | I | BE-002 | error | passing |
| T-BE002-I05 | Eliminar servidor con dominios vinculados desvincula esos dominios (`servidorId` → `undefined`) | I | BE-002 | edge | passing |
| T-BE002-I06 | Editar un servidor con `nombre` vacío falla | I | BE-002 | error | passing |
| T-BE002-I07 | Editar un servidor con `cuentaProveedorId` inexistente falla | I | BE-002 | error | passing |
| T-BE003-I01 | Crear dominio con campos válidos | I | BE-003 | happy | passing |
| T-BE003-I02 | `estado` calculado correctamente para fecha futura lejana | I | BE-003 | happy | passing |
| T-BE003-I03 | `estado` = `por_vencer` a 30 días o menos de vencer | I | BE-003 | edge | passing |
| T-BE003-I04 | `estado` = `vencido` con `fechaVencimiento` en el pasado | I | BE-003 | edge | passing |
| T-BE003-I05 | Crear dominio con nombre duplicado falla | I | BE-003 | error | passing |
| T-BE003-I06 | Crear dominio sin `responsableId` falla | I | BE-003 | error | passing |
| T-BE003-I07 | `get` retorna cuenta de proveedor y servidor vinculados | I | BE-003 | happy | passing |
| T-BE003-I08 | Eliminar dominio registra `updatedBy`/`updatedAt` antes de borrar | I | BE-003 | happy | passing |
| T-BE003-I09 | Editar un dominio sin cambiar `nombre` no falla por "nombre duplicado" | I | BE-003 | edge | passing |
| T-BE003-I10 | Editar el `nombre` de un dominio a uno ya usado por otro dominio falla | I | BE-003 | error | passing |
| T-BE003-I11 | Editar un dominio con `nombre` vacío falla | I | BE-003 | error | passing |
| T-BE003-I12 | Editar un dominio con `cuentaProveedorId` o `servidorId` inexistente falla | I | BE-003 | error | passing |
| T-BE003-I13 | Editar `fechaVencimiento` y luego leerlo (`get`) refleja el nuevo `estado`, sin que `update` haya escrito un campo `estado` | I | BE-003 | edge | passing |
| T-FE001-E01 | Cualquier rol autenticado ve la lista de dominios | E | FE-001 | happy | defined |
| T-FE001-E02 | Cualquier rol autenticado ve el detalle de un dominio | E | FE-001 | happy | defined |
| T-FE001-U01 | `EstadoBadge` muestra texto además de color para cada estado | U | FE-001 | edge | passing |
| T-FE001-M01 | Lista vacía muestra el mensaje de empty state | M | FE-001 | edge | defined |
| T-FE002-E01 | Cualquier rol autenticado ve la lista de cuentas | E | FE-002 | happy | defined |
| T-FE002-E02 | Cualquier rol autenticado ve el detalle de una cuenta | E | FE-002 | happy | defined |
| T-FE002-M01 | Lista vacía muestra el mensaje de empty state | M | FE-002 | edge | defined |
| T-FE003-E01 | Cualquier rol autenticado ve la lista de servidores | E | FE-003 | happy | defined |
| T-FE003-E02 | Cualquier rol autenticado ve el detalle de un servidor | E | FE-003 | happy | defined |
| T-FE003-M01 | Lista vacía muestra el mensaje de empty state | M | FE-003 | edge | defined |
| T-FE004-E01 | Admin/Manager/Developer crea una cuenta desde el formulario | E | FE-004 | happy | defined |
| T-FE004-E02 | Viewer no ve el botón "Nueva cuenta" | E | FE-004 | error | defined |
| T-FE004-U01 | Error del servidor se muestra con toast, no con alert | U | FE-004 | error | passing |
| T-FE004-M01 | Advertencia contra secretos visible junto a los campos de texto libre | M | FE-004 | edge | defined |
| T-FE004-M02 | `proveedor` o `emailCuenta` vacío (creación o edición) muestra el error del servidor vía toast | M | FE-004 | error | defined |
| T-FE005-E01 | Admin/Manager/Developer crea un servidor desde el formulario | E | FE-005 | happy | defined |
| T-FE005-E02 | Viewer no ve el botón "Nuevo servidor" | E | FE-005 | error | defined |
| T-FE005-M01 | Sin cuentas de proveedor registradas, el formulario avisa antes de permitir submit | M | FE-005 | edge | defined |
| T-FE005-M02 | `nombre` vacío (creación o edición) muestra el error del servidor vía toast | M | FE-005 | error | defined |
| T-FE006-E01 | Admin/Manager/Developer crea un dominio con servidor vinculado | E | FE-006 | happy | defined |
| T-FE006-E02 | Admin/Manager/Developer crea un dominio sin servidor vinculado | E | FE-006 | happy | defined |
| T-FE006-E03 | Viewer no ve el botón "Nuevo dominio" | E | FE-006 | error | defined |
| T-FE006-M01 | Nombre duplicado muestra el error del servidor vía toast | M | FE-006 | error | defined |
| T-FE006-M02 | Nombre vacío (creación o edición) muestra el error del servidor vía toast | M | FE-006 | error | defined |
| T-FE006-U01 | Capturar "2026-09-01" en el date picker produce timestamp de fin de día en zona local, no medianoche UTC | U | FE-006 | edge | passing |
| T-FE007-E01 | Desde un dominio, navegar a su cuenta de proveedor y servidor en un par de clics | E | FE-007 | happy | defined |
| T-FE007-E02 | Desde un servidor, ver cuenta de proveedor y dominios que apuntan a él | E | FE-007 | happy | defined |
| T-FE007-E03 | Desde una cuenta de proveedor, ver todos sus servidores y dominios vinculados | E | FE-007 | happy | defined |
| T-FE007-M01 | Servidor sin dominios vinculados muestra "Ninguno", no texto plano ni sección omitida | M | FE-007 | edge | defined |

## Cobertura por Spec

### NF-001: Autenticación y control de acceso por rol

| Test | Categoría | Status |
|---|---|---|
| T-NF001-I01 a I04, I07, I09 | error (6 combinaciones rol×acción rechazadas) | ✅ passing |
| T-NF001-I05, I06, I08, I10, I11 | happy (5 combinaciones permitidas) | ✅ passing |
| T-NF001-I12 | edge (bypass de UI, llamada directa) | ✅ passing |

**Cobertura:** ✅ Happy path | ✅ Error cases | ✅ Edge cases — spec crítico (auth), los 12 casos anticipados en `04-SPEC-INVENTORY.md` están todos presentes, ninguno colapsado.

### NF-002: Rendimiento de consultas del catálogo

| Test | Categoría | Status |
|---|---|---|
| T-NF002-M01 | happy (percepción de "instantáneo", sin N+1 en Network tab) | ⬜ defined |

**Cobertura:** ✅ Happy path | ⬜ Error cases (no aplica — NF-002 es observacional en Fase 1, no hay un "rechazo" que probar, ver "Verificación" del spec) | ⬜ Edge cases (mismo motivo — se reconsidera si el volumen crece más allá de "decenas", ahí sí se justificaría un caso de carga con más datos)

### NF-003: Prohibición de almacenamiento de secretos reales

| Test | Categoría | Status |
|---|---|---|
| T-NF003-M01 | happy (advertencia visible en los 3 forms) | ⬜ defined |
| T-NF003-U01 | edge (sin campos tipo password/token en el schema) | ⬜ defined |

**Cobertura:** ✅ Happy path | ⬜ Error cases (no aplica — NF-003 declara explícitamente que no hay validación automática de contenido, así que no existe un "rechazo" que probar) | ✅ Edge cases

### DA-001: Schema de `cuentasProveedores`

| Test | Categoría | Status |
|---|---|---|
| T-DA001-U01 | happy | ✅ passing |
| T-DA001-U02 | error | ✅ passing |
| T-DA001-U03 | edge | ✅ passing |

**Cobertura:** ✅ Happy path | ✅ Error cases | ✅ Edge cases

### DA-002: Schema de `servidores`

| Test | Categoría | Status |
|---|---|---|
| T-DA002-U01 | happy | ✅ passing |
| T-DA002-U02 | error | ✅ passing |
| T-DA002-U03 | edge | ✅ passing |

**Cobertura:** ✅ Happy path | ✅ Error cases | ✅ Edge cases

### DA-003: Schema de `dominios`

| Test | Categoría | Status |
|---|---|---|
| T-DA003-U01 | happy | ✅ passing |
| T-DA003-U03 | edge | ✅ passing |

**Cobertura:** ✅ Happy path | ⬜ Error cases (ver "Gaps" — no es una omisión, el único caso de error a nivel schema era el enum de `estado`, campo que ya no existe) | ✅ Edge cases

### BE-001: Backend de Cuentas de Proveedores

| Test | Categoría | Status |
|---|---|---|
| T-BE001-I01, I02, I03, I07 | happy | ✅ passing |
| T-BE001-I04, I08 | error | ✅ passing |
| T-BE001-I05, I06 | edge | ✅ passing |

**Cobertura:** ✅ Happy path | ✅ Error cases | ✅ Edge cases

### BE-002: Backend de Servidores

| Test | Categoría | Status |
|---|---|---|
| T-BE002-I01, I02 | happy | ✅ passing |
| T-BE002-I03, I04, I06, I07 | error | ✅ passing |
| T-BE002-I05 | edge | ✅ passing |

**Cobertura:** ✅ Happy path | ✅ Error cases | ✅ Edge cases

### BE-003: Backend de Dominios

| Test | Categoría | Status |
|---|---|---|
| T-BE003-I01, I02, I07, I08 | happy | ✅ passing |
| T-BE003-I05, I06, I10, I11, I12 | error | ✅ passing |
| T-BE003-I03, I04, I09, I13 | edge | ✅ passing |

**Cobertura:** ✅ Happy path | ✅ Error cases | ✅ Edge cases — el spec más probado de los 15 (13 tests), consistente con ser el más complejo en reglas de negocio (8 RN).

### FE-001: Lista y detalle de Dominios

| Test | Categoría | Status |
|---|---|---|
| T-FE001-E01, E02 | happy | ⬜ defined |
| T-FE001-U01 | edge | ✅ passing |
| T-FE001-M01 | edge | ⬜ defined |

**Cobertura:** ✅ Happy path | ⬜ Error cases (ver "Gaps") | ✅ Edge cases

### FE-002: Lista y detalle de Cuentas de Proveedores

| Test | Categoría | Status |
|---|---|---|
| T-FE002-E01, E02 | happy | ⬜ defined |
| T-FE002-M01 | edge | ⬜ defined |

**Cobertura:** ✅ Happy path | ⬜ Error cases (ver "Gaps") | ✅ Edge cases

### FE-003: Lista y detalle de Servidores

| Test | Categoría | Status |
|---|---|---|
| T-FE003-E01, E02 | happy | ⬜ defined |
| T-FE003-M01 | edge | ⬜ defined |

**Cobertura:** ✅ Happy path | ⬜ Error cases (ver "Gaps") | ✅ Edge cases

### FE-004: Formulario de alta/edición — Cuentas de Proveedores

| Test | Categoría | Status |
|---|---|---|
| T-FE004-E01 | happy | ⬜ defined |
| T-FE004-U01 | error | ✅ passing |
| T-FE004-E02, M02 | error | ⬜ defined |
| T-FE004-M01 | edge | ⬜ defined |

**Cobertura:** ✅ Happy path | ✅ Error cases | ✅ Edge cases

### FE-005: Formulario de alta/edición — Servidores

| Test | Categoría | Status |
|---|---|---|
| T-FE005-E01 | happy | ⬜ defined |
| T-FE005-E02, M02 | error | ⬜ defined |
| T-FE005-M01 | edge | ⬜ defined |

**Cobertura:** ✅ Happy path | ✅ Error cases | ✅ Edge cases

### FE-006: Formulario de alta/edición — Dominios

| Test | Categoría | Status |
|---|---|---|
| T-FE006-E01, E02 | happy | ⬜ defined |
| T-FE006-E03, M01, M02 | error | ⬜ defined |
| T-FE006-U01 | edge | ✅ passing |

**Cobertura:** ✅ Happy path | ✅ Error cases | ✅ Edge cases

### FE-007: Navegación cruzada entre recursos relacionados

| Test | Categoría | Status |
|---|---|---|
| T-FE007-E01, E02, E03 | happy | ⬜ defined |
| T-FE007-M01 | edge | ⬜ defined |

**Cobertura:** ✅ Happy path | ⬜ Error cases (ver "Gaps") | ✅ Edge cases

## Gaps

Sin specs sin cobertura: los 16 specs de nivel 05 `approved` tienen al menos 1 test. Quedan 2 huecos documentados (no omisiones silenciosas), ninguno bloqueante:

- **DA-003 sin error case a nivel unit.** No es una omisión: su único error case (`T-DA003-U02`, `estado` fuera del enum) se retiró junto con el campo `estado` (dejó de persistirse, ver el propio DA-003 "Reglas de integridad"). Los errores de negocio reales de dominios (nombre vacío, nombre duplicado, referencias inválidas) sí están cubiertos, pero a nivel integration en BE-003 (`T-BE003-I05, I06, I10, I11, I12`), que es la capa correcta para validarlos.
- **FE-001, FE-002, FE-003 y FE-007 sin test de error dedicado.** Los 4 son specs de solo lectura (listas/detalles/navegación) sin una mutation propia que pueda fallar por regla de negocio — su único error real (falla de query) ya está descrito en "Comportamiento" de cada spec (toast, patrón ARCH 3.4) pero no tiene un test dedicado en la matriz. Aceptado por ahora, mismo criterio que el ejemplo de Fractik para FE-009: no son specs "críticos" según la regla de distribución (auth/integridad/multi-tenancy/pagos — eso lo cubre NF-001), así que no es obligatorio. Si aparece un defecto real de manejo de error en estas vistas, se agrega el test entonces.

**Gap nuevo, no bloqueante, encontrado el 2026-08-12 (implementación de FE-001..006):** las 13 e2e (Playwright) y las 9 manual de Sprint 2 quedan `defined`, no `passing` — están escritas (`tests/e2e/fe-00{1..6}.spec.ts` para las e2e; las manual ya vivían en estos mismos archivos desde que se generaron los specs) pero ninguna se ejecutó en esta sesión. Las e2e requieren usuarios de prueba reales por rol en la organización de Clerk del proyecto (`E2E_<ROL>_EMAIL`/`PASSWORD`, ver `tests/e2e/helpers.ts`), infraestructura que no existe/no es configurable desde este ambiente (sin acceso al dashboard de Clerk). Las manual requieren ejecución humana por diseño (mismo motivo que siempre han tenido). Las 3 unit sí corridas y `passing` (`T-FE001-U01`, `T-FE004-U01`, `T-FE006-U01`). Por esto los 6 specs FE-001..006 se mantienen `approved` en `04-SPEC-INVENTORY.md`, no `implemented` — mismo criterio que NF-002/NF-003 en Sprint 1 (DoD parcial no promueve el status del spec). Se cierra cuando exista la infraestructura de usuarios de prueba y/o Laly ejecute las manual.

## Resumen

| Tipo | Total | Defined | Passing | Failing | Skipped | Blocked |
|---|---|---|---|---|---|---|
| Unit | 12 | 1 | 11 | 0 | 0 | 0 |
| Integration | 40 | 0 | 40 | 0 | 0 | 0 |
| E2E | 16 | 16 | 0 | 0 | 0 | 0 |
| Manual | 12 | 12 | 0 | 0 | 0 | 0 |
| **Total** | **80** | **29** | **51** | **0** | **0** | **0** |

## Changelog

- v1 (2026-08-04): Inventario inicial generado a partir de los 15 specs de nivel 05 en `approved` (NF-001, NF-003, DA-001, DA-002, DA-003, BE-001, BE-002, BE-003, FE-001 a FE-007). 79 tests totales, todos en `defined`. NF-002 excluido explícitamente por seguir en `draft` — ver "Gaps". Sin specs `approved` sin tests.
- v1 (2026-08-04): NF-002 pasa a `approved` y se incorpora a este inventario — el gap por exclusión se resuelve. Agregado `T-NF002-M01` a la matriz, sección "Cobertura por Spec" y `docs/project/07-tests/NF-002.md`. Total sube de 79 a 80 tests (11→12 manual). Los 16 specs de nivel 05 `approved` tienen ahora al menos 1 test — quedan solo los 2 huecos ya documentados con razón (DA-003 sin error case unit, 4 vistas de solo lectura sin error dedicado), ninguno es "spec sin cobertura". Status cambia de `draft` a `approved`, mismo criterio de aprobación que el resto de los documentos del proyecto.
- v1 (2026-08-07): `T-DA001-U01/U02/U03` y `T-DA002-U01/U02/U03` pasan de `defined` a `passing` en la matriz, en "Cobertura por Spec" y en el "Resumen" (Unit: 12 defined → 6 defined/6 passing; Total: 80 defined → 74 defined/6 passing). Los 3 de DA-001 debieron actualizarse aquí el 2026-08-06 (mismo día en que pasaron a `passing` en `docs/project/07-tests/DA-001.md` y en el log de `08-IMPLEMENTATION-PLAN.md`) y quedaron sin tocar — gap encontrado al cerrar DA-002 en esta sesión, corregido junto con los 3 nuevos de DA-002 (`convex/schema.test.ts`, `npx vitest run`, 6/6 passing).
- v1 (2026-08-11): `T-DA003-U01/U03` pasan de `defined` a `passing` en la matriz, en "Cobertura por Spec" y en el "Resumen" (Unit: 12 → 4 defined/8 passing; Total: 80 → 72 defined/8 passing) — actualizado en el mismo momento en que DA-003 cierra en `04-SPEC-INVENTORY.md` y en `docs/project/07-tests/DA-003.md`, no como corrección retroactiva (aprendizaje de la sesión de DA-002, ver `08-IMPLEMENTATION-PLAN.md` 2026-08-07). `npx vitest run` → 8/8 passing (los 6 de DA-001/DA-002 más estos 2).
- v1 (2026-08-11): `T-BE001-I01` a `I08` pasan de `defined` a `passing` en la matriz, en "Cobertura por Spec" y en el "Resumen" (Integration: 40 → 32 defined/8 passing; Total: 80 → 64 defined/16 passing) — actualizado en el mismo momento en que BE-001 cierra en `04-SPEC-INVENTORY.md` y en `docs/project/07-tests/BE-001.md`. `npx vitest run` → 16/16 passing (los 8 de DA-001/002/003 más estos 8).
- v1 (2026-08-11): `T-BE002-I01` a `I07` pasan de `defined` a `passing` en la matriz, en "Cobertura por Spec" y en el "Resumen" (Integration: 32 → 25 defined/15 passing; Total: 64 → 57 defined/23 passing) — actualizado en el mismo momento en que BE-002 cierra en `04-SPEC-INVENTORY.md` y en `docs/project/07-tests/BE-002.md`. `npx vitest run` → 23/23 passing.
- v1 (2026-08-11): `T-BE003-I01` a `I13` pasan de `defined` a `passing` en la matriz, en "Cobertura por Spec" y en el "Resumen" (Integration: 25 → 12 defined/28 passing; Total: 57 → 44 defined/36 passing) — actualizado en el mismo momento en que BE-003 cierra en `04-SPEC-INVENTORY.md` y en `docs/project/07-tests/BE-003.md`. `npx vitest run` → 36/36 passing. Los 3 BE de Fase 1 quedan con su suite completa `passing`.
- v1 (2026-08-11): `T-NF001-I01` a `I12` pasan de `defined` a `passing` en la matriz, en "Cobertura por Spec" y en el "Resumen" (Integration: 12 → 0 defined/40 passing; Total: 44 → 32 defined/48 passing) — actualizado en el mismo momento en que NF-001 cierra en `04-SPEC-INVENTORY.md` y en `docs/project/07-tests/NF-001.md`. `npx vitest run` → 48/48 passing. `Integration` queda en 40/40 `passing` — el 100% de los tests de integración documentados en este inventario están escritos y verdes.
- v1 (2026-08-12): Sprint 2 (FE-001..006) implementado. `T-FE001-U01`, `T-FE004-U01` y `T-FE006-U01` pasan de `defined` a `passing` en la matriz y en "Cobertura por Spec" (Unit: 12 → 1 defined/11 passing; Total: 80 → 29 defined/51 passing). `npx vitest run` → 56/56 passing (48 previos + estas 3). Las 13 e2e y 9 manual de los 6 specs quedan `defined` — escritas (`tests/e2e/fe-00{1..6}.spec.ts`) pero sin ejecutar por falta de usuarios de prueba de Clerk en este ambiente; nuevo gap documentado arriba en "Gaps", no bloqueante. Los 6 specs FE-001..006 se mantienen `approved` en `04-SPEC-INVENTORY.md` (no `implemented`) hasta que esas 22 pasen — mismo criterio que NF-002/NF-003.
