# Ejemplo Nivel 07: Tests (proyecto Fractik)

> Documento de ejemplo del framework. Muestra el template `07-test.md` resuelto: el archivo de tests del spec BE-007 (con los 4 tipos representados usando también tests de FE-009 y FE-011). En un proyecto real cada spec tiene su archivo en `docs/project/07-tests/`, ej. `docs/project/07-tests/BE-007.md`.

---

# Tests de BE-007: CRUD mutations specs

> **Spec:** BE-007 (CRUD mutations specs)
> **Tests:** 5 (1 unit, 4 integration)
> **Última ejecución:** pendiente

---

## T-BE007-U01: Cross-org denegado en mutations

> **Tipo:** Unit
> **Categoría:** edge
> **Status:** defined

### Qué valida

Que las mutations de specs rechazan acceso a registros de otra organización retornando "Not found" sin revelar existencia. Valida RN de NF-002.

### Setup

- Crear spec "target" en org-B con orgId="org-B"
- Mock getAuthUser() para retornar orgId="org-A"

### Ejecución

```typescript
test("specs.update rejects cross-org access", async () => {
  const specInOrgB = await createSpec({ orgId: "org-B", title: "secret" });
  mockAuth({ orgId: "org-A" });

  await expect(
    specs.update({ specId: specInOrgB._id, title: "hacked" })
  ).rejects.toThrow("Not found");

  // Verificar que no se modificó
  const unchanged = await getSpec(specInOrgB._id);
  expect(unchanged.title).toBe("secret");
});
```

### Resultado esperado

- Throw "Not found" (no "Unauthorized")
- Datos originales sin modificar

---

## T-BE007-I01: Crear spec con campos válidos

> **Tipo:** Integration
> **Categoría:** happy
> **Status:** defined

### Qué valida

Que el flujo completo de creación de spec funciona: UI → mutation → DB → UI actualizada. Cubre F-2.4 AC1-AC3.

### Precondiciones

- Usuario autenticado en org-A
- Feature "Auth module" existe con 0 specs

### Steps

| # | Acción | Resultado esperado |
|---|---|---|
| 1 | Navegar a feature detail view de "Auth module" | Sección specs visible, vacía, botón "Agregar spec" |
| 2 | Click "Agregar spec" | Form aparece con campos: título, contenido, notas, constraints |
| 3 | Título: "Auth middleware", contenido: markdown con code block | Campos aceptan texto |
| 4 | Click "Guardar" | Form cierra, spec en lista con status "draft", toast de éxito |
| 5 | Recargar la página | Spec persiste con todos los campos correctos |

### Notas

Repetir el paso 4 verificando RN2: el status inicial siempre es "draft" aunque el form no lo exponga.

---

# Ejemplo tipo E (del archivo docs/project/07-tests/FE-011.md)

## T-FE011-E01: Navegación completa del árbol

> **Tipo:** E2E
> **Categoría:** happy
> **Status:** defined
> **Tool:** Playwright

### Qué valida

Que un usuario puede navegar la jerarquía completa del proyecto usando el árbol visual: expandir capabilities, ver features, navegar a detail view.

### Precondiciones

- Proyecto "test-project" con 2 capabilities, 3 features, 2 specs
- Usuario autenticado

### Script

```typescript
test("navigate full hierarchy", async ({ page }) => {
  await page.goto("/projects/test-project");
  await expect(page.getByText("Capability 1")).toBeVisible();

  // Expand capability
  await page.getByText("Capability 1").click();
  await expect(page.getByText("Feature 1.1")).toBeVisible();

  // Navigate to feature detail
  await page.getByText("Feature 1.1").click();
  await expect(page).toHaveURL(/features/);
  await expect(page.getByText("Specs")).toBeVisible();

  // Breadcrumb shows full path
  await expect(page.getByRole("navigation")).toContainText("test-project");
  await expect(page.getByRole("navigation")).toContainText("Capability 1");
});
```

### Resultado esperado

- Árbol renderiza todos los niveles
- Expand/collapse funciona
- Navegación a detail view funciona
- Breadcrumb refleja la ruta

---

# Ejemplo tipo M (del archivo docs/project/07-tests/FE-009.md)

## T-FE009-M01: Syntax highlighting en code blocks

> **Tipo:** Manual
> **Categoría:** happy
> **Status:** defined

### Qué valida

Que los code blocks dentro del markdown de un spec se renderizan con syntax highlighting correcto (colores para keywords, strings, comments).

### Precondiciones

- Spec existente con contenido que incluye code blocks en TypeScript, Python y JSON

### Procedimiento

| # | Acción | Verificar |
|---|---|---|
| 1 | Expandir spec card | Contenido markdown renderizado |
| 2 | Localizar code block TypeScript | Keywords (const, async, function) tienen color diferente al texto |
| 3 | Localizar code block Python | Keywords (def, import, class) tienen color diferente |
| 4 | Localizar code block JSON | Keys y values tienen colores diferentes |
| 5 | Cambiar a dark mode | Los colores de highlighting se adaptan al fondo oscuro |

### Criterio pass/fail

- Pass: al menos 3 lenguajes se renderizan con colores diferenciados para keywords vs strings vs comments
- Fail: code blocks se muestran como texto plano sin color, o los colores son ilegibles en dark mode
