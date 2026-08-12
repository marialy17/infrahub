// tests/e2e/helpers.ts
//
// loginAs() real (no un stub que finge pasar) — inicia sesión vía el
// formulario de Clerk en /sign-in con credenciales de un usuario de
// prueba real por rol, leídas de env vars: E2E_ADMIN_EMAIL/PASSWORD,
// E2E_MANAGER_EMAIL/PASSWORD, E2E_DEVELOPER_EMAIL/PASSWORD,
// E2E_VIEWER_EMAIL/PASSWORD.
//
// Estos 4 usuarios (uno por rol, org role asignado en el dashboard de
// Clerk) todavía no existen/no están configurados — crearlos y setear
// las env vars es infraestructura pendiente, no algo que este archivo
// pueda resolver por sí solo. Falla con un mensaje explícito en vez de
// simular un login exitoso, para que un test roto por falta de
// configuración nunca se lea como "passing".
import type { Page } from "@playwright/test";

export type TestRole = "admin" | "manager" | "developer" | "viewer";

export async function loginAs(page: Page, role: TestRole): Promise<void> {
  const prefix = `E2E_${role.toUpperCase()}`;
  const email = process.env[`${prefix}_EMAIL`];
  const password = process.env[`${prefix}_PASSWORD`];

  if (!email || !password) {
    throw new Error(
      `loginAs("${role}") requiere las env vars ${prefix}_EMAIL y ${prefix}_PASSWORD ` +
        `(usuario de prueba real, con org role "${role}" asignado en el dashboard de Clerk). ` +
        "Ver tests/e2e/helpers.ts.",
    );
  }

  await page.goto("/sign-in");
  await page.getByLabel(/email/i).fill(email);
  await page.getByRole("button", { name: /continue|continuar/i }).click();
  await page.getByLabel(/password|contraseña/i).fill(password);
  await page.getByRole("button", { name: /continue|continuar/i }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"));
}
