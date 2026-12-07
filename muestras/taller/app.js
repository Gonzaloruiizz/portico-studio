/* Interacciones de la propuesta. JavaScript nativo y compatible con doble clic. */
(function () {
  'use strict';

  var TEXTOS = {
    es: {
      menu: 'Menú', cerrar: 'Cerrar menú', mapa: 'Cargar el mapa de la ubicación',
      mapaTitulo: 'Mapa de Talleres Meridiano', verMapa: 'Ver ubicación',
      mapaAyuda: 'El mapa se cargará cuando lo necesites.',
      requerido: 'Completa este campo.', email: 'Escribe un email válido.',
      fecha: 'Elige hoy o una fecha futura.', finDeSemana: 'El taller cierra sábados y domingos. Elige un día entre semana.',
      enviando: 'Enviando…', enviar: 'Pedir cita',
      exitoTitulo: 'Demostración: solicitud recibida.',
      exito: 'Este formulario es una demostración; no se ha enviado ninguna solicitud real.'
    },
    en: {
      menu: 'Menu', cerrar: 'Close menu', mapa: 'Load the location map',
      mapaTitulo: 'Map of Talleres Meridiano', verMapa: 'View location',
      mapaAyuda: 'The map will load when you need it.',
      requerido: 'Please complete this field.', email: 'Enter a valid email address.',
      fecha: 'Choose today or a future date.', finDeSemana: 'The garage is closed on Saturdays and Sundays. Choose a weekday.',
      enviando: 'Sending…', enviar: 'Request an appointment',
      exitoTitulo: 'Demo: request received.',
      exito: 'This form is a demonstration; no real request has been sent.'
    }
  };
  var idioma = (document.documentElement.lang || 'es').slice(0, 2).toLowerCase();
  var texto = TEXTOS[idioma] || TEXTOS.es;

  /* Menú móvil: Escape, clic exterior y navegación lo cierran. */
  var cabecera = document.getElementById('cabecera');
  var botonMenu = document.querySelector('.menu-toggle');
  function cerrarMenu() {
    if (!cabecera || !cabecera.classList.contains('menu-abierto')) return;
    cabecera.classList.remove('menu-abierto');
    document.body.classList.remove('menu-abierto');
    botonMenu.setAttribute('aria-expanded', 'false');
    botonMenu.querySelector('.menu-toggle__texto').textContent = texto.menu;
  }
  if (cabecera && botonMenu) {
    botonMenu.querySelector('.menu-toggle__texto').textContent = texto.menu;
    botonMenu.addEventListener('click', function () {
      var abierto = botonMenu.getAttribute('aria-expanded') !== 'true';
      botonMenu.setAttribute('aria-expanded', String(abierto));
      cabecera.classList.toggle('menu-abierto', abierto);
      document.body.classList.toggle('menu-abierto', abierto);
      botonMenu.querySelector('.menu-toggle__texto').textContent = abierto ? texto.cerrar : texto.menu;
    });
    cabecera.querySelectorAll('a').forEach(function (enlace) {
      enlace.addEventListener('click', cerrarMenu);
    });
    document.addEventListener('keydown', function (evento) {
      if (evento.key === 'Escape' && cabecera.classList.contains('menu-abierto')) {
        cerrarMenu(); botonMenu.focus();
      }
    });
    document.addEventListener('click', function (evento) {
      if (cabecera.classList.contains('menu-abierto') && !cabecera.contains(evento.target)) cerrarMenu();
    });
  }

  /* Revelado progresivo: el contenido queda visible si no hay observador. */
  var elementosRevelar = document.querySelectorAll('.revelar');
  if ('IntersectionObserver' in window) {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('visible');
          observador.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -45px 0px' });
    elementosRevelar.forEach(function (elemento) { observador.observe(elemento); });
  } else elementosRevelar.forEach(function (elemento) { elemento.classList.add('visible'); });

  /* Cabecera compacta con scroll. */
  function actualizarCabecera() {
    if (cabecera) cabecera.classList.toggle('cabecera--pegada', (window.scrollY || window.pageYOffset) > 50);
  }
  var scrollPendiente = false;
  window.addEventListener('scroll', function () {
    if (scrollPendiente) return;
    scrollPendiente = true;
    window.requestAnimationFrame(function () { actualizarCabecera(); scrollPendiente = false; });
  }, { passive: true });
  actualizarCabecera();

  /* Resalta en la tabla el día local de hoy. */
  var diaHoy = new Date().getDay();
  document.querySelectorAll('.horario tr[data-dia]').forEach(function (fila) {
    if (Number(fila.getAttribute('data-dia')) === diaHoy) {
      fila.classList.add('hoy');
      fila.setAttribute('aria-current', 'date');
    }
  });

  /* El iframe de OpenStreetMap se crea solo tras una acción del visitante. */
  var mapa = document.getElementById('mapa');
  if (mapa) {
    mapa.setAttribute('role', 'button');
    mapa.setAttribute('tabindex', '0');
    mapa.setAttribute('aria-label', texto.mapa);
    function cargarMapa() {
      if (mapa.querySelector('iframe')) return;
      var iframe = document.createElement('iframe');
      iframe.title = mapa.getAttribute('data-map-title') || texto.mapaTitulo;
      iframe.width = '100%';
      iframe.height = '100%';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.src = 'https://www.openstreetmap.org/export/embed.html?bbox=-0.1095%2C38.5325%2C-0.0970%2C38.5405&layer=mapnik&marker=38.5365%2C-0.1032';
      mapa.replaceChildren(iframe);
      mapa.removeAttribute('role');
      mapa.removeAttribute('tabindex');
      mapa.removeAttribute('aria-label');
    }
    mapa.addEventListener('click', cargarMapa);
    mapa.addEventListener('keydown', function (evento) {
      if (evento.key === 'Enter' || evento.key === ' ') { evento.preventDefault(); cargarMapa(); }
    });
  }

  /* Validación por campo y confirmación simulada, sin envío de datos. */
  var formulario = document.getElementById('form-reserva');
  if (formulario) {
    var campoFecha = document.getElementById('fecha');
    function fechaLocalISO() {
      var hoy = new Date();
      return hoy.getFullYear() + '-' + String(hoy.getMonth() + 1).padStart(2, '0') + '-' + String(hoy.getDate()).padStart(2, '0');
    }
    function esFinDeSemana(valor) {
      if (!valor) return false;
      var partes = valor.split('-').map(Number);
      var fechaElegida = new Date(partes[0], partes[1] - 1, partes[2]);
      return fechaElegida.getDay() === 0 || fechaElegida.getDay() === 6;
    }
    if (campoFecha) campoFecha.min = fechaLocalISO();
    formulario.querySelectorAll('[required]').forEach(function (campo) {
      campo.addEventListener('input', function () {
        campo.setAttribute('aria-invalid', 'false');
        var error = document.getElementById('error-' + campo.id);
        if (error) error.textContent = '';
      });
      campo.addEventListener('change', function () {
        campo.setAttribute('aria-invalid', 'false');
        var error = document.getElementById('error-' + campo.id);
        if (error) error.textContent = '';
      });
    });
    if (campoFecha) {
      campoFecha.addEventListener('change', function () {
        var error = document.getElementById('error-fecha');
        var aviso = '';
        if (campoFecha.value && campoFecha.value < fechaLocalISO()) aviso = texto.fecha;
        else if (esFinDeSemana(campoFecha.value)) aviso = texto.finDeSemana;
        campoFecha.setAttribute('aria-invalid', aviso ? 'true' : 'false');
        if (error) error.textContent = aviso;
      });
    }
    formulario.addEventListener('submit', function (evento) {
      evento.preventDefault();
      var invalidos = [];
      formulario.querySelectorAll('[required]').forEach(function (campo) {
        var error = document.getElementById('error-' + campo.id);
        var mensaje = '';
        if (!campo.value.trim()) mensaje = texto.requerido;
        else if (campo.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campo.value.trim())) mensaje = texto.email;
        else if (campo.type === 'date' && campo.value < fechaLocalISO()) mensaje = texto.fecha;
        else if (campo.type === 'date' && esFinDeSemana(campo.value)) mensaje = texto.finDeSemana;
        campo.setAttribute('aria-invalid', mensaje ? 'true' : 'false');
        if (error) error.textContent = mensaje;
        if (mensaje) invalidos.push(campo);
      });
      var exito = document.getElementById('exito');
      if (invalidos.length) {
        if (exito) exito.textContent = '';
        invalidos[0].focus();
        return;
      }
      var boton = formulario.querySelector('button[type="submit"]');
      var textoOriginal = boton.textContent;
      boton.disabled = true;
      boton.textContent = texto.enviando;
      window.setTimeout(function () {
        boton.disabled = false;
        boton.textContent = textoOriginal || texto.enviar;
        if (exito) {
          var titulo = document.createElement('strong');
          titulo.textContent = texto.exitoTitulo;
          exito.replaceChildren(titulo, document.createElement('br'), document.createTextNode(texto.exito));
        }
      }, 350);
    });
  }
})();
