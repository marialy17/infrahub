# FE-004: Formulario de alta/edición — Cuentas de Proveedores (`app/cuentas-proveedores/`)

> **Tipo:** Frontend
> **Feature:** F-1.2 (Gestión de Cuentas de Proveedores)
> **ACs cubiertos:** F-1.2 AC1, AC2, AC3, AC5
> **Status:** approved
> **Dependencias:** BE-001 (Backend de Cuentas de Proveedores)
> **Architecture ref:** ARCH-infrahub sección 3.3, 3.4 (manejo de errores), Vision principio 4 ("minimalista y rápido")

## Qué muestra

Formulario con `proveedor`, `tipoProveedor` (select), `responsable` (selector de usuario Clerk), `emailCuenta`, `fechaRenovacion` (opcional) y `notas`, acompañado de un texto de advertencia visual junto a los campos de texto libre: "No ingreses contraseñas ni tokens reales — solo metadata administrativa" (AC2, componente compartido con FE-005/FE-006).

## Rutas

No hay ruta dedicada. El formulario vive en un `Sheet` de shadcn/ui que se abre desde el botón "Nueva cuenta" en `/cuentas-proveedores` (lista) o "Editar" en `/cuentas-proveedores/[id]` (detalle) — alineado al principio "minimalista y rápido" (Vision #4): dar de alta un recurso no debe requerir navegar a una página nueva.

## Componentes

```
components/recursos/
  CuentaProveedorForm.tsx  → formulario; un solo componente para crear y editar (prop `mode`)
  SecretosWarning.tsx       → texto de advertencia compartido entre FE-004/FE-005/FE-006
```

## Wireframe

```
┌─ Sheet: Nueva cuenta de proveedor ────────┐
│ Proveedor        [___________________]    │
│ Tipo             [ cloud          ▾ ]     │
│ Responsable      [ Fernando       ▾ ]     │
│ Email de cuenta  [___________________]    │
│ Renovación       [  fecha (opcional) ]    │
│ Notas            [___________________]    │
│ ⚠ No ingreses contraseñas ni tokens reales│
│                                             │
│               [Cancelar]   [Guardar]       │
└─────────────────────────────────────────┘
```

## Comportamiento

- El botón "Nueva cuenta"/"Editar" solo es visible para roles Admin, Manager y Developer (F-1.2 AC5) — recordatorio: esto es solo UX, la validación real es server-side (BE-001, NF-001).
- `submit` llama a la mutation (`create` o `update`) envuelta en `try/catch`; error se muestra con `toast` de shadcn/ui, nunca `alert()` ni silenciado (patrón ARCH 3.4).
- Si el backend rechaza por `proveedor`/`emailCuenta` vacíos (BE-001 RN5, validado tanto en `create` como en `update`), el error se muestra con `toast` con el mensaje exacto del servidor: "Proveedor y email de la cuenta son requeridos". No hay validación de campo-vacío optimista en cliente que lo prevenga antes del submit — la fuente de verdad es el backend (mismo patrón que el nombre duplicado en FE-006).
- Botón de submit muestra estado de carga mientras la mutation está en curso (deshabilitado, evita doble submit).
- Al completar con éxito, el Sheet se cierra y la lista/detalle se actualiza sola por la reactividad de Convex — sin refetch manual.

## Responsive

El Sheet ocupa el ancho completo en mobile; panel lateral fijo en desktop.

## Accesibilidad

Cada input tiene un `label` asociado; errores de validación se anuncian vía `aria-live`; el foco queda atrapado dentro del Sheet mientras está abierto y regresa al botón que lo abrió al cerrarse.

## Paquetes

Ninguno adicional — validación con estado controlado de React y los componentes de formulario de shadcn/ui. No se introduce una librería de formularios (react-hook-form, etc.): no está en el stack aprobado (`02-ARCHITECTURE.md` §1); si el volumen de formularios lo justifica más adelante, se evalúa como una decisión de Architecture aparte, no se decide aquí.

## Contexto para el agente

- BE-001 (`cuentasProveedores.create`/`.update` — args exactos que el formulario debe enviar)
- ARCH-infrahub sección 3.4 (patrón de manejo de errores en cliente)
- FE-002 (la lista/detalle desde donde se abre este formulario)

## Definition of Done

- [x] `CuentaProveedorForm.tsx` y `SecretosWarning.tsx` implementados en `components/recursos/`
- [x] Botones de alta/edición ocultos para Viewer
- [x] Mutation envuelta en `try/catch` con `toast` en error
- [x] Texto de advertencia contra secretos visible junto a `notas` y `emailCuenta`
- [ ] Tests de este spec en passing (ver docs/project/07-tests/FE-004.md) — **parcial:** `T-FE004-U01` passing; `T-FE004-E01/E02` (Playwright) y `T-FE004-M01/M02` (manual) sin ejecutar, ver nota abajo
- [x] Status actualizado en 04-SPEC-INVENTORY y log en 08

> **Nota de cierre (2026-08-12):** implementación completa, gate verde. Decisión de fidelidad al spec: **ningún campo del formulario usa el atributo HTML `required`** — el texto "no hay validación de campo-vacío optimista en cliente... la fuente de verdad es el backend" (`Comportamiento`) se toma literal; un `required` nativo bloquearía el submit antes de que el backend pueda rechazar, rompiendo el flujo que `T-FE004-M02` y el propio `T-FE004-U01` verifican (este último, tal como está escrito en el spec, envía el formulario completamente vacío). `T-FE004-U01` (unit, mock de `useMutation`/`useOrgMembers`, `Toaster` real montado para que el toast aparezca en el DOM) escrito y passing. `T-FE004-E01`/`E02` (Playwright, `tests/e2e/fe-004.spec.ts`) y `T-FE004-M01`/`M02` (manual) sin ejecutar — mismo motivo que FE-001/002/003. Status se mantiene `approved`.

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-FE004-E01 | Admin/Manager/Developer crea una cuenta desde el formulario | E | happy |
| T-FE004-E02 | Viewer no ve el botón "Nueva cuenta" | E | error |
| T-FE004-U01 | Error del servidor se muestra con toast, no con alert | U | error |
| T-FE004-M01 | Advertencia contra secretos visible junto a los campos de texto libre | M | edge |
| T-FE004-M02 | `proveedor` o `emailCuenta` vacío (creación o edición) muestra el error del servidor vía toast | M | error |
