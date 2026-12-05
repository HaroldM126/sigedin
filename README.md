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
- **Inscribir Propuesta Grado** (`src/features/propuesta/`): convocatorias 2026 actualizadas, formulario modal de radicación con `localStorage`, seguimiento por 4 etapas, filtros y observaciones.
- **Horas sociales (Ciecyt)** (`src/features/horas-sociales/`): barra de progreso sobre 60 h, filtros, tarjetas móviles con supervisor visible, descarga de certificado PDF (`jsPDF`) y postulación a convocatorias abiertas.
- **Solicitudes** (`src/features/solicitudes/`): filtros por estado/tipo/búsqueda, observaciones visibles en rechazos, vista previa de adjuntos y formulario dinámico por tipo de trámite.
- **Paz y Salvo** (`src/features/paz-y-salvo/`): estado de las 7 dependencias institucionales, simulación de regularización en `2026-1` y generación de certificado digital PDF (`jsPDF`).
- Vista provisional únicamente para Registro de unidades y horario (`Pronto`).
