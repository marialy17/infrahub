# FE-006: Formulario de alta/edición — Dominios (`app/dominios/`)

> **Tipo:** Frontend
> **Feature:** F-1.1 (Gestión de Dominios)
> **ACs cubiertos:** F-1.1 AC1, AC3, AC5, AC6, AC8
> **Status:** approved
> **Dependencias:** BE-003 (Backend de Dominios), BE-001 y BE-002 (para poblar selects de cuenta y servidor)
> **Architecture ref:** ARCH-infrahub sección 3.3, 3.4, Vision principio 4

## Qué muestra

Formulario con `nombre`, `cuentaProveedorId` (select, registrador), `servidorId` (select opcional, a qué apunta — AC6), `fechaVencimiento` (date picker), `autoRenovacion` (switch) y `responsable`, con la misma advertencia contra secretos junto a `notas`.

## Rutas

No hay ruta dedicada. Mismo patrón que FE-004/FE-005: `Sheet` abierto desde "Nuevo dominio" en `/dominios` o "Editar" en `/dominios/[id]`.

## Componentes

```
components/recursos/
  DominioForm.tsx  → formulario; un solo componente para crear y editar (prop `mode`)
```

`SecretosWarning.tsx` se reutiliza de FE-004.

## Wireframe

```
┌─ Sheet: Nuevo dominio ──────────────────────┐
│ Nombre               [ejemplo.com________]  │
│ Cuenta proveedor     [ GoDaddy         ▾ ]  │
│ Servidor (opcional)  [ — ninguno —     ▾ ]  │
│ Fecha de vencimiento [ 2026-09-01        ]  │
│ Auto-renovación      [ ⬤ Sí   ⚪ No ]        │
│ Responsable          [ Laly            ▾ ]  │
│ Notas                [___________________]  │
│ ⚠ No ingreses contraseñas ni tokens reales  │
│                                                │
│                [Cancelar]   [Guardar]         │
└──────────────────────────────────────────────┘
```

## Comportamiento

- El botón "Nuevo dominio"/"Editar" solo es visible para Admin, Manager y Developer (AC5).
- Selects de `cuentaProveedorId` y `servidorId` poblados con `cuentasProveedores.list`/`servidores.list`; `servidorId` incluye la opción "— ninguno —" ya que es opcional (AC6).
- `submit` envuelto en `try/catch`; si el backend rechaza por nombre duplicado (BE-003 RN1, AC8), el error se muestra con `toast` con el mensaje exacto del servidor ("Ya existe un dominio con ese nombre") — no hay validación de unicidad optimista en cliente, la fuente de verdad es el backend.
- Si el backend rechaza por `nombre` vacío (BE-003, validado tanto en `create` como en `update`), mismo patrón: `toast` con el mensaje exacto del servidor, "El nombre del dominio es requerido".
- Botón de submit con estado de carga; éxito cierra el Sheet.
- **Convención de timezone para `fechaVencimiento`:** el date picker captura una fecha sin hora (ej. "2026-09-01"); el componente arma el timestamp con `new Date(año, mes, día, 23, 59, 59, 999).getTime()` — **fin del día en la zona horaria local del navegador que hizo la captura**, nunca `new Date("2026-09-01")` sobre el string ISO (ese constructor interpreta la fecha como medianoche UTC, no medianoche local — fuente común de bugs de "vencido un día antes/después" según la zona del usuario). "Fin del día" en vez de "medianoche" es deliberado: un dominio que vence el 1 de septiembre debe seguir `activo`/`por_vencer` durante todo ese día, no pasar a `vencido` a las 00:00. Esta convención se documenta acá porque es donde se captura el dato — `computeEstado` (BE-003) es agnóstico de timezone, solo compara timestamps.

## Responsive

Igual que FE-004/FE-005.

## Accesibilidad

Labels asociados, `aria-live` en errores, focus trap en el Sheet, date picker navegable por teclado.

## Paquetes

Ninguno adicional más allá del `Calendar`/date picker de shadcn/ui (ya parte del stack).

## Contexto para el agente

- BE-003 (`dominios.create`/`.update` — args exactos, y el mensaje de error de nombre duplicado)
- BE-001, BE-002 (`.list` de ambas, para poblar los selects)
- FE-004 (mismo patrón de Sheet + `SecretosWarning`, reutilizar)

## Definition of Done

- [x] `DominioForm.tsx` implementado en `components/recursos/`
- [x] Botones de alta/edición ocultos para Viewer
- [x] `servidorId` es opcional en el formulario (incluye "ninguno")
- [x] Error de nombre duplicado del servidor se muestra tal cual con `toast`
- [x] `fechaVencimiento` se captura como fin del día (23:59:59.999) en la zona horaria local del navegador, no medianoche UTC
- [ ] Tests de este spec en passing (ver docs/project/07-tests/FE-006.md) — **parcial:** `T-FE006-U01` passing; `T-FE006-E01/E02/E03` (Playwright) y `T-FE006-M01/M02` (manual) sin ejecutar, ver nota abajo
- [x] Status actualizado en 04-SPEC-INVENTORY y log en 08

> **Nota de cierre (2026-08-12):** implementación completa, gate verde. `lib/parseFechaVencimiento.ts` implementa la convención de timezone exacta del spec (fin de día, zona local, nunca `new Date(isoString)`); `T-FE006-U01` (unit, `lib/parseFechaVencimiento.test.ts`) escrito y passing, incluye un caso de control que confirma que difiere del bug de medianoche UTC. Al editar un dominio, `servidorId` en "— ninguno —" **omite la clave del patch por completo** (no `undefined`) — `dominios.update` (BE-003) no soporta desvincular explícitamente, solo "no tocar" (ver BE-003 "Qué NO hace"); documentado en el propio componente. `T-FE006-E01/E02/E03` (Playwright, `tests/e2e/fe-006.spec.ts`) y `T-FE006-M01/M02` (manual) sin ejecutar — mismo motivo que el resto de Sprint 2. Status se mantiene `approved`.

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-FE006-E01 | Admin/Manager/Developer crea un dominio con servidor vinculado | E | happy |
| T-FE006-E02 | Admin/Manager/Developer crea un dominio sin servidor vinculado | E | happy |
| T-FE006-E03 | Viewer no ve el botón "Nuevo dominio" | E | error |
| T-FE006-M01 | Nombre duplicado muestra el error del servidor vía toast | M | error |
| T-FE006-M02 | Nombre vacío (creación o edición) muestra el error del servidor vía toast | M | error |
| T-FE006-U01 | Capturar "2026-09-01" en el date picker produce un timestamp de fin de día en zona horaria local, no medianoche UTC | U | edge |
