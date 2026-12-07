/* ============================================================================
   Panadería La Miga · interacciones. JavaScript nativo, sin dependencias.
   Funciona abriendo el HTML con doble clic (sin módulos ni fetch).
   ========================================================================= */
(function () {
  'use strict';

  var TEXTOS = {
    es: {
      abierto: 'Abierto', cerrado: 'Cerrado', domingo: 'Domingo',
      hasta: 'hasta las {h}', abreHoy: 'abre hoy a las {h}', abreManana: 'abre mañana a las {h}',
      abreDia: 'abre el {d} a las {h}', domingoDetalle: 'llámanos para confirmar',
      dias: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
      hoy: 'hoy',
      requerido: 'Rellena este campo.', telefono: 'Escribe un teléfono válido: solo números, con al menos 9 cifras.',
      fecha: 'Elige un día a partir de mañana: necesitamos un día para prepararlo.',
      enviando: 'Enviando…',
      exito: '<strong>Esto es una demostración: el encargo no se ha enviado.</strong><br>En la web real, la panadería recibiría tu encargo y te llamaría para confirmarlo.',
      mapaTitulo: 'Mapa: Panadería La Miga, calle de Ejemplo 4-6, Benidorm'
    },
    en: {
      abierto: 'Open', cerrado: 'Closed', domingo: 'Sunday',
      hasta: 'until {h}', abreHoy: 'opens today at {h}', abreManana: 'opens tomorrow at {h}',
      abreDia: 'opens {d} at {h}', domingoDetalle: 'please call to check',
      dias: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      hoy: 'today',
      requerido: 'Please fill in this field.', telefono: 'Enter a valid phone number: digits only, at least 9 of them.',
      fecha: 'Choose a day from tomorrow onwards: we need a day to prepare it.',
      enviando: 'Sending…',
      exito: '<strong>This is a demo: your order has not been sent.</strong><br>On the real website, the bakery would receive your order and call you to confirm it.',
      mapaTitulo: 'Map: La Miga bakery, calle de Ejemplo 4-6, Benidorm'
    }
  };
  var idioma = (document.documentElement.lang || 'es').slice(0, 2);
  var t = TEXTOS[idioma] || TEXTOS.es;
  function rellenar(plantilla, datos) {
    return plantilla.replace(/\{(\w)\}/g, function (_, k) { return datos[k]; });
  }

  /* ------------------------------------------------------------ menú móvil */
  var cabecera = document.getElementById('cabecera');
  var botonMenu = document.querySelector('.menu-toggle');
  function cerrarMenu() {
    cabecera.classList.remove('menu-abierto');
    document.body.classList.remove('menu-abierto');
    botonMenu.setAttribute('aria-expanded', 'false');
  }
  if (cabecera && botonMenu) {
    botonMenu.addEventListener('click', function () {
      var abrir = botonMenu.getAttribute('aria-expanded') !== 'true';
      botonMenu.setAttribute('aria-expanded', String(abrir));
      cabecera.classList.toggle('menu-abierto', abrir);
      document.body.classList.toggle('menu-abierto', abrir);
    });
    cabecera.querySelectorAll('.nav a, .cabecera__acciones a').forEach(function (a) {
      a.addEventListener('click', cerrarMenu);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && cabecera.classList.contains('menu-abierto')) { cerrarMenu(); botonMenu.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (cabecera.classList.contains('menu-abierto') && !cabecera.contains(e.target)) cerrarMenu();
    });
  }

  /* ------------------------------------------------------------ horario y sello */
  /* Tramos por día (0 = domingo). Minutos desde medianoche. Domingo sin confirmar. */
  var TRAMOS = {
    1: [[420, 900], [1020, 1260]], 2: [[420, 900], [1020, 1260]], 3: [[420, 900], [1020, 1260]],
    4: [[420, 900], [1020, 1260]], 5: [[420, 900], [1020, 1260]], 6: [[420, 900]], 0: null
  };
  /* 17:00 en español; 5 pm en inglés, igual que la tabla de horario */
  function hora(min) {
    var h = Math.floor(min / 60), m = min % 60;
    if (idioma !== 'en') return h + ':' + String(m).padStart(2, '0');
    var h12 = h % 12 || 12;
    return h12 + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' am' : ' pm');
  }

  /* La hora que importa es la de Benidorm, aunque el visitante tenga el móvil en otra zona */
  function ahoraEnBenidorm() {
    try {
      var partes = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(new Date());
      var p = {};
      partes.forEach(function (x) { p[x.type] = x.value; });
      var dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
      return { dia: dia, min: parseInt(p.hour, 10) * 60 + parseInt(p.minute, 10) };
    } catch (e) {
      var d = new Date();
      return { dia: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
    }
  }

  function estadoActual(ahora) {
    var hoy = TRAMOS[ahora.dia];
    if (hoy === null) return { clase: 'cerrado', estado: t.domingo, detalle: t.domingoDetalle };
    for (var i = 0; i < hoy.length; i++) {
      if (ahora.min >= hoy[i][0] && ahora.min < hoy[i][1]) {
        return { clase: 'abierto', estado: t.abierto, detalle: rellenar(t.hasta, { h: hora(hoy[i][1]) }) };
      }
      if (ahora.min < hoy[i][0]) {
        return { clase: 'cerrado', estado: t.cerrado, detalle: rellenar(t.abreHoy, { h: hora(hoy[i][0]) }) };
      }
    }
    for (var salto = 1; salto <= 7; salto++) {
      var dia = (ahora.dia + salto) % 7;
      if (TRAMOS[dia]) {
        var h = hora(TRAMOS[dia][0][0]);
        var detalle = salto === 1 ? rellenar(t.abreManana, { h: h }) : rellenar(t.abreDia, { d: t.dias[dia], h: h });
        return { clase: 'cerrado', estado: t.cerrado, detalle: detalle };
      }
    }
  }

  var sello = document.getElementById('sello');
  function pintarEstado() {
    var ahora = ahoraEnBenidorm();
    var e = estadoActual(ahora);
    if (sello && e) {
      sello.dataset.estado = e.clase;
      sello.querySelector('.sello__estado').textContent = e.estado;
      sello.querySelector('.sello__detalle').textContent = e.detalle;
    }
    var filas = document.querySelectorAll('#horario tr');
    filas.forEach(function (fila) {
      var esHoy = Number(fila.dataset.dia) === ahora.dia;
      fila.classList.toggle('hoy', esHoy);
      var marca = fila.querySelector('.hoy-marca');
      if (esHoy && !marca) {
        marca = document.createElement('span');
        marca.className = 'hoy-marca';
        marca.textContent = t.hoy;
        fila.querySelector('th').appendChild(marca);
      } else if (!esHoy && marca) marca.remove();
    });
  }
  pintarEstado();
  window.setInterval(pintarEstado, 60000);

  /* ------------------------------------------------------------ mapa diferido */
  var botonMapa = document.getElementById('cargar-mapa');
  if (botonMapa) {
    botonMapa.addEventListener('click', function () {
      var mapa = document.getElementById('mapa');
      var iframe = document.createElement('iframe');
      iframe.title = t.mapaTitulo;
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.src = 'https://www.openstreetmap.org/export/embed.html?bbox=-0.1372%2C38.5369%2C-0.1246%2C38.5429&layer=mapnik&marker=38.5399%2C-0.1309';
      mapa.innerHTML = '';
      mapa.appendChild(iframe);
      mapa.classList.add('mapa--cargado');
      mapa.classList.remove('papel');
    });
  }

  /* ------------------------------------------------------------ formulario de encargo (simulado) */
  var form = document.getElementById('form-encargo');
  if (form) {
    var campoFecha = document.getElementById('fecha');
    /* Mañana según el calendario de Benidorm, no el del móvil del visitante */
    function mananaEnBenidorm() {
      var p = {};
      try {
        new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' })
          .formatToParts(new Date()).forEach(function (x) { p[x.type] = Number(x.value); });
      } catch (e) {
        var d = new Date();
        p = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
      }
      var m = new Date(Date.UTC(p.year, p.month - 1, p.day + 1));
      return m.getUTCFullYear() + '-' + String(m.getUTCMonth() + 1).padStart(2, '0') + '-' + String(m.getUTCDate()).padStart(2, '0');
    }
    if (campoFecha) campoFecha.min = mananaEnBenidorm();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var exito = document.getElementById('exito');
      var minimo = mananaEnBenidorm();       /* se recalcula por si la página lleva abierta desde ayer */
      if (campoFecha) campoFecha.min = minimo;
      var invalidos = [];
      form.querySelectorAll('[required]').forEach(function (campo) {
        var valor = campo.value.trim();
        var mensaje = '';
        if (!valor) mensaje = t.requerido;
        else if (campo.type === 'tel' && (!/^[+\d\s().-]+$/.test(valor) || valor.replace(/\D/g, '').length < 9)) mensaje = t.telefono;
        else if (campo.type === 'date' && valor < minimo) mensaje = t.fecha;
        campo.setAttribute('aria-invalid', mensaje ? 'true' : 'false');
        var error = document.getElementById('error-' + campo.id);
        if (error) error.textContent = mensaje;
        if (mensaje) invalidos.push(campo);
      });
      if (invalidos.length) { exito.innerHTML = ''; invalidos[0].focus(); return; }

      var boton = form.querySelector('button[type="submit"]');
      var textoBoton = boton.textContent;
      boton.disabled = true;
      boton.textContent = t.enviando;
      window.setTimeout(function () {
        boton.disabled = false;
        boton.textContent = textoBoton;
        exito.innerHTML = t.exito;
      }, 600);
    });
  }
})();
