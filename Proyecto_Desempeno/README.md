# SpaceX Flight Control Center
### Proyecto de Desempeño · SENA Formación Complementaria · Curso 3406211

---

**Aprendiz:** Santiago Hernandez Galeano
**Programa:** Formación Complementaria · JavaScript
**Ficha:** 3406211
**Instructor:** Mauricio Rivero

---

## Descripción del Proyecto

Sistema web de monitoreo y gestión de lanzamientos espaciales de SpaceX. Permite registrar vuelos programados, monitorear su estado en tiempo real, editar registros, cancelar lanzamientos y visualizar estadísticas operativas. La interfaz detecta automáticamente cuando un lanzamiento alcanza su fecha y cambia su estado sin intervención del usuario.

---

## Estructura del Proyecto

```
Proyecto_Desempeno/
├── spacex_control_vuelos.html   ← Interfaz de usuario (no modificar)
├── css/
│   └── styles-vuelos.css        ← Estilos (no modificar)
├── js/
│   └── control-vuelos.js        ← Lógica JavaScript implementada
├── ENUNCIADO.md                 ← Enunciado y rúbrica
└── README.md                    ← Este archivo
```

---

## Cómo Ejecutar

1. Clonar o descargar el repositorio.
2. Abrir `spacex_control_vuelos.html` directamente en Chrome o Firefox.
3. No se requiere servidor, instalación ni dependencias adicionales.
4. Presionar **F12** para abrir las herramientas de desarrollo y ver la consola.

---

## Funcionalidades Implementadas

### Registrar un lanzamiento
1. Completar los 4 campos del formulario: nombre de serie, tipo de cohete, fecha/hora y objetivo.
2. Hacer clic en **REGISTRAR LANZAMIENTO**.
3. La tarjeta aparece en el grid con estado **PENDIENTE** y un ID generado automáticamente.
4. Si algún campo está vacío, la aplicación informa al usuario y no registra.

> La fecha debe ser futura para que el lanzamiento permanezca en PENDIENTE. Si la fecha ya pasó, el sistema la detectará automáticamente y la marcará como LANZADO.

### Editar un lanzamiento
1. Hacer clic en **EDITAR** en la tarjeta deseada (solo disponible para PENDIENTE).
2. El formulario carga los datos actuales del registro.
3. Modificar los campos necesarios y hacer clic en **ACTUALIZAR LANZAMIENTO**.
4. Para cancelar sin guardar, hacer clic en **CANCELAR EDICIÓN**.

### Cancelar un lanzamiento
- Hacer clic en **CANCELAR** en la tarjeta deseada (solo disponible para PENDIENTE).
- El estado cambia a **CANCELADO** inmediatamente.

### Cambio automático a LANZADO
- La aplicación revisa cada segundo si algún lanzamiento pendiente alcanzó su fecha programada.
- Cuando se cumple la fecha, el estado cambia a **LANZADO** automáticamente sin acción del usuario.

### Filtrar por estado
- Usar los botones **TODOS / PENDIENTE / LANZADO / CANCELADO** para filtrar las tarjetas visibles.
- El contador de registros se actualiza al cambiar el filtro.

---

## Modelo del Objeto Lanzamiento

```javascript
{
  id:       "SX-2026-001",          // String — generado automáticamente
  nombre:   "STARLINK-GROUP-9-1",   // String — nombre de la serie
  tipo:     "falcon",               // String — falcon | falcon-heavy | starship
  fecha:    "2026-06-15T14:30",     // String — formato datetime-local
  objetivo: "Despliegue Starlink",  // String — descripción del objetivo
  estado:   "pendiente"             // String — pendiente | lanzado | cancelado
}
```

---

## Conceptos JavaScript Aplicados

| Unidad | Concepto | Aplicación en el proyecto |
|---|---|---|
| 1 | `const` y `let` | Almacén, referencias DOM, variables de control |
| 2 | Tipos de datos | Strings para IDs/nombres, Numbers para fechas, Booleans para validaciones |
| 3 | Arrays y objetos literales | `almacen[]` y cada objeto lanzamiento |
| 4 | Operadores de comparación, lógicos y ternario | Validaciones, filtros, clases CSS dinámicas |
| 5 | Funciones, arrow functions, `forEach`, `filter`, `find` | Todas las funciones del sistema |
| 6 | `if/else`, `try/catch` | Validación del formulario, cambios de estado |
| 7 | DOM, eventos, `setInterval`, `classList` | Renderizado, filtros, reloj, hover |

---

## Secciones del Archivo `control-vuelos.js`

| Sección | Contenido |
|---|---|
| 1 | Almacén de datos — `almacen[]`, `contadorId`, `filtroActivo` |
| 2 | Referencias al DOM — todos los `getElementById` |
| 3 | `generarId()` — genera IDs tipo `SX-2026-001` |
| 4 | `actualizarReloj()` — reloj UTC en formato `HH:MM:SSZ` |
| 5 | `actualizarEstadisticas()` — contadores por estado con `filter()` |
| 6 | `crearTarjeta()` + `renderizarTarjetas()` — construcción DOM con `createElement` |
| 7 | `aplicarFiltro()` — filtrado por estado + delegación de eventos |
| 8 | `cancelarLanzamiento()` + `monitorearFechas()` — manejo de estados |
| 9 | `modoEdicion()`, `salirModoEdicion()`, listener `submit` — formulario completo |
| 10 | Inicialización — arranque de reloj, render inicial y dos `setInterval` |

---

## Autor

**Santiago Hernandez Galeano**
Aprendiz SENA · Formación Complementaria JavaScript · 2026
