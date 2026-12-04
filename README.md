# SIGEDIN Académico

Base frontend local del taller para el rol Estudiante. Las vistas usan datos ficticios.

## Inicio local

Con Node.js 20.19+ en la rama 20, o 22.12+:

```sh
npm ci
npm run dev
```

Abre la dirección que imprime Vite, normalmente http://localhost:5173. Si PowerShell bloquea el script de npm, usa `npm.cmd`.

## Arquitectura

| Carpeta | Responsabilidad |
| --- | --- |
| `src/app/` | Layout, enrutador y catálogo del menú estudiantil. |
| `src/shared/` | Componentes de interfaz, variables de estilo, tema y perfil común. |
| `src/features/<módulo>/` | Vista, datos ficticios y componentes propios del módulo. |
| `tests/` | Pruebas Playwright en escritorio y móvil. |

Cada integrante puede trabajar en su carpeta de `features`. El catálogo de navegación requiere cambios al agregar o renombrar rutas. La malla se abre desde Plan de estudios y pertenece a ese módulo.

## Comprobaciones

```sh
npm run build
npx playwright install chromium
npm test
```

Las pruebas guardan capturas en `test-results/`. Para probar con una instalación existente de Edge, establece `SIGEDIN_BROWSER_CHANNEL=msedge` antes de ejecutar las pruebas.

## Alcance de esta base

- Orden y agrupación del menú estudiantil según las capturas.
- Inicio con indicadores académicos, horario ficticio filtrable por día y descarga semanal en PDF.
- Requisitos con progreso descriptivo, documentos de ejemplo y revisión completada.
- Plan con encabezado adaptable, boletines por semestre y navegación por semestre en la malla provisional.
- Temas claro y oscuro con persistencia local, perfil ficticio y navegación adaptable.
- Vistas provisionales para Registro de unidades y los demás módulos pendientes. La valoración y las dependencias de la malla quedan para etapas posteriores.
