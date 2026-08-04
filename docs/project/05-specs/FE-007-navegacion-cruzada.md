# FE-007: Navegación cruzada entre recursos relacionados

> **Tipo:** Frontend
> **Feature:** F-1.4 (Relaciones entre recursos)
> **ACs cubiertos:** F-1.4 AC1, AC2, AC3, AC4
> **Status:** approved
> **Dependencias:** FE-001, FE-002, FE-003 (las 3 vistas de detalle deben existir para tener dónde insertar la navegación)
> **Architecture ref:** ARCH-infrahub sección 4 (modelo de datos/relaciones), Vision principio 3 ("relaciones primero")

## Qué muestra

En cada vista de detalle (dominio, servidor, cuenta de proveedor), una sección "Relacionados" con enlaces funcionales (nunca texto plano) a los recursos conectados — materializa el principio "relaciones primero" de la Vision: cada recurso muestra explícitamente con qué otros está conectado.

## Rutas

No agrega rutas nuevas — inserta contenido en las rutas de detalle ya definidas en FE-001/FE-002/FE-003 (`/dominios/[id]`, `/servidores/[id]`, `/cuentas-proveedores/[id]`).

## Componentes

```
components/recursos/
  RelacionadosSection.tsx  → recibe una lista de {tipo, id, label} y renderiza enlaces con Link de Next.js
```

## Wireframe

```
─ Relacionados ────────────────────────────
Cuenta de proveedor:  → GoDaddy
Servidor:              → prod-web-01
```

```
─ Relacionados ────────────────────────────
Cuenta de proveedor:  → AWS
Dominios que apuntan aquí: → ejemplo.com, → otro.com
```

```
─ Relacionados ────────────────────────────
Servidores: → prod-web-01, → dev-api-02
Dominios:   → ejemplo.com
```

## Comportamiento

- **Dominio → detalle:** enlace a su cuenta de proveedor de registro y, si está vinculado, a su servidor (AC1).
- **Servidor → detalle:** enlace a la cuenta de proveedor que lo hospeda + lista de dominios que apuntan a él (AC2).
- **Cuenta de proveedor → detalle:** lista de todos los servidores y dominios vinculados a ella (AC3).
- Ninguna relación se muestra como texto plano no navegable — todas son `<Link>` funcionales (AC4).
- Si una lista de relacionados está vacía (ej. un servidor sin dominios apuntándole), se muestra "Ninguno" en vez de omitir la sección — para que quede claro que se revisó, no que falta.

## Responsive

Misma estructura en mobile, enlaces apilados verticalmente.

## Accesibilidad

Enlaces con foco visible y texto descriptivo (nunca "click aquí"); cada enlace usa el nombre del recurso, no su id.

## Paquetes

Ninguno adicional.

## Contexto para el agente

- BE-001, BE-002, BE-003 (`get` de las 3 ya resuelven las relaciones — este spec solo las renderiza, no las calcula)
- FE-001, FE-002, FE-003 (dónde se inserta `RelacionadosSection`)

## Definition of Done

- [ ] `RelacionadosSection.tsx` implementado en `components/recursos/`
- [ ] Insertado en las 3 vistas de detalle (dominio, servidor, cuenta de proveedor)
- [ ] Ninguna relación se muestra como texto plano — AC4 verificado en las 3 vistas
- [ ] Caso de lista vacía muestra "Ninguno", no se omite la sección
- [ ] Tests de este spec en passing (ver docs/project/07-tests/FE-007.md)
- [ ] Status actualizado en 04-SPEC-INVENTORY y log en 08

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-FE007-E01 | Desde un dominio, navegar a su cuenta de proveedor y servidor en un par de clics | E | happy |
| T-FE007-E02 | Desde un servidor, ver cuenta de proveedor y dominios que apuntan a él | E | happy |
| T-FE007-E03 | Desde una cuenta de proveedor, ver todos sus servidores y dominios vinculados | E | happy |
| T-FE007-M01 | Servidor sin dominios vinculados muestra "Ninguno", no texto plano ni sección omitida | M | edge |
