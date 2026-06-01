/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║   SPACEX FLIGHT CONTROL CENTER                                  ║
 * ║   Proyecto de Desempeño · SENA Formación Complementaria 3406211 ║
 * ║   Archivo: js/control-vuelos.js                                 ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

'use strict';

/* ══════════════════════════════════════════════════════════════
   SECCIÓN 1 · ALMACÉN DE DATOS
   ══════════════════════════════════════════════════════════════ */

const almacen = [];         // Array — guarda todos los objetos lanzamiento
let contadorId = 0;         // Number — se incrementa con cada nuevo registro
let filtroActivo = 'todos'; // String — filtro seleccionado actualmente


/* ══════════════════════════════════════════════════════════════
   SECCIÓN 2 · REFERENCIAS AL DOM
   ══════════════════════════════════════════════════════════════ */

const elReloj              = document.getElementById('reloj-principal');
const elContadorTopbar     = document.getElementById('contador-lanzamientos');
const elFormulario         = document.getElementById('form-lanzamiento');
const elInputNombre        = document.getElementById('input-nombre-serie');
const elSelectTipo         = document.getElementById('select-tipo-cohete');
const elInputFecha         = document.getElementById('input-fecha-lanzamiento');
const elInputObjetivo      = document.getElementById('input-objetivo-mision');
const elInputIdEdicion     = document.getElementById('input-id-edicion');
const elBtnRegistrar       = document.getElementById('btn-registrar');
const elBtnCancelarEdicion = document.getElementById('btn-cancelar-edicion');
const elStatPendientes     = document.getElementById('stat-pendientes');
const elStatLanzados       = document.getElementById('stat-lanzados');
const elStatCancelados     = document.getElementById('stat-cancelados');
const elStatTotal          = document.getElementById('stat-total');
const elGrupoFiltros       = document.getElementById('grupo-filtros');
const elContadorVisibles   = document.getElementById('contador-visibles');
const elGrid               = document.getElementById('grid-lanzamientos');
const elEstadoVacio        = document.getElementById('estado-vacio');


/* ══════════════════════════════════════════════════════════════
   SECCIÓN 3 · GENERADOR DE ID ÚNICO
   Retorna un string formato "SX-2026-001" usando el año UTC
   y el contador rellenado con ceros a la izquierda (padStart).
   ══════════════════════════════════════════════════════════════ */

function generarId() {
  contadorId++;
  const anio   = new Date().getUTCFullYear();
  const numero = String(contadorId).padStart(3, '0');
  return 'SX-' + anio + '-' + numero;
}


/* ══════════════════════════════════════════════════════════════
   SECCIÓN 4 · RELOJ UTC EN TIEMPO REAL
   Lee horas, minutos y segundos UTC y los escribe en el DOM
   con formato HH:MM:SSZ. setInterval la llama cada segundo.
   ══════════════════════════════════════════════════════════════ */

function actualizarReloj() {
  const ahora = new Date();
  const hh    = String(ahora.getUTCHours()).padStart(2, '0');
  const mm    = String(ahora.getUTCMinutes()).padStart(2, '0');
  const ss    = String(ahora.getUTCSeconds()).padStart(2, '0');
  elReloj.textContent = hh + ':' + mm + ':' + ss + 'Z';
}


/* ══════════════════════════════════════════════════════════════
   SECCIÓN 5 · ESTADÍSTICAS
   Usa filter() para contar objetos por estado en el almacén
   y actualiza los 4 contadores del panel más el de la topbar.
   ══════════════════════════════════════════════════════════════ */

function actualizarEstadisticas() {
  const pendientes = almacen.filter(function(l) { return l.estado === 'pendiente'; }).length;
  const lanzados   = almacen.filter(function(l) { return l.estado === 'lanzado';   }).length;
  const cancelados = almacen.filter(function(l) { return l.estado === 'cancelado'; }).length;
  const total      = almacen.length;

  elStatPendientes.textContent = pendientes;
  elStatLanzados.textContent   = lanzados;
  elStatCancelados.textContent = cancelados;
  elStatTotal.textContent      = total;
  elContadorTopbar.textContent = pendientes;
}


/* ══════════════════════════════════════════════════════════════
   SECCIÓN 7 · FILTRADO POR ESTADO
   Declarada antes de renderizarTarjetas porque esta la llama.
   Muestra u oculta tarjetas leyendo data-estado. Marca el botón
   activo con classList.toggle y actualiza el contador visible.
   ══════════════════════════════════════════════════════════════ */

function aplicarFiltro(filtro) {
  filtroActivo = filtro;

  const todasLasTarjetas = elGrid.querySelectorAll('.organism-launch-card');
  let visibles = 0;

  todasLasTarjetas.forEach(function(tarjeta) {
    const debeVerse = filtro === 'todos' || tarjeta.dataset.estado === filtro;
    tarjeta.style.display = debeVerse ? '' : 'none';
    if (debeVerse) { visibles++; }
  });

  elContadorVisibles.textContent = visibles + ' REGISTRO' + (visibles !== 1 ? 'S' : '');

  const botonesFiltro = elGrupoFiltros.querySelectorAll('.atom-btn--filter');
  botonesFiltro.forEach(function(btn) {
    btn.classList.toggle('atom-btn--filter-active', btn.dataset.filter === filtro);
  });
}

// Delegación de eventos en el contenedor de filtros
elGrupoFiltros.addEventListener('click', function(evento) {
  const boton = evento.target.closest('[data-filter]');
  if (boton) {
    aplicarFiltro(boton.dataset.filter);
  }
});


/* ══════════════════════════════════════════════════════════════
   SECCIÓN 6 · RENDERIZADO DE TARJETAS
   crearTarjeta() construye el <article> completo con createElement
   sin usar innerHTML para toda la tarjeta.
   Los botones EDITAR y CANCELAR nunca se deshabilitan visualmente;
   la lógica de si aplica o no se maneja dentro de cada función.
   renderizarTarjetas() limpia el grid, itera con forEach e inserta.
   ══════════════════════════════════════════════════════════════ */

function crearTarjeta(lanzamiento) {

  // ── Artículo raíz ──────────────────────────────────────────
  const article = document.createElement('article');
  article.className = 'organism-launch-card organism-launch-card--' + lanzamiento.estado;
  article.dataset.id     = lanzamiento.id;
  article.dataset.tipo   = lanzamiento.tipo;
  article.dataset.estado = lanzamiento.estado;

  // ── Cabecera: ID + badge ────────────────────────────────────
  const header = document.createElement('div');
  header.className = 'molecule-card-header';

  const spanId = document.createElement('span');
  spanId.className   = 'molecule-card-header__id atom-mono';
  spanId.textContent = lanzamiento.id;

  const badge = document.createElement('span');
  badge.className   = 'atom-badge atom-badge--' + lanzamiento.estado;
  badge.textContent = lanzamiento.estado.toUpperCase();

  header.appendChild(spanId);
  header.appendChild(badge);

  // ── Cuerpo: datos del lanzamiento ──────────────────────────
  const body = document.createElement('div');
  body.className = 'molecule-card-body';

  const divNombre = document.createElement('div');
  divNombre.className   = 'molecule-card-body__name';
  divNombre.textContent = lanzamiento.nombre;

  // Operador ternario anidado: convierte el value del select al nombre legible
  const nombreTipo = lanzamiento.tipo === 'falcon'
    ? 'FALCON 9'
    : lanzamiento.tipo === 'falcon-heavy'
      ? 'FALCON HEAVY'
      : 'STARSHIP';

  const divTipo = document.createElement('div');
  divTipo.className   = 'molecule-card-body__type';
  divTipo.textContent = nombreTipo;

  const divObjetivo = document.createElement('div');
  divObjetivo.className   = 'molecule-card-body__objective';
  divObjetivo.textContent = lanzamiento.objetivo;

  const divFecha = document.createElement('div');
  divFecha.className   = 'molecule-card-body__date atom-mono';
  divFecha.textContent = lanzamiento.fecha.replace('T', ' ');

  body.appendChild(divNombre);
  body.appendChild(divTipo);
  body.appendChild(divObjetivo);
  body.appendChild(divFecha);

  // ── Pie: botones de acción ─────────────────────────────────
  // IMPORTANTE: los botones NO se deshabilitan con .disabled
  // La lógica de si aplica la acción se verifica dentro de cada función
  const footer = document.createElement('div');
  footer.className = 'molecule-card-footer';

  const btnEditar = document.createElement('button');
  btnEditar.className      = 'atom-btn atom-btn--secondary atom-btn--sm';
  btnEditar.dataset.action = 'editar';
  btnEditar.dataset.id     = lanzamiento.id;
  btnEditar.textContent    = 'EDITAR';

  const btnCancelar = document.createElement('button');
  btnCancelar.className      = 'atom-btn atom-btn--danger atom-btn--sm';
  btnCancelar.dataset.action = 'cancelar';
  btnCancelar.dataset.id     = lanzamiento.id;
  btnCancelar.textContent    = 'CANCELAR';

  // Eventos de clic — la verificación de estado se hace dentro de cada función
  btnEditar.addEventListener('click', function() {
    modoEdicion(lanzamiento.id);
  });

  btnCancelar.addEventListener('click', function() {
    cancelarLanzamiento(lanzamiento.id);
  });

  footer.appendChild(btnEditar);
  footer.appendChild(btnCancelar);

  // ── Eventos hover con addEventListener — RF-06 ─────────────
  // Se agrega/quita la clase is-hovered con mouseover y mouseout
  // NO se usa CSS :hover (requisito del enunciado)
  article.addEventListener('mouseover', function() {
    article.classList.add('is-hovered');
  });

  article.addEventListener('mouseout', function() {
    article.classList.remove('is-hovered');
  });

  // ── Ensamblar la tarjeta ───────────────────────────────────
  article.appendChild(header);
  article.appendChild(body);
  article.appendChild(footer);

  return article;
}


function renderizarTarjetas() {
  // Eliminar tarjetas previas sin tocar el nodo #estado-vacio
  const tarjetasExistentes = elGrid.querySelectorAll('.organism-launch-card');
  tarjetasExistentes.forEach(function(t) { t.remove(); });

  if (almacen.length === 0) {
    elEstadoVacio.style.display = 'flex';
  } else {
    elEstadoVacio.style.display = 'none';
    almacen.forEach(function(lanzamiento) {
      elGrid.appendChild(crearTarjeta(lanzamiento));
    });
  }

  aplicarFiltro(filtroActivo);
  actualizarEstadisticas();
}


/* ══════════════════════════════════════════════════════════════
   SECCIÓN 8 · MANEJO DE ESTADOS
   cancelarLanzamiento() usa find() para localizar el objeto,
   verifica que sea pendiente y cambia su estado a "cancelado".
   monitorearFechas() compara cada fecha pendiente con el momento
   actual y cambia a "lanzado" si ya se cumplió. Solo re-renderiza
   si hubo al menos un cambio (optimización con boolean huboCambio).
   ══════════════════════════════════════════════════════════════ */

function cancelarLanzamiento(id) {
  const lanzamiento = almacen.find(function(l) { return l.id === id; });

  // Verificar existencia y estado antes de actuar
  if (lanzamiento && lanzamiento.estado === 'pendiente') {
    lanzamiento.estado = 'cancelado';
    renderizarTarjetas();
  } else if (lanzamiento && lanzamiento.estado !== 'pendiente') {
    alert('Solo se pueden cancelar lanzamientos en estado PENDIENTE.');
  }
}

function monitorearFechas() {
  const ahora = new Date();
  let huboCambio = false;

  almacen.forEach(function(lanzamiento) {
    if (lanzamiento.estado === 'pendiente') {
      // Convertir el string datetime-local a objeto Date para comparar
      const fechaProgramada = new Date(lanzamiento.fecha);
      if (fechaProgramada <= ahora) {
        lanzamiento.estado = 'lanzado';
        huboCambio = true;
      }
    }
  });

  // Solo re-renderizar si hubo cambios para no sobrecargar el DOM
  if (huboCambio) {
    renderizarTarjetas();
  }
}


/* ══════════════════════════════════════════════════════════════
   SECCIÓN 9 · FORMULARIO — REGISTRAR Y EDITAR
   modoEdicion() carga datos del objeto en el formulario y guarda
   el id en el campo oculto para que submit sepa que es edición.
   salirModoEdicion() limpia todo y restaura el modo registro.
   El listener submit usa try/catch: valida campos, decide si
   crear nuevo objeto (push) o actualizar el existente (find).
   ══════════════════════════════════════════════════════════════ */

function modoEdicion(id) {
  const lanzamiento = almacen.find(function(l) { return l.id === id; });

  // Solo pendientes pueden editarse
  if (!lanzamiento) { return; }
  if (lanzamiento.estado !== 'pendiente') {
    alert('Solo se pueden editar lanzamientos en estado PENDIENTE.');
    return;
  }

  // Cargar valores del objeto en cada campo del formulario
  elInputNombre.value    = lanzamiento.nombre;
  elSelectTipo.value     = lanzamiento.tipo;
  elInputFecha.value     = lanzamiento.fecha;
  elInputObjetivo.value  = lanzamiento.objetivo;

  // Guardar el ID en el campo oculto — esto le indica al submit que es edición
  elInputIdEdicion.value = lanzamiento.id;

  elBtnRegistrar.textContent         = '\u270e ACTUALIZAR LANZAMIENTO';
  elBtnCancelarEdicion.style.display = 'block';

  elFormulario.scrollIntoView({ behavior: 'smooth' });
}

function salirModoEdicion() {
  elFormulario.reset();
  elInputIdEdicion.value             = '';
  elBtnRegistrar.innerHTML           = '&#9654;&nbsp;REGISTRAR LANZAMIENTO';
  elBtnCancelarEdicion.style.display = 'none';
}

// Botón cancelar edición
elBtnCancelarEdicion.addEventListener('click', function() {
  salirModoEdicion();
});

// Envío del formulario
elFormulario.addEventListener('submit', function(evento) {
  evento.preventDefault();

  try {
    // Leer y limpiar valores de cada campo
    const nombre    = elInputNombre.value.trim();
    const tipo      = elSelectTipo.value;
    const fecha     = elInputFecha.value;
    const objetivo  = elInputObjetivo.value.trim();
    const idEdicion = elInputIdEdicion.value;

    // Validación — si algún campo está vacío se lanza un Error al catch
    if (!nombre || !tipo || !fecha || !objetivo) {
      throw new Error('TODOS LOS CAMPOS SON OBLIGATORIOS');
    }

    if (idEdicion !== '') {
      // ── MODO EDICIÓN: localizar con find() y mutar propiedades ──
      const lanzamiento = almacen.find(function(l) { return l.id === idEdicion; });
      if (lanzamiento) {
        lanzamiento.nombre   = nombre;
        lanzamiento.tipo     = tipo;
        lanzamiento.fecha    = fecha;
        lanzamiento.objetivo = objetivo;
        // El estado y el ID NO se tocan al editar
      }
    } else {
      // ── MODO REGISTRO: crear objeto literal y añadir con push() ──
      const nuevoLanzamiento = {
        id:       generarId(),   // String generado automáticamente
        nombre:   nombre,        // String
        tipo:     tipo,          // String — falcon | falcon-heavy | starship
        fecha:    fecha,         // String — formato datetime-local
        objetivo: objetivo,      // String
        estado:   'pendiente'    // String — estado inicial siempre pendiente
      };
      almacen.push(nuevoLanzamiento);
    }

    salirModoEdicion();
    renderizarTarjetas();

  } catch (error) {
    // El catch informa al usuario sin romper la aplicación
    alert('\u26a0 ERROR: ' + error.message);
  }
});


/* ══════════════════════════════════════════════════════════════
   SECCIÓN 10 · INICIALIZACIÓN
   Se ejecuta una sola vez al cargar la página. Oculta el botón
   de cancelar edición, arranca el reloj de inmediato, pinta el
   estado vacío inicial e inicia los dos setInterval.
   ══════════════════════════════════════════════════════════════ */

// Ocultar botón de cancelar edición — solo aparece en modo edición
elBtnCancelarEdicion.style.display = 'none';

// Ejecutar el reloj de inmediato sin esperar el primer segundo
actualizarReloj();

// Pintar el estado inicial (lista vacía)
renderizarTarjetas();

// setInterval 1 — actualiza el reloj cada 1000 ms (1 segundo)
setInterval(actualizarReloj, 1000);

// setInterval 2 — detecta fechas cumplidas y cambia estado a lanzado cada segundo
setInterval(monitorearFechas, 1000);