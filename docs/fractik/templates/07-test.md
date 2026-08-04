# Fractik Template 07: Test (por tipo)

> **Nivel:** 07 de 08
> **Responde:** ¿Cómo se valida cada spec?
> **Responsable:** agente de AI genera, humano revisa
> **Input requerido:** 06-TEST-INVENTORY y el spec padre en `approved`
> **Output:** un archivo por spec en `docs/project/07-tests/{SPECID}.md`, con todos los tests de ese spec
> **Ejemplo completo:** `examples/07-test.md`

El archivo `docs/project/07-tests/{SPECID}.md` inicia con una cabecera mínima y concatena los tests del spec, cada uno con el sub-template de su tipo.

## Cabecera del archivo

```markdown
# Tests de {SPECID}: {título del spec}

> **Spec:** {SPECID} ({título})
> **Tests:** {n} ({u} unit, {i} integration, {e} e2e, {m} manual)
> **Última ejecución:** {YYYY-MM-DD} | pendiente
```

---

## Template U: Unit Test

```markdown
## T-{SPECID}-U{nn}: {Título}

> **Tipo:** Unit
> **Categoría:** happy | error | edge
> **Status:** defined | passing | failing | skipped | blocked

### Qué valida

{Una oración: qué propiedad o comportamiento aislado se testea. Si el spec
numeró reglas de negocio, referenciarlas: "Valida RN3".}

### Setup

{Mocks, fixtures, estado inicial.}

### Ejecución

```typescript
test("{descripción}", async () => {
  // arrange
  // act
  // assert
});
```

### Resultado esperado

{Qué debe pasar para que el test sea "passing".}
```

## Template I: Integration Test

```markdown
## T-{SPECID}-I{nn}: {Título}

> **Tipo:** Integration
> **Categoría:** happy | error | edge
> **Status:** defined | passing | failing | skipped | blocked

### Qué valida

{Qué flujo entre capas se testea.}

### Precondiciones

{Estado del sistema antes del test: datos que deben existir, usuario
loggeado, página inicial.}

### Steps

| # | Acción | Resultado esperado |
|---|---|---|
| 1 | {qué hace el usuario o sistema} | {qué debe suceder} |

### Notas

{Edge cases, timing, datos específicos.}
```

## Template E: E2E Test

```markdown
## T-{SPECID}-E{nn}: {Título}

> **Tipo:** E2E
> **Categoría:** happy | error | edge
> **Status:** defined | passing | failing | skipped | blocked
> **Tool:** {Playwright | Cypress | otro}

### Qué valida

{Qué escenario de usuario completo se testea en browser real.}

### Precondiciones

{Estado de la app, datos seed, usuario de test.}

### Script

```typescript
test("{descripción}", async ({ page }) => {
  // navegación
  // interacciones
  // assertions
});
```

### Resultado esperado

{Qué debe verse en el browser al final del test.}
```

## Template M: Manual Test

```markdown
## T-{SPECID}-M{nn}: {Título}

> **Tipo:** Manual
> **Categoría:** happy | error | edge
> **Status:** defined | passing | failing | skipped | blocked

### Qué valida

{Qué aspecto visual o de UX se valida que no se puede automatizar.}

### Precondiciones

{Setup necesario.}

### Procedimiento

| # | Acción | Verificar |
|---|---|---|
| 1 | {hacer} | {observar} |

### Criterio pass/fail

{Cuándo pasa vs falla. Lo más objetivo posible dentro de lo subjetivo.}
```

---

## Guía de llenado

- **El código del test es el contrato:** el agente que implementa debe poder copiar el bloque de ejecución/script casi literal a la suite del proyecto (herramientas definidas en el nivel 06).
- **Un test valida una cosa.** Si el título necesita "y", son dos tests.
- **Los E2E son caros:** reservarlos para los flujos de usuario críticos (1-3 por capability, no por spec).
- **Manual es último recurso:** solo lo que un assert no puede capturar (estética, sensación de fluidez, cross-browser visual).
- Al ejecutar tests durante la implementación, el agente actualiza el status aquí Y en la matriz del nivel 06.

## Checklist de completitud (por archivo de tests)

- [ ] Cabecera con conteo por tipo
- [ ] Cada test cumple la cobertura mínima definida en el nivel 06 (happy, error, edge según criticidad)
- [ ] Unit/E2E incluyen código ejecutable; Integration/Manual incluyen steps con resultado esperado por paso
- [ ] Cada test tiene categoría y status
- [ ] Los tests referencian reglas de negocio o ACs cuando aplica
