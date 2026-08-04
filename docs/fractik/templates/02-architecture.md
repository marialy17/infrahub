# Fractik Template 02: Architecture

> **Nivel:** 02 de 08
> **Responde:** ¿Con qué stack y bajo qué reglas se construye?
> **Responsable:** humano (líder técnico), con AI como asistente
> **Input requerido:** 01-VISION en status `approved`
> **Output:** `docs/project/02-ARCHITECTURE.md` + `CLAUDE.md` derivado en el root del repo
> **Ejemplo completo:** `examples/02-architecture.md`

---

## Template

```markdown
# Architecture: {Nombre del Producto}

> **ID:** ARCH-{slug}
> **Versión:** {n}
> **Fecha:** {YYYY-MM-DD}
> **Autor:** {nombre}
> **Status:** draft | reviewed | approved
> **Padre:** V-{slug}

---

## 1. Stack

{Tabla de cada componente del stack con la tecnología elegida y una razón
corta de por qué. No justificaciones genéricas ("es popular"). Razones
específicas al producto: qué problema de ESTE producto resuelve.}

| Capa | Tecnología | Por qué (para este producto) |
|---|---|---|
| {capa} | {tech} | {razón específica} |

## 2. Decisiones de Arquitectura (ADRs)

{Cada decisión que afecta cómo se construye el producto. Formato ADR
simplificado. Solo decisiones que alguien podría cuestionar, no obviedades.
Mínimo 3 para un producto real.}

### AD-{n}: {Título de la decisión}

- **Contexto:** {¿Qué situación llevó a esta decisión?}
- **Decisión:** {¿Qué decidimos?}
- **Alternativas descartadas:** {¿Qué más consideramos y por qué no?}
- **Consecuencias:** {¿Qué implica? Trade-offs, deudas asumidas.}

## 3. Patrones y Convenciones

{Reglas que todo el código del proyecto sigue. Esta sección se traduce
directamente al CLAUDE.md del repo. Si un agente o desarrollador tiene que
preguntarse "¿cómo nombro esto?" o "¿dónde va este archivo?", la respuesta
debe estar aquí.}

### 3.1 Estructura de proyecto

{Árbol de directorios con descripción de cada carpeta.}

### 3.2 Naming conventions

{Tabla: archivos, componentes, funciones, variables, tablas, índices,
branches, commits, ENV vars, IDs de producto.}

### 3.3 Patrones de código

{Code snippets canónicos de los patrones recurrentes del stack: cómo se
escribe un query, una mutation, un componente, un hook, un test. El agente
copia estos patrones, no los inventa.}

### 3.4 Manejo de errores

{Estrategia server y client: dónde se capturan, cómo se muestran al usuario,
cómo se loggean.}

### 3.5 Seguridad y auth

{Patrón de autenticación, autorización, multi-tenancy. Cómo se valida en
cada capa. Qué NUNCA se debe hacer (ej. revelar existencia de registros
de otro tenant).}

### 3.6 Logging y observabilidad

{Qué se loggea, con qué formato y nivel, dónde se consulta. Cómo se detecta
que algo falló en producción antes de que lo reporte un usuario.}

## 4. Modelo de datos

{Vista general: entidades principales, relaciones (diagrama ASCII o Mermaid)
y reglas de integridad globales (cascades, unicidad, multi-tenancy).
El schema detallado por tabla vive en los specs DA-*.}

## 5. Integraciones

{Sistemas externos. Para cada uno: qué hace, cómo se conecta, y qué pasa
si falla (hard dependency vs degradación).}

| Sistema | Propósito | Conexión | Si falla |
|---|---|---|---|

## 6. Ambientes y Deploy

### 6.1 Ambientes

{Tabla: ambiente, branch, URL, backend, datos.}

### 6.2 CI/CD

{Pipeline: qué se corre, cuándo, qué bloquea un merge.}

### 6.3 Branch strategy

{Diagrama de branches, naming, protecciones, política de merge.}

## 7. CLAUDE.md derivado

{Este documento genera el CLAUDE.md del repo: la versión operativa que el
agente lee en cada sesión. Debe contener: stack y versiones, comandos (dev,
build, lint, typecheck, test), convenciones de naming, estructura de
directorios, reglas duras, y los patrones de código de la sección 3.3.
La sección 3 de este documento es la fuente de verdad; cuando cambia,
el CLAUDE.md se regenera.}

## Changelog

- v{n} ({YYYY-MM-DD}): {qué cambió y por qué}
```

---

## Guía de llenado

- **ADRs:** el criterio para incluir una decisión es "¿alguien podría razonablemente haber decidido lo contrario?". Documentar la alternativa descartada vale tanto como la decisión: evita re-litigar en el futuro.
- **Sección 3 es para agentes:** escríbela como instrucciones ejecutables, no como prosa descriptiva. Un snippet canónico vale más que tres párrafos.
- **Modelo de datos:** aquí solo la vista de conjunto; resistir la tentación de detallar schemas (eso es nivel 05, specs DA).
- **Prueba de fuego:** un agente nuevo, con solo este documento y el CLAUDE.md, debe poder implementar un spec sin hacer preguntas de convenciones.

## Checklist de completitud

### Stack y decisiones
- [ ] Tabla de stack con razón específica al producto por cada capa
- [ ] Al menos 3 ADRs documentadas (decisiones no obvias)
- [ ] Cada ADR tiene contexto, decisión, alternativas y consecuencias

### Convenciones
- [ ] Estructura de proyecto con descripción de cada carpeta
- [ ] Naming conventions para todos los tipos de artefactos
- [ ] Al menos un code snippet canónico por patrón recurrente
- [ ] Estrategia de manejo de errores (server + client)
- [ ] Patrón de seguridad/auth documentado
- [ ] Logging y observabilidad definidos

### Modelo y despliegue
- [ ] Diagrama de modelo de datos con relaciones
- [ ] Reglas de integridad globales (cascades, constraints)
- [ ] Tabla de integraciones con comportamiento en falla
- [ ] Tabla de ambientes
- [ ] Pipeline de CI/CD documentado
- [ ] Branch strategy con naming y protecciones

### Derivados
- [ ] CLAUDE.md generado y colocado en el root del repo
- [ ] Las convenciones bastan para que un agente nuevo implemente sin preguntar
