# Spec Inventory: InfraHub

> **ID:** SPECS-infrahub
> **Versión:** 3
> **Fecha:** 2026-08-03
> **Autor:** Claude Code (a partir de 02-ARCHITECTURE.md y 03-PRODUCT-REQUIREMENTS.md, ambos `approved`)
> **Status:** approved
> **Padres:** REQ-infrahub, ARCH-infrahub

---

## Tipos de Spec

| Tipo | Prefijo | Qué define en este proyecto |
|---|---|---|
| Non-functional | NF- | Patrón de auth/RBAC transversal (Clerk + chequeo de rol en Convex), performance de consultas, política de no-secretos. |
| Backend | BE- | Queries y mutations de Convex, un spec por archivo/entidad (`dominios.ts`, `cuentasProveedores.ts`, `servidores.ts`). |
| Frontend | FE- | Vistas de lista/detalle y formularios por entidad, más la navegación cruzada entre recursos (Next.js + shadcn/ui). |
| Data | DA- | Schemas de las 3 tablas de Convex de Fase 1, índices y reglas de integridad declaradas en el schema. |

## Matriz de trazabilidad

| Spec ID | Título | Tipo | Feature | ACs cubiertos | Status |
|---|---|---|---|---|---|
| DA-001 | Schema de `cuentasProveedores` | DA | F-1.2 | F-1.2 AC1, AC3; NFR-3 | implemented |
| DA-002 | Schema de `servidores` | DA | F-1.3 | F-1.3 AC1, AC2, AC5; NFR-3 | implemented |
| DA-003 | Schema de `dominios` | DA | F-1.1 | F-1.1 AC1, AC2, AC3, AC6, AC8; NFR-3 | implemented |
| NF-001 | Autenticación y control de acceso por rol | NF | F-2.1 | F-2.1 AC1, AC2, AC3, AC4, AC5; NFR-1; F-1.1 AC5, AC7; F-1.2 AC5; F-1.3 AC4 | implemented |
| NF-002 | Rendimiento de consultas del catálogo | NF | (transversal) | NFR-2 | approved |
| NF-003 | Prohibición de almacenamiento de secretos reales | NF | (transversal) | NFR-3; F-1.2 AC2 | approved |
| BE-001 | Backend de Cuentas de Proveedores (`convex/cuentasProveedores.ts`) | BE | F-1.2, F-1.4 | F-1.2 AC1, AC3, AC4, AC6; F-1.4 AC3; F-2.1 AC2, AC3, AC5 | implemented |
| BE-002 | Backend de Servidores (`convex/servidores.ts`) | BE | F-1.3, F-1.4 | F-1.3 AC1, AC2, AC3, AC5; F-1.4 AC2; F-2.1 AC2, AC3, AC5 | implemented |
| BE-003 | Backend de Dominios (`convex/dominios.ts`) | BE | F-1.1, F-1.4 | F-1.1 AC1, AC2, AC3, AC4, AC7, AC8; F-1.4 AC1; F-2.1 AC2, AC3, AC5 | implemented |
| FE-001 | Lista y detalle de Dominios (`app/dominios/`) | FE | F-1.1 | F-1.1 AC2, AC4 | approved |
| FE-002 | Lista y detalle de Cuentas de Proveedores (`app/cuentas-proveedores/`) | FE | F-1.2 | F-1.2 AC4 | approved |
| FE-003 | Lista y detalle de Servidores (`app/servidores/`) | FE | F-1.3 | F-1.3 AC3 | approved |
| FE-004 | Formulario de alta/edición — Cuentas de Proveedores (`app/cuentas-proveedores/`) | FE | F-1.2 | F-1.2 AC1, AC2, AC3, AC5 | approved |
| FE-005 | Formulario de alta/edición — Servidores (`app/servidores/`) | FE | F-1.3 | F-1.3 AC1, AC2, AC4 | approved |
| FE-006 | Formulario de alta/edición — Dominios (`app/dominios/`) | FE | F-1.1 | F-1.1 AC1, AC3, AC5, AC6, AC8 | approved |
| FE-007 | Navegación cruzada entre recursos relacionados | FE | F-1.4 | F-1.4 AC1, AC2, AC3, AC4 | approved |

## Cobertura por Feature

### F-1.1: Gestión de Dominios

| AC | Spec(s) | Cubierto |
|---|---|---|
| AC1: crear dominio con campos | DA-003, BE-003, FE-006 | ✅ |
| AC2: estado calculado (30 días) | DA-003, BE-003, FE-001 | ✅ |
| AC3: responsable requerido | DA-003, BE-003, FE-006 | ✅ |
| AC4: todos ven lista/detalle | BE-003, FE-001 | ✅ |
| AC5: Viewer no crea/edita/elimina | NF-001, FE-006 | ✅ |
| AC6: vínculo opcional a servidor | DA-003, FE-006, FE-007 | ✅ |
| AC7: eliminar Admin/Manager + trazabilidad | BE-003, NF-001 | ✅ |
| AC8: nombre único | DA-003, BE-003, FE-006 | ✅ |
| AC9: sin campos de secretos + advertencia visual | NF-003, FE-006 | ✅ |

### F-1.2: Gestión de Cuentas de Proveedores

| AC | Spec(s) | Cubierto |
|---|---|---|
| AC1: registrar cuenta con campos | DA-001, BE-001, FE-004 | ✅ |
| AC2: sin campos de secretos + advertencia visual | DA-001, NF-003, FE-004 | ✅ |
| AC3: responsable requerido | DA-001, BE-001, FE-004 | ✅ |
| AC4: todos ven lista/detalle | BE-001, FE-002 | ✅ |
| AC5: Viewer no crea/edita/elimina | NF-001, FE-004 | ✅ |
| AC6: no eliminar con vínculos activos | BE-001 | ✅ |

### F-1.3: Gestión de Servidores

| AC | Spec(s) | Cubierto |
|---|---|---|
| AC1: registrar servidor con campos | DA-002, BE-002, FE-005 | ✅ |
| AC2: responsable requerido | DA-002, BE-002, FE-005 | ✅ |
| AC3: todos ven lista/detalle | BE-002, FE-003 | ✅ |
| AC4: Viewer no crea/edita/elimina | NF-001, FE-005 | ✅ |
| AC5: debe vincularse a cuenta existente | DA-002, BE-002 | ✅ |
| AC6: sin campos de secretos + advertencia visual | NF-003, FE-005 | ✅ |

### F-1.4: Relaciones entre recursos

| AC | Spec(s) | Cubierto |
|---|---|---|
| AC1: desde dominio, navegar a cuenta/servidor | FE-007, BE-003 | ✅ |
| AC2: desde servidor, ver cuenta y dominios | FE-007, BE-002 | ✅ |
| AC3: desde cuenta, ver servidores y dominios | FE-007, BE-001 | ✅ |
| AC4: relaciones siempre navegables | FE-007 | ✅ |

### F-2.1: Autenticación y permisos por rol

| AC | Spec(s) | Cubierto |
|---|---|---|
| AC1: no autenticado no ve nada | NF-001 | ✅ |
| AC2: Admin control total | NF-001, BE-001, BE-002, BE-003 | ✅ |
| AC3: Manager crea/edita, sin gestión de usuarios | NF-001 | ✅ |
| AC4: Viewer solo lee | NF-001 | ✅ |
| AC5: chequeo en servidor; Developer crea/edita, no elimina | NF-001, BE-001, BE-002, BE-003 | ✅ |

### Requisitos no funcionales globales

| NFR | Spec(s) | Cubierto |
|---|---|---|
| NFR-1: validación de rol en servidor | NF-001 | ✅ |
| NFR-2: consultas < 10 segundos | NF-002 | ✅ |
| NFR-3: sin campos de secretos reales | NF-003, DA-001, DA-002, DA-003 | ✅ |

## Tests asociados a NF-001 (detalle anticipado)

NF-001 combina autenticación y RBAC en un solo spec, pero eso no debe traducirse en un solo test que mezcle todos los roles y acciones. Un test que verifica "los roles funcionan bien" en general no detecta cuál combinación específica se rompió. Se listan aquí, por adelantado, las combinaciones rol × acción que el nivel 07 (`07-tests/NF-001.md`) debe materializar como tests independientes — uno por fila, no un test genérico:

| Test ID (anticipado) | Escenario | Resultado esperado | AC(s) / NFR cubiertos |
|---|---|---|---|
| T-NF001-I01 | Sin sesión intenta ver cualquier página del catálogo | Rechaza — redirige a login | F-2.1 AC1 |
| T-NF001-I02 | Rol Viewer intenta crear un recurso (dominio, cuenta o servidor) | Rechaza | F-2.1 AC4; F-1.1 AC5; F-1.2 AC5; F-1.3 AC4 |
| T-NF001-I03 | Rol Viewer intenta editar un recurso existente | Rechaza | F-2.1 AC4 |
| T-NF001-I04 | Rol Viewer intenta eliminar un recurso | Rechaza | F-2.1 AC4 |
| T-NF001-I05 | Rol Developer intenta crear un recurso nuevo | Permite | F-2.1 AC5 |
| T-NF001-I06 | Rol Developer intenta editar un recurso existente | Permite | F-2.1 AC5 |
| T-NF001-I07 | Rol Developer intenta eliminar un recurso | Rechaza | F-2.1 AC5; F-1.1 AC7 |
| T-NF001-I08 | Rol Manager intenta eliminar un recurso | Permite | F-2.1 AC3; F-1.1 AC7; F-1.2 AC6 |
| T-NF001-I09 | Rol Manager intenta gestionar usuarios/roles de otros | Rechaza | F-2.1 AC3 |
| T-NF001-I10 | Rol Admin crea, edita y elimina cualquier recurso | Permite (los 3 casos) | F-2.1 AC2 |
| T-NF001-I11 | Cualquier rol autenticado (Admin/Manager/Developer/Viewer) consulta lista/detalle de un recurso | Permite en los 4 roles | F-1.1 AC4; F-1.2 AC4; F-1.3 AC3 |
| T-NF001-I12 | Llamada directa a una mutation de Convex (sin pasar por la UI) con un rol sin permiso para esa acción | Rechaza igual que si viniera de la UI — prueba que la validación es server-side, no solo un botón oculto | NFR-1 |

Estos 12 casos son el mínimo para no perder granularidad; si al escribir specs individuales (nivel 05) aparece una combinación adicional (ej. un rol nuevo en fase futura), se agrega como fila nueva, nunca se colapsa dentro de uno de los 12 existentes.

## Gaps

**Gap de trazabilidad encontrado el 2026-08-06 (implementación de NF-001):** ningún spec de `05-specs/` cubre explícitamente el `ClerkProvider` en `app/layout.tsx` ni las páginas `app/(auth)/sign-in` y `app/(auth)/sign-up`. NF-001 menciona el middleware de Clerk y su matcher de `(auth)/`, y `CLAUDE.md` ya documentaba `app/(auth)/ # login/signup vía Clerk` en la estructura de directorios, pero ni NF-001 ni ningún FE tienen un AC ni una fila de DoD que pida el `ClerkProvider` o las páginas en sí — se daban por sentadas como parte implícita de "usar Clerk", nunca como entregable propio. Sin esto, NF-001 no se puede verificar en la práctica (no hay forma de loguearse para observar `identity.org_role` real, el gate que bloquea BE-001/002/003). Implementado igual en esta sesión (`middleware.ts` corregido — su matcher `"/(auth)(.*)"` no matcheaba nada real porque `(auth)` es un route group que se pela de la URL —, `ClerkProvider` + `ConvexClientProvider` en `app/layout.tsx`, `app/(auth)/sign-in/[[...sign-in]]/page.tsx` y `app/(auth)/sign-up/[[...sign-up]]/page.tsx`) porque bloqueaba la verificación de NF-001, no como ítem de scope nuevo — no se retroactivó a ningún AC existente. Pendiente: decidir si esto se documenta como AC nuevo de NF-001 o como spec propio antes de que NF-001 pase a `done`.

100% de los 30 ACs de features + 3 NFR globales = 33 ítems originales siguen con al menos 1 spec — el gap de arriba es de trazabilidad de implementación (código sin AC/DoD que lo respalde), no un AC sin cobertura.

**Gap encontrado el 2026-08-07 (implementación de DA-002), corregido el mismo día:** la columna `Status` de la tabla "Matriz de trazabilidad" (arriba del todo) había quedado en `draft` para las 14 filas que no son DA-001/DA-002, pese a que el changelog de este mismo documento registra los 16 specs como `approved` desde 2026-08-04 (última entrada relevante: "16 de 16 specs `approved`, ninguno queda en `draft`"). Esa columna nunca se había actualizado junto con las aprobaciones — se actualizaba la tabla "Resumen" de abajo, pero no la matriz de arriba. Corregido copiando el header `Status:` real de cada archivo en `05-specs/` (fix mecánico, sin ambigüedad de contenido, verificado spec por spec antes de aplicar): las 14 filas pasan a `approved`, coincidiendo con su spec individual; DA-001/DA-002 ya estaban en `implemented` desde el cierre de DA-002.

## Orden de creación sugerido

1. **NF-001** (autenticación y RBAC) — primero de todos. No depende de ningún schema: define el middleware de Clerk y el helper `requireRole` que consumen todas las mutations de los pasos 3 en adelante. Mismo lugar que ocupó en el proyecto todo-list.
2. **DA-001** (Cuentas de Proveedores) → **DA-002** (Servidores) → **DA-003** (Dominios) — en ese orden porque `servidores.cuentaProveedorId` referencia la tabla de DA-001, y `dominios` referencia tanto DA-001 como DA-002.
3. **BE-001** (Cuentas de Proveedores) → **BE-002** (Servidores) → **BE-003** (Dominios) — mismo orden de dependencia que los DA; cada uno depende de su propio schema y de NF-001.
4. **FE-001, FE-002, FE-003** (vistas de lista/detalle, en paralelo) → **FE-004** (formulario Cuentas de Proveedores) → **FE-005** (formulario Servidores) → **FE-006** (formulario Dominios) → **FE-007** (navegación cruzada, depende de que las 3 vistas de detalle ya existan).
5. **NF-002** y **NF-003** son políticas transversales verificables en paralelo a lo anterior — no bloquean la secuencia.

## Resumen

| Tipo | Total | Draft | Reviewed | Approved | Implemented |
|---|---|---|---|---|---|
| Non-functional | 3 | 0 | 0 | 2 | 1 |
| Backend | 3 | 0 | 0 | 0 | 3 |
| Frontend | 7 | 0 | 0 | 7 | 0 |
| Data | 3 | 0 | 0 | 0 | 3 |
| **Total** | **16** | **0** | **0** | **9** | **7** |

## Changelog

- v1 (2026-08-03): Inventario inicial generado a partir de `02-ARCHITECTURE.md` y `03-PRODUCT-REQUIREMENTS.md` (ambos `approved`). 15 specs propuestos (3 DA, 4 BE, 5 FE, 3 NF) cubriendo el 100% de los 28 ACs de Fase 1 más los 3 NFR globales. Sin gaps.
- v1 (2026-08-03): Agregada sección "Tests asociados a NF-001" con 12 combinaciones rol × acción anticipadas, para que el nivel 07 no colapse la validación de RBAC en un solo test genérico.
- v1 (2026-08-03): BE-001 a BE-004 (transversales por operación) se dividen en BE-001/002/003 por entidad (Cuentas de Proveedores, Servidores, Dominios), consistente con los archivos separados de `02-ARCHITECTURE.md` §3.1. Orden de creación actualizado: NF-001 pasa a ser el primer spec (sin dependencias de schema, mismo lugar que en todo-list), seguido de DA y BE en orden de dependencia (proveedor → servidor → dominio).
- v1 (2026-08-03): FE-004 (formularios combinados) se divide igual, por el mismo motivo, en FE-004/005/006 por entidad; la navegación cruzada se renumera de FE-005 a FE-007. Corregido en el mismo paso: F-1.2 AC2 (advertencia visual contra secretos) estaba mal asignado a FE-002 (vista de solo lectura) — se mueve a FE-004 (el formulario, que es donde de hecho se muestra el texto junto al campo). Total de specs: 16 (3 DA, 3 NF, 3 BE, 7 FE).
- v1 (2026-08-04): Status cambia de `draft` a `approved`. Aprobado por Laly, mismo criterio de aprobación que `01-VISION.md`, `02-ARCHITECTURE.md` y `03-PRODUCT-REQUIREMENTS.md` — sin gate formal de Fernando.
- v1 (2026-08-04): Generados los 16 specs individuales de nivel 05 en `docs/project/05-specs/`, en el orden sugerido (NF-001 primero, DA-001→002→003, BE-001→002→003, FE-001→002→003→004→005→006→007, NF-002/003 transversales al final). Los 16 quedan en `draft`, pendientes de revisión y aprobación individual por Laly — el resumen de esta tabla no cambia todavía. Dos specs quedan con una pregunta abierta ❓ que bloquea su paso a `approved`: NF-001 (falta confirmar si el rol de Clerk se lee de un custom claim de metadata o del org role nativo) y BE-002 (falta confirmar si eliminar un servidor con dominios vinculados se bloquea o desvincula el dominio). El resto no tiene preguntas abiertas.
- v1 (2026-08-04): NF-001 pasa a `approved`. Resuelta su pregunta abierta (el rol se lee de `identity.org_role`, el org role nativo de Clerk, no de un custom claim de metadata) y expandida la sección "Verificación" con herramienta (`vitest` + `convex-test`) y frecuencia (cada commit, gate de merge en CI). BE-002 sigue en `draft`: su pregunta abierta sobre RN5 ya está resuelta en el spec (`remove` desvincula dominios en vez de bloquear), pero falta la aprobación formal de Laly.
- v2 (2026-08-04): Versión incrementada de 1 a 2 (cambio sustantivo posterior a `approved`, CONVENTIONS.md §7). Gap de trazabilidad corregido: NF-003 exige `SecretosWarning.tsx` en FE-004/005/006, pero la matriz solo respaldaba ese requisito con un AC en F-1.2 (AC2) — F-1.1 y F-1.3 no tenían fila equivalente pese a que `notas` es texto libre en las 3 tablas. Agregadas filas F-1.1 AC9 y F-1.3 AC6 (nuevas en `03-PRODUCT-REQUIREMENTS.md` v2, confirmadas por Laly) y su cobertura (NF-003, FE-006 / NF-003, FE-005 respectivamente). Total de ACs de features sube de 28 a 30. Sin gaps nuevos: ambas ACs nacen ya cubiertas. Status se mantiene `approved`.
- v2 (2026-08-04): DA-001, DA-002, DA-003 y NF-003 pasan de `draft` a `approved`. Aprobados por Laly con sus ajustes de esta sesión ya aplicados: en los 3 DA se quitó el índice `by_responsable` (sin AC de Fase 1 que lo requiera); DA-002 documenta la paridad de borrado con DA-001 (servidor con dominios vinculados se desvincula, no bloquea — BE-002 RN6, renumerado desde RN5 al completar `servidores.update` en una revisión posterior de BE-002); NF-003 referencia explícitamente F-1.1 AC9 y F-1.3 AC6 (antes solo citaba F-1.2 AC2). Tabla "Resumen" actualizada: 5 de 16 specs ahora `approved` (NF-001, DA-001, DA-002, DA-003, NF-003).
- v2 (2026-08-04): BE-001 aprobado (`draft` → `approved`) con fix: `update` re-valida RN5 (proveedor/emailCuenta no vacíos) para los campos presentes en el patch — antes solo `create` lo hacía. BE-002 y BE-003 revisados (siguen en `draft`, pendientes de aprobación): se completó el código real de `servidores.update` y `dominios.update` (antes placeholders-comentario); BE-002 ganó RN3 (nombre no vacío en update) y sus RN se renumeraron RN1-RN6; `dominios.update` revalida unicidad de `nombre` excluyendo el propio registro, referencias a cuenta/servidor, y nombre no vacío. Cambio de diseño en DA-003 posterior a su aprobación inicial: el campo `estado` de `dominios` deja de persistirse — investigado por Claude Code a pedido de Laly, confirmada la premisa (ningún `list`/`get` leía jamás el valor guardado, siempre recalculaban con `computeEstado`), decisión de remover aplicada y re-confirmada por Laly el 2026-08-04 al revisar el diff completo; mismo criterio YAGNI que `by_responsable`. DA-003 pasa de 10 a 9 campos; se retira el test `T-DA003-U02` (validaba el enum de un campo que ya no existe). Aclarado en los headers y "Contexto para el agente" de BE-002/BE-003 que sus "Dependencias" de otros BE son orden de implementación y patrón a replicar, no imports de código entre Convex functions.
- v2 (2026-08-04): BE-002 y BE-003 pasan a `approved`. Antes de aprobar se resolvieron 2 preguntas: (1) revalidación de `servidorId` en `dominios.update` confirmada correcta tal como estaba escrita (`if (changes.servidorId !== undefined) { ... }`); (2) F-1.1 AC6 solo exige que el vínculo dominio→servidor sea opcional al crear, no que se pueda desvincular manualmente después sin eliminar el servidor o repuntar a otro — confirmado que no es un caso de uso de Fase 1, documentado explícitamente en la sección "Qué NO hace" de BE-003 (incluye la ruta de escape técnica si se necesita en el futuro: `v.union(v.id("servidores"), v.null())`). Tabla "Resumen" actualizada: 8 de 16 specs ahora `approved` (NF-001, DA-001, DA-002, DA-003, NF-003, BE-001, BE-002, BE-003).
- v2 (2026-08-04): FE-001, FE-002 y FE-003 pasan a `approved`. Antes de aprobar: (1) agregada nota en "Tests asociados" de FE-002 y FE-003 aclarando que `EstadoBadge` no tiene test propio ahí porque ya se prueba en FE-001 (`T-FE001-U01`) al ser un componente compartido sin variante nueva — para que no se lea como gap al revisar cada spec aislado; (2) FE-003 mencionaba tabla "agrupable/filtrable por ambiente" en "Comportamiento" sin AC, sin componente de filtro y sin soporte en el wireframe — confirmado que era scope creep, no una pieza faltante; se ajustó la sección a tabla simple. Esto retiró la única justificación del índice `by_ambiente` de DA-002 (que ya estaba `approved`), así que también se removió de ahí (mismo criterio YAGNI que `by_responsable`) y del ejemplo de índices en NF-002. DA-002 pasa de 2 a 1 índice. Tabla "Resumen" actualizada: 11 de 16 specs ahora `approved`.
- v2 (2026-08-04): FE-004, FE-005 y FE-006 y FE-007 pasan a `approved`. Antes de aprobar: (1) agregado a "Comportamiento" de FE-004/005/006 el mensaje de error exacto de campos vacíos en creación y edición ("Proveedor y email de la cuenta son requeridos" / "El nombre del servidor es requerido" / "El nombre del dominio es requerido"), mismo nivel de detalle que el mensaje de nombre duplicado ya documentado en FE-006, con tests nuevos (`T-FE004-M02`, `T-FE005-M02`, `T-FE006-M02`); (2) documentada en FE-006 la convención de timezone para `fechaVencimiento`: el date picker arma el timestamp como fin del día (23:59:59.999) en la zona horaria local del navegador, nunca `new Date("YYYY-MM-DD")` sobre el string ISO (que da medianoche UTC y puede mostrar un dominio vencido hasta un día antes/después según la zona del usuario) — se documentó explícitamente en vez de dejarlo como detalle de implementación porque afecta directamente un AC visible (F-1.1 AC2, estado calculado); referenciado también desde BE-003 RN6. Tabla "Resumen" actualizada: 15 de 16 specs `approved` — solo NF-002 sigue en `draft` (nunca se aprobó explícitamente en esta sesión).
- v3 (2026-08-06): Versión incrementada de 2 a 3 (cambio sustantivo posterior a `approved`, CONVENTIONS.md §7). Gap de trazabilidad encontrado y registrado (ver sección "Gaps"): `ClerkProvider`, `app/(auth)/sign-in` y `app/(auth)/sign-up` no tenían AC ni fila de DoD propios en ningún spec pese a ser requisito implícito de NF-001 y de la estructura de `CLAUDE.md`. Implementado en la misma sesión porque bloqueaba la verificación en la práctica de `identity.org_role` (DoD de NF-001), junto con un fix a `middleware.ts` (su matcher de rutas públicas no funcionaba). Pendiente: decidir si el gap se cierra formalmente como AC nuevo o como spec propio antes de marcar NF-001 `done` — no decidido en esta sesión.
- v2 (2026-08-04): NF-002 pasa a `approved` — revisado y resuelto por Laly antes de aprobar `06-TEST-INVENTORY.md` (que dependía de este último spec para no dejar un gap por exclusión). Tabla "Resumen" actualizada: **16 de 16 specs `approved`**, ninguno queda en `draft`. `06-TEST-INVENTORY.md` (79→80 tests, incluye ahora `T-NF002-M01` y `docs/project/07-tests/NF-002.md`) pasa también a `approved` en el mismo paso.
- v3 (2026-08-06): DA-001 pasa de `approved` a `implemented` (schema + 3/3 tests `passing`, ver log de esa fecha en `08-IMPLEMENTATION-PLAN.md`). Tabla "Resumen" actualizada correctamente esta sesión (2026-08-07, ver siguiente entrada) — al cerrar DA-001 el 08-06 solo se tocó la columna `Implemented` de la fila `Data`/`Total`, sin decrementar `Approved` ni sin propagar el cambio a la fila `Status` de este spec en la matriz de trazabilidad de arriba (seguía en `draft`, nunca se había puesto siquiera en `approved` ahí) ni a `05-specs/DA-001...md` (seguía en `approved`) ni a `06-TEST-INVENTORY.md` (sus 3 tests seguían `defined`). Los 4 puntos corregidos en esta sesión.
- v3 (2026-08-07): DA-002 (Schema de `servidores`) implementado — tabla `servidores` agregada a `convex/schema.ts` (9 campos, índice `by_cuentaProveedor`), sincronizada con `npx convex dev --once`. 3/3 tests de `docs/project/07-tests/DA-002.md` escritos en `convex/schema.test.ts` y pasando (`npx vitest run`, 6/6 con los de DA-001). Gate completo (`tsc`/`eslint`/`vitest run`) limpio. Spec pasa de `approved` a `implemented` (matriz de arriba y `05-specs/DA-002...md`). Tabla "Resumen": fila `Data` ahora `Approved=1, Implemented=2`; `Total`: `Approved=14, Implemented=2`. Detalle en el log de `08-IMPLEMENTATION-PLAN.md`.
- v3 (2026-08-07): Corregidas las 14 filas restantes de la "Matriz de trazabilidad" (todas menos DA-001/DA-002) de `draft` a `approved`, copiando el header `Status:` real de cada spec en `05-specs/` — gap reportado más arriba en esta misma sesión (ver "Gaps"), cerrado el mismo día a pedido de Laly. Sin cambios en la tabla "Resumen" (ya reflejaba 14 `approved` + 2 `implemented` desde la entrada anterior) — este fix era solo de la matriz de arriba, que había quedado desincronizada de esa tabla.
- v3 (2026-08-11): DA-003 (Schema de `dominios`) implementado — tabla `dominios` agregada a `convex/schema.ts` (9 campos, índices `by_nombre`/`by_cuentaProveedor`/`by_servidor`), sincronizada con `npx convex dev --once`. 2/2 tests de `docs/project/07-tests/DA-003.md` (`T-DA003-U01`, `T-DA003-U03`) escritos en `convex/schema.test.ts` y pasando (`npx vitest run` → 8/8, junto con los 6 de DA-001/DA-002). Gate completo (`tsc --noEmit`/`eslint .`/`vitest run`) limpio (mismos 5 warnings preexistentes de sesiones anteriores, ninguno nuevo). Spec pasa de `approved` a `implemented` en el mismo momento en el header de `05-specs/DA-003-schema-dominios.md`, en esta matriz y en `06-TEST-INVENTORY.md` — los 3 lugares juntos, no como corrección retroactiva (aprendizaje registrado en el log de `08-IMPLEMENTATION-PLAN.md` del 2026-08-07). Tabla "Resumen": fila `Data` ahora `Approved=0, Implemented=3` (los 3 DA quedan implementados); `Total`: `Approved=13, Implemented=3`. Los 3 DA de Fase 1 quedan completos — BE-001/002/003 (que dependían de sus schemas) quedan totalmente desbloqueados. Detalle en el log de `08-IMPLEMENTATION-PLAN.md`.
- v3 (2026-08-11): BE-001 (Backend de Cuentas de Proveedores) implementado — `convex/cuentasProveedores.ts` (`list`/`get`/`create`/`update`/`remove`, RN1-RN5 tal cual el spec, incluida la revalidación de `proveedor`/`emailCuenta` no vacíos en `update` cuando vienen en el patch, no solo en `create`). 8/8 tests de `docs/project/07-tests/BE-001.md` escritos en `convex/cuentasProveedores.test.ts` y pasando (`npx vitest run` → 16/16, junto con los 8 de DA-001/002/003). Gate completo limpio. Status propagado a los 3 lugares en el mismo paso de cierre: header de `05-specs/BE-001-backend-cuentas-proveedores.md` (`approved` → `implemented`, DoD `[x]`), esta matriz y tabla "Resumen" (`Backend`: `Approved=2, Implemented=1`; `Total`: `Approved=12, Implemented=4`), y `06-TEST-INVENTORY.md`. BE-002 (Servidores) es el siguiente en el orden de dependencia del Track A.
- v3 (2026-08-11): BE-002 (Backend de Servidores) implementado — `convex/servidores.ts` (`list`/`get`/`create`/`update`/`remove`, RN1-RN6 tal cual el spec, incluida RN1 revalidada en `update` — `cuentaProveedorId` debe seguir apuntando a una cuenta real si viene en el patch — y RN3 de `nombre` no vacío en `update`, mismo patrón que BE-001 RN5; RN6: `remove` desvincula dominios en vez de bloquear). 7/7 tests de `docs/project/07-tests/BE-002.md` en `convex/servidores.test.ts` y pasando (`npx vitest run` → 23/23, junto con DA-001/002/003 y BE-001). Gate completo limpio. Status propagado a los 3 lugares en el mismo paso: header de `05-specs/BE-002-backend-servidores.md` (`approved` → `implemented`, DoD `[x]`), esta matriz y tabla "Resumen" (`Backend`: `Approved=1, Implemented=2`; `Total`: `Approved=11, Implemented=5`), y `06-TEST-INVENTORY.md`. BE-003 (Dominios) es el siguiente y último del Track A.
- v3 (2026-08-11): BE-003 (Backend de Dominios) implementado — `convex/lib/dominios.ts` (`computeEstado`, umbral de 30 días) y `convex/dominios.ts` (`list`/`get`/`create`/`update`/`remove`, RN1-RN8 tal cual el spec: unicidad de `nombre` revalidada en `update` excluyendo el propio registro, referencias a `cuentaProveedorId`/`servidorId` revalidadas si vienen en el patch, `nombre` no vacío también en `update` — mismo patrón que BE-001/BE-002; `estado` nunca se persiste, siempre derivado en `list`/`get`). 13/13 tests de `docs/project/07-tests/BE-003.md` en `convex/dominios.test.ts` y pasando (`npx vitest run` → 36/36, junto con DA-001/002/003 y BE-001/002). Gate completo limpio. Status propagado a los 3 lugares en el mismo paso: header de `05-specs/BE-003-backend-dominios.md` (`approved` → `implemented`, DoD `[x]`), esta matriz y tabla "Resumen" (`Backend`: `Approved=0, Implemented=3`; `Total`: `Approved=10, Implemented=6`), y `06-TEST-INVENTORY.md`. Los 3 BE de Fase 1 quedan completos. Con los 3 BE existiendo, NF-001 ya puede escribir sus 12 tests T-NF001-I01..I12 (pendiente, no hecho en esta sesión — ver `08-IMPLEMENTATION-PLAN.md`); NF-002/NF-003 siguen parciales hasta Sprint 2 (dependen de UI).
- v3 (2026-08-11): NF-001 (Autenticación y control de acceso por rol) implementado — los 12 tests T-NF001-I01 a I12 escritos en `convex/lib/auth.test.ts`, llamando a las mutations/queries reales de `cuentasProveedores`/`servidores`/`dominios` (BE-001/002/003), no a una estructura simulada, tal como exigía la sección "Verificación" del spec. Cubren las 12 combinaciones rol × acción sin colapsar ninguna: Viewer rechazado en create/update/remove de las 3 entidades (I02-I04), Developer permitido en create/update pero rechazado en remove (I05-I07), Manager permitido en remove (I08) y confirmado sin capacidad de gestión de roles (I09, revisión de superficie de API + rechazo runtime por validación estricta de args), Admin con control total (I10), los 4 roles con acceso de lectura (I11), y una llamada directa a Convex (bypaseando la UI) rechazada igual que si viniera del cliente (I12). `npx vitest run` → 48/48 passing (36 de DA-001/002/003 + BE-001/002/003 más estos 12), sin necesidad de ajustar ningún código de `convex/lib/auth.ts`, `cuentasProveedores.ts`, `servidores.ts` o `dominios.ts` — los 12 casos pasaron en el primer intento. Gate completo limpio. Status propagado a los 3 lugares en el mismo paso: header de `05-specs/NF-001-autenticacion-y-control-de-acceso-por-rol.md` (`approved` → `implemented`, DoD `[x]`, sección "Verificación" cerrada con fecha), esta matriz y tabla "Resumen" (`Non-functional`: `Approved=2, Implemented=1`; `Total`: `Approved=9, Implemented=7`), y `06-TEST-INVENTORY.md`. Con NF-001 cerrado, el Sprint 1 solo deja NF-002/NF-003 en `partial` (dependen de UI, se cierran en Sprint 2 según lo planeado desde el inicio) — el resto del sprint (NF-001, DA-001/002/003, BE-001/002/003) queda 100% `done`.
- v3 (2026-08-12): FE-001 a FE-006 implementados — Sprint 2 completo en código: 6 páginas de lista/detalle (`app/dominios/`, `app/cuentas-proveedores/`, `app/servidores/`), 3 tablas + 3 detail cards + `EstadoBadge.tsx` compartido (`components/recursos/`), 3 formularios en `Sheet` (`CuentaProveedorForm.tsx`, `ServidorForm.tsx`, `DominioForm.tsx`) con `SecretosWarning.tsx` compartido, sin ruta dedicada — tal cual el patrón de las 6 specs. shadcn/ui inicializado por primera vez esta sesión (`components.json`, `components/ui/*`, `lib/utils.ts`); `lib/roles.ts` (rol cliente vía `useAuth().orgRole`, mismo origen que `convex/lib/auth.ts`), `lib/useOrgMembers.ts` (selector de responsable vía `useOrganization()` de Clerk), `lib/parseFechaVencimiento.ts`/`lib/formatFecha.ts` (convención de timezone de FE-006). Gate completo verde (`tsc --noEmit`/`eslint .`/`vitest run` → 56/56 passing) más `next build` de verificación (no exigido por el gate, corrido igual dado el volumen de código nuevo) sin errores. **Los 6 specs se mantienen en `approved`, no pasan a `implemented`:** cada uno tiene solo su(s) test(s) unit `passing` (3 en total: `T-FE001-U01`, `T-FE004-U01`, `T-FE006-U01`) — las 13 e2e (Playwright, escritas en `tests/e2e/fe-00{1..6}.spec.ts` pero sin ejecutar por falta de usuarios de prueba reales por rol en Clerk, ver `tests/e2e/helpers.ts`) y las 9 manual (requieren ejecución humana) siguen `defined`. Mismo criterio que NF-002/NF-003 en Sprint 1: código completo no implica spec `implemented` si su DoD de tests no está 100% cumplido. Decisiones de fidelidad al spec tomadas sin pausar (no ambiguas, resueltas por lectura literal del texto): (1) ningún campo de los 3 formularios usa `required` nativo — "no hay validación de campo-vacío optimista en cliente, la fuente de verdad es el backend" se toma literal en los 3 specs; (2) selects de formulario son `<select>` nativo (`NativeSelect.tsx`), no el Select de shadcn/ui, para que los scripts E2E documentados (`.selectOption()`, API específica de `<select>` real) sigan siendo válidos; (3) la sección "Relacionados" de los 3 wireframes de detalle no se implementa (explícitamente diferida a FE-007/Sprint 3 en el propio texto de cada spec); (4) `ServidoresTable` resuelve el nombre de proveedor con un query adicional a `cuentasProveedores.list` (lookup client-side) en vez de tocar `servidores.list` (BE-002, spec ya cerrado). Detalle completo en el log de `08-IMPLEMENTATION-PLAN.md`.
