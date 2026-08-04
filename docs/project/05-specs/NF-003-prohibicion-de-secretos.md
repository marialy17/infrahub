# NF-003: Prohibición de almacenamiento de secretos reales

> **Tipo:** Non-functional
> **Feature:** (transversal)
> **ACs cubiertos:** NFR-3; F-1.1 AC9, F-1.2 AC2, F-1.3 AC6
> **Status:** approved
> **Dependencias:** Ninguna
> **Architecture ref:** ARCH-infrahub sección 4 (modelo de datos), 01-VISION.md principio 5

## Requisito

Ningún campo de `dominios`, `cuentasProveedores` o `servidores` puede diseñarse para almacenar contraseñas, tokens o secretos reales — el catálogo guarda metadata administrativa, nunca credenciales (Vision principio 5, "nunca credenciales reales").

## Criterio de cumplimiento

Revisión del schema de las 3 tablas (DA-001, DA-002, DA-003) confirma que ningún campo tiene ese propósito. El único campo de texto verdaderamente libre y sin estructura en las 3 tablas es `notas`; también `emailCuenta` en `cuentasProveedores` es texto libre pero con un propósito acotado (email de contacto de la cuenta, no un secreto). El riesgo de `notas` es el mismo en las 3 tablas, así que la advertencia visual aplica a los 3 formularios: F-1.2 AC2 (Cuentas de Proveedores), F-1.1 AC9 (Dominios) y F-1.3 AC6 (Servidores).

## Implementación

- Sin validación automática de contenido contra patrones de secretos en Fase 1 — decisión explícita de Requirements (F-1.2 AC2) para evitar sobreingeniería sobre este problema.
- Se confía en dos cosas: (1) que el schema no tenga campos diseñados para ese propósito (revisión de DA-001/002/003), y (2) el componente `SecretosWarning.tsx` (definido en FE-004, reutilizado en FE-005/FE-006) mostrando el texto de advertencia junto a cada campo de texto libre.

## Impacto

- DA-001, DA-002, DA-003: ningún campo nuevo se agrega a estas tablas sin pasar por esta revisión — un campo tipo `password`, `apiKey`, `token` o similar violaría este spec directamente.
- FE-004 (F-1.2 AC2), FE-006 (F-1.1 AC9), FE-005 (F-1.3 AC6): los tres formularios deben incluir `SecretosWarning.tsx` junto a su campo `notas`, cada uno respaldado por su propio AC en `03-PRODUCT-REQUIREMENTS.md` (F-1.1 AC9 y F-1.3 AC6 agregados 2026-08-04 al detectarse este gap de trazabilidad — pendientes de re-confirmación de Laly, ver changelog de `03-PRODUCT-REQUIREMENTS.md`).

## Verificación

Revisión manual en code review de cualquier cambio a los schemas DA-001/002/003 o a los formularios FE-004/005/006. No hay test automatizado de contenido — es una decisión explícita (F-1.2 AC2: "no hay validación automática... se confía en la guía visual"), no un gap.

## Contexto para el agente

- 01-VISION.md (principio 5, "nunca credenciales reales" — y "Qué NO es": "No almacena credenciales ni contraseñas reales")
- DA-001, DA-002, DA-003 (schemas a revisar)
- FE-004 (`SecretosWarning.tsx`, componente que materializa esta regla en UI)

## Definition of Done

- [ ] Confirmado que ningún campo de las 3 tablas está nombrado o documentado como propósito de credencial/token/secreto
- [ ] `SecretosWarning.tsx` presente en FE-004, FE-005 y FE-006
- [ ] Tests de este spec en passing (ver docs/project/07-tests/NF-003.md)
- [ ] Status actualizado en 04-SPEC-INVENTORY y log en 08

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-NF003-M01 | Advertencia visible en los 3 formularios junto a los campos de texto libre | M | happy |
| T-NF003-U01 | Ningún validator de `convex/schema.ts` usa un nombre de campo tipo password/token/apiKey | U | edge |
