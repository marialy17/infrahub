# Fractik Framework: Documentación de Sistemas

> **Versión:** 2.0
> **Fecha:** 2026-07-11
> **Propósito:** Framework de documentación para desarrollo de software con agentes de AI. Descompone un producto en 8 niveles trazables, desde la visión hasta el log de implementación, de modo que un AI coder o un ingeniero pueda trabajar con contexto preciso y sin ambigüedad.

---

## Qué es Fractik

Fractik estructura la definición de un producto como una jerarquía relacional:

```
Vision → Architecture → Requirements (Capabilities → Features → User Stories)
       → Spec Inventory → Specs → Test Inventory → Tests → Implementation Plan-Log
```

Cada documento tiene un ID, un status y una relación explícita con su padre. El resultado: cualquier agente puede responder "¿qué construyo, cómo, y cómo sé que quedó bien?" leyendo un conjunto acotado de archivos, y cualquier humano puede auditar qué está definido y qué falta.

## Los 8 niveles

| Nivel | Documento | Responde | ID | Template |
|---|---|---|---|---|
| 01 | Vision | ¿Por qué existe el producto? | `V-{slug}` | `templates/01-vision.md` |
| 02 | Architecture | ¿Con qué stack y bajo qué reglas se construye? | `ARCH-{slug}` | `templates/02-architecture.md` |
| 03 | Product Requirements | ¿Qué se construye? (capabilities, features, stories, ACs) | `REQ-{slug}` | `templates/03-product-requirements.md` |
| 04 | Spec Inventory | ¿Qué specs existen y qué ACs cubren? (trazabilidad) | `SPECS-{slug}` | `templates/04-spec-inventory.md` |
| 05 | Specs | ¿Cómo se implementa cada pieza? (NF/BE/FE/DA) | `{NF\|BE\|FE\|DA}-{nnn}` | `templates/05-spec.md` |
| 06 | Test Inventory | ¿Qué tests existen y qué specs cubren? (trazabilidad) | `TESTS-{slug}` | `templates/06-test-inventory.md` |
| 07 | Tests | ¿Cómo se valida cada spec? (U/I/E/M) | `T-{SPECID}-{U\|I\|E\|M}{nn}` | `templates/07-test.md` |
| 08 | Implementation Plan-Log | ¿Cuándo, quién y en qué estado está? | `IMPL-{slug}` | `templates/08-implementation-plan.md` |

Los niveles 01 a 03 los define el humano (con asistencia de AI). Los niveles 04 a 07 los puede generar un agente a partir del 03 y el 02, con revisión humana. El nivel 08 es un documento vivo que se actualiza durante la implementación.

## Instalación en un proyecto nuevo (2 pasos)

1. **Copia esta carpeta completa** a `docs/fractik/` en el proyecto:

   ```bash
   mkdir -p {proyecto}/docs/project
   cp -R fractik {proyecto}/docs/fractik
   ```

   `docs/project/` es donde vivirán los documentos generados de tu producto (si no la creas, el agente la crea al generar el primer documento).

2. **Conecta al agente:** copia el bloque de `claude-md-snippet.md` al `CLAUDE.md` del root del proyecto (créalo si no existe). Ese bloque le dice a Claude Code que lea `docs/fractik/AGENT.md` antes de documentar o implementar.

Con eso, la primera vez que le pidas a Claude Code "empecemos a documentar este proyecto" (o simplemente "¿qué sigue?"), el agente detectará que no existe `01-VISION.md`, te entrevistará con el guion del template 01, y de ahí en adelante seguirá el workflow nivel por nivel.

## Instalación en un proyecto que ya tiene código

Si vas a agregar Fractik a un proyecto en curso, cambian tres cosas respecto a la instalación limpia:

1. **Solo copias `docs/fractik/`.** El framework es lo único que se agrega; no sobrescribe nada de tu proyecto.

   ```bash
   cp -R fractik {tu-proyecto}/docs/fractik
   mkdir -p {tu-proyecto}/docs/project
   ```

2. **Tu `CLAUDE.md` ya existe: no lo reemplaces, agrégale el bloque.** Pega el contenido de `claude-md-snippet.md` al final del `CLAUDE.md` que ya tienes. Convive con tus reglas actuales; solo suma la instrucción de leer `AGENT.md`.

3. **No arrancas por specs vacíos: documentas en reversa.** Como ya hay código, el agente no debe inventar la Vision ni el Architecture. Pídele que documente lo que existe: la Vision por entrevista contigo, el Architecture leído de tu código real (stack, patrones, estructura de carpetas), y los Requirements reconstruidos desde los features que ya funcionan. El protocolo está en `AGENT.md` ("Documenta este proyecto" en un repo con código existente). Ojo: un spec de código ya construido solo pasa a `implemented` cuando le escribes y corres sus tests; documentarlo no lo vuelve verificado.

Opcional para mantenerlo ligero: la carpeta `examples/` es solo referencia. Si no la quieres en tu repo, puedes omitirla; el agente simplemente no tendrá ejemplos que consultar, pero los templates funcionan igual. Lo mínimo funcional es `AGENT.md`, `WORKFLOW.md`, `CONVENTIONS.md`, `MODEL-WORKFLOW.md`, `claude-md-snippet.md` y `templates/`.

## Estructura de carpetas en un proyecto

Dos carpetas hermanas bajo `docs/`, con roles opuestos: `fractik/` es el framework (SE LEE, nunca se escribe) y `project/` son los documentos de TU producto (SE ESCRIBEN, generados con los templates):

```
{proyecto}/
├── CLAUDE.md                          ← derivado de 02-ARCHITECTURE (sección 7)
└── docs/
    ├── fractik/                       ══ EL FRAMEWORK (solo lectura) ══
    │   ├── README.md                  ← este documento (humanos: empezar aquí)
    │   ├── AGENT.md                   ← agentes: empezar aquí (protocolo de arranque)
    │   ├── WORKFLOW.md                ← procedimiento paso a paso con gates
    │   ├── CONVENTIONS.md             ← IDs, statuses, naming
    │   ├── MODEL-WORKFLOW.md          ← estrategia de modelos (Fable documenta/revisa, Sonnet codea) + política de /clear
    │   ├── claude-md-snippet.md       ← bloque para el CLAUDE.md del proyecto
    │   ├── templates/                 ← formatos con placeholders {así}; NUNCA se llenan aquí
    │   └── examples/                  ← templates resueltos de OTRO producto; solo referencia
    │
    └── project/                       ══ TU PROYECTO (aquí se genera todo) ══
        ├── 01-VISION.md
        ├── 02-ARCHITECTURE.md
        ├── 03-PRODUCT-REQUIREMENTS.md
        ├── 04-SPEC-INVENTORY.md
        ├── 05-specs/
        │   ├── NF-001-{slug}.md       ← un archivo por spec
        │   ├── DA-001-{slug}.md
        │   ├── BE-001-{slug}.md
        │   └── FE-001-{slug}.md
        ├── 06-TEST-INVENTORY.md
        ├── 07-tests/
        │   └── BE-001.md              ← un archivo por spec, con todos sus tests
        └── 08-IMPLEMENTATION-PLAN.md
```

Reglas de la estructura:

1. **`docs/fractik/` nunca se edita.** Templates y ejemplos no se modifican ni se llenan in-place. Si el framework mejora, se reemplaza la carpeta completa por la versión nueva (por eso ningún contenido del proyecto puede vivir dentro de ella).
2. **`docs/project/` es el único lugar donde se generan documentos.** Si un archivo con contenido de tu producto está fuera de `docs/project/` (o del CLAUDE.md derivado), está en el lugar equivocado.
3. Los documentos generados usan MAYÚSCULAS con prefijo numérico (`01-VISION.md`) para que el orden de lectura sea evidente; el framework usa kebab-case en minúsculas (`01-vision.md`). El casing te dice de un vistazo qué estás viendo.
4. Cada spec es un archivo individual en `05-specs/`. Cada archivo de `07-tests/` agrupa todos los tests de un spec (el nombre del archivo es el ID del spec).
5. El `CLAUDE.md` del repo se deriva de la sección 7 del Architecture. Cuando el Architecture cambia, el `CLAUDE.md` se regenera.

## Instrucciones para AI coders

El punto de entrada operativo para agentes es `AGENT.md`: contiene el protocolo de arranque (cómo detectar el estado del proyecto, tabla de decisión de qué sigue) y las reglas duras. Lo que sigue es el resumen; en caso de duda, AGENT.md manda.

### Para GENERAR documentación de un proyecto

1. Lee `WORKFLOW.md` (procedimiento y gates) y `CONVENTIONS.md` (IDs y statuses).
2. Trabaja nivel por nivel, en orden. No generes el nivel N si el N-1 no está en status `approved`.
3. Para cada nivel: lee el template en `templates/`, consulta el ejemplo en `examples/` solo si necesitas ver el patrón resuelto, y genera el documento en la ruta indicada arriba.
4. Al terminar cada documento, corre su checklist de completitud (incluida al final de cada template) y repórtala al humano antes de pedir aprobación.
5. Nunca inventes contenido de negocio: si falta información para llenar una sección, pregunta. Las secciones con placeholders `{así}` requieren decisión humana o dato real.

### Para IMPLEMENTAR un spec (work unit)

Orden de lectura mínimo para implementar el spec `X`:

1. `CLAUDE.md` del repo (convenciones operativas)
2. `docs/project/05-specs/{X}.md` (qué construir)
3. `docs/project/07-tests/{X}.md` (cómo se valida)
4. Secciones 3 (Patrones) y 4 (Modelo de datos) de `docs/project/02-ARCHITECTURE.md` si el spec las referencia
5. El feature padre en `docs/project/03-PRODUCT-REQUIREMENTS.md` solo si necesitas contexto de producto

No cargues los 8 documentos completos: el paquete de contexto de un work unit son los 5 puntos anteriores.

Al terminar la implementación, actualiza en este orden:

1. Status del spec en `04-SPEC-INVENTORY.md` (`approved` → `implemented`)
2. Status de los tests en `06-TEST-INVENTORY.md` (`defined` → `passing`/`failing`)
3. Log y dashboard en `08-IMPLEMENTATION-PLAN.md` (entrada con fecha, spec, resultado, defectos encontrados)

Un spec NO está `done` si sus tests no están `passing`. Si encontraste un defecto, regístralo como `DEF-{nnn}` en el nivel 08 antes de cerrar la sesión.

## Instrucciones para ingenieros

El flujo humano típico es: escribir la Vision con el template 01, aprobar; definir Architecture y Requirements en paralelo (templates 02 y 03), aprobar; dejar que el agente genere los inventarios y specs (04 a 07), revisar y aprobar; y despachar specs a agentes conforme el plan (08). El detalle de cada fase, con criterios de entrada y salida, está en `WORKFLOW.md`.

Regla de oro: si un agente tuvo que preguntarte algo durante la implementación, esa respuesta pertenece a un documento. Agrégala al spec o al Architecture, no la dejes en el chat.

## Principios del framework

1. **Contexto como producto:** el objetivo de documentar no es el documento, es el paquete de contexto que un agente puede consumir sin ambigüedad.
2. **Trazabilidad total:** todo AC tiene spec, todo spec tiene test, todo test tiene status. Los inventarios (04 y 06) existen para hacer los gaps visibles.
3. **Estructura progresiva:** no se requiere todo definido desde el día uno, pero los gaps deben ser visibles en todo momento.
4. **Documentos vivos con dueño claro:** los niveles 01 a 03 los aprueba el humano; 04 a 07 los genera el agente y los revisa el humano; 08 lo actualiza quien implementa.
5. **Un solo lugar para cada verdad:** las convenciones de código viven en el Architecture (y su derivado CLAUDE.md), los ACs en Requirements, el estado en el nivel 08. No duplicar.
