# FE-005: Formulario de alta/edición — Servidores (`app/servidores/`)

> **Tipo:** Frontend
> **Feature:** F-1.3 (Gestión de Servidores)
> **ACs cubiertos:** F-1.3 AC1, AC2, AC4
> **Status:** approved
> **Dependencias:** BE-002 (Backend de Servidores), BE-001 (para poblar el selector de cuenta de proveedor)
> **Architecture ref:** ARCH-infrahub sección 3.3, 3.4, Vision principio 4

## Qué muestra

Formulario con `nombre`, `cuentaProveedorId` (select poblado con `cuentasProveedores.list`), `ip` (opcional), `ambiente` (select dev/staging/prod) y `responsable`, con la misma advertencia contra secretos junto a `notas` (componente compartido con FE-004).

## Rutas

No hay ruta dedicada. Mismo patrón que FE-004: `Sheet` abierto desde "Nuevo servidor" en `/servidores` o "Editar" en `/servidores/[id]`.

## Componentes

```
components/recursos/
  ServidorForm.tsx  → formulario; un solo componente para crear y editar (prop `mode`)
```

`SecretosWarning.tsx` se reutiliza de FE-004.

## Wireframe

```
┌─ Sheet: Nuevo servidor ────────────────────┐
│ Nombre            [___________________]   │
│ Cuenta proveedor  [ AWS            ▾ ]    │
│ IP (opcional)     [___________________]   │
│ Ambiente          [ prod           ▾ ]    │
│ Responsable       [ Fernando       ▾ ]    │
│ Notas             [___________________]   │
│ ⚠ No ingreses contraseñas ni tokens reales │
│                                              │
│               [Cancelar]   [Guardar]        │
└──────────────────────────────────────────┘
```

## Comportamiento

- El botón "Nuevo servidor"/"Editar" solo es visible para Admin, Manager y Developer (F-1.3 AC4).
- El select de `cuentaProveedorId` se puebla con `useQuery(api.cuentasProveedores.list)` — si está vacío, el formulario muestra un aviso ("Registra una cuenta de proveedor antes de crear un servidor") en vez de permitir un submit que fallará en el backend (BE-002 RN1).
- `submit` envuelto en `try/catch`, error con `toast` (patrón ARCH 3.4).
- Si el backend rechaza por `nombre` vacío (BE-002 RN3, validado tanto en `create` como en `update`), el error se muestra con `toast` con el mensaje exacto del servidor: "El nombre del servidor es requerido". Sin validación de campo-vacío optimista en cliente — fuente de verdad es el backend.
- Botón de submit con estado de carga; éxito cierra el Sheet.

## Responsive

Igual que FE-004: Sheet full-width en mobile, panel lateral en desktop.

## Accesibilidad

Labels asociados, `aria-live` en errores, focus trap en el Sheet.

## Paquetes

Ninguno adicional (mismo criterio que FE-004).

## Contexto para el agente

- BE-002 (`servidores.create`/`.update` — args exactos)
- BE-001 (`cuentasProveedores.list` — para poblar el select)
- FE-004 (mismo patrón de Sheet + `SecretosWarning`, reutilizar)

## Definition of Done

- [x] `ServidorForm.tsx` implementado en `components/recursos/`
- [x] Botones de alta/edición ocultos para Viewer
- [x] Select de cuenta de proveedor maneja el caso de catálogo vacío
- [x] Mutation envuelta en `try/catch` con `toast` en error
- [ ] Tests de este spec en passing (ver docs/project/07-tests/FE-005.md) — **parcial:** los 4 son E2E/manual, ninguno ejecutado, ver nota abajo
- [x] Status actualizado en 04-SPEC-INVENTORY y log en 08

> **Nota de cierre (2026-08-12):** implementación completa, gate verde. FE-005 no tiene tests unit propios. `T-FE005-E01`/`E02` (Playwright, `tests/e2e/fe-005.spec.ts`) y `T-FE005-M01`/`M02` (manual) sin ejecutar — mismo motivo que el resto de Sprint 2 (sin usuarios de prueba de Clerk configurados). Status se mantiene `approved`.

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-FE005-E01 | Admin/Manager/Developer crea un servidor desde el formulario | E | happy |
| T-FE005-E02 | Viewer no ve el botón "Nuevo servidor" | E | error |
| T-FE005-M01 | Sin cuentas de proveedor registradas, el formulario avisa antes de permitir submit | M | edge |
| T-FE005-M02 | `nombre` vacío (creación o edición) muestra el error del servidor vía toast | M | error |
