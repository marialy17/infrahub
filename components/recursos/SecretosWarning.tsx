// components/recursos/SecretosWarning.tsx
//
// NF-003 / FE-004: advertencia visual junto a los campos de texto libre
// (`notas`, y `emailCuenta` en cuentas de proveedores) — no hay
// validación automática de contenido (decisión explícita de NF-003), la
// única defensa es esta guía visual. Compartido entre FE-004/005/006,
// no se reimplementa por formulario.
export function SecretosWarning() {
  return (
    <p role="alert" className="flex items-start gap-1.5 text-sm text-amber-700 dark:text-amber-400">
      <span aria-hidden="true">⚠</span>
      No ingreses contraseñas ni tokens reales — solo metadata administrativa.
    </p>
  );
}
