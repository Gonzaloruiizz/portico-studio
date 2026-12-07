/* ============================================================================
   La Barra de Levante — interacciones
   JS nativo, sin dependencias.
   ========================================================================= */
(function () {
  'use strict';

  /* ------------------------------------------------------------ datos de carta
     Los platos viven aquí para que cambiar la carta sea editar un objeto,
     no tocar el HTML. En un encargo real esto se puede separar a un JSON
     que el cliente edite, o conectarse a un panel sencillo.               */

  var CARTA = {
    es: {
      arroces: [
        { n: 'Arroz a banda',              p: '17,00 €', d: 'Caldo de morralla y ñoras. Mínimo dos personas. 35 min.', top: true },
        { n: 'Paella de marisco',          p: '21,00 €', d: 'Gamba, mejillón, calamar y almeja. Mínimo dos personas.' },
        { n: 'Arroz negro',                p: '19,00 €', d: 'Sepia y su tinta, con alioli de la casa.' },
        { n: 'Arroz de verduras',          p: '15,50 €', d: 'Alcachofa, judía verde y garrofó. Vegetariano.' },
        { n: 'Fideuá',                     p: '17,50 €', d: 'Fideo fino, caldo de pescado y un toque de lima.' },
        { n: 'Arroz caldoso de bogavante', p: '26,00 €', d: 'Según lonja. Pregunta disponibilidad.' }
      ],
      pescado: [
        { n: 'Lubina a la espalda',            p: '22,00 €', d: 'A la brasa, con refrito de ajos y guindilla. Según pieza.', top: true },
        { n: 'Dorada a la sal',                p: '20,00 €', d: 'Horneada entera, se abre en la mesa.' },
        { n: 'Rodaballo a la bilbaína',        p: '28,00 €', d: 'Con ajos, vinagre y perejil. Según pieza del día.' },
        { n: 'Calamares a la andaluza',        p: '14,00 €', d: 'Aros frescos, rebozado fino.' },
        { n: 'Atún de almadraba a la plancha', p: '21,00 €', d: 'Poco hecho, con sal Maldon y cebollino.' },
        { n: 'Fritura de la bahía',            p: '16,00 €', d: 'Pescadito variado según lo que entre. Para compartir.' }
      ],
      postres: [
        { n: 'Torrija caramelizada',    p: '6,50 €', d: 'Brioche del día anterior, canela y helado de leche merengada.', top: true },
        { n: 'Tarta de queso al horno', p: '6,00 €', d: 'Cremosa por dentro, con mermelada de higo.' },
        { n: 'Helados artesanos',       p: '5,00 €', d: 'Tres bolas. Turrón, limón, chocolate o mantecado.' },
        { n: 'Fruta de temporada',      p: '4,50 €', d: 'Lo que esté en su punto esa semana.' },
        { n: 'Café irlandés',           p: '5,50 €', d: 'Con nata montada a mano.' }
      ]
    },
    en: {
      arroces: [
        { n: 'Arroz a banda',            p: '17.00 €', d: 'Fish stock and ñora peppers. Minimum two people. 35 min.', top: true },
        { n: 'Seafood paella',           p: '21.00 €', d: 'Prawns, mussels, squid and clams. Minimum two people.' },
        { n: 'Black rice',               p: '19.00 €', d: 'Cuttlefish in its own ink, with house aioli.' },
        { n: 'Vegetable rice',           p: '15.50 €', d: 'Artichoke, green beans and garrofó beans. Vegetarian.' },
        { n: 'Fideuá',                   p: '17.50 €', d: 'Fine noodles, fish stock and a touch of lime.' },
        { n: 'Lobster soupy rice',       p: '26.00 €', d: 'Depends on the market. Ask about availability.' }
      ],
      pescado: [
        { n: 'Grilled sea bass',        p: '22.00 €', d: 'Butterflied on the grill, with garlic and chilli. By weight.', top: true },
        { n: 'Sea bream baked in salt', p: '20.00 €', d: 'Roasted whole, opened at the table.' },
        { n: 'Turbot, Bilbao style',    p: '28.00 €', d: 'With garlic, vinegar and parsley. By weight, from the market.' },
        { n: 'Andalusian-style squid',  p: '14.00 €', d: 'Fresh rings, thin batter.' },
        { n: 'Grilled bluefin tuna',    p: '21.00 €', d: 'Served rare, with Maldon salt and chives.' },
        { n: 'Bay fried fish platter',  p: '16.00 €', d: 'Mixed small fish, whatever came in. To share.' }
      ],
      postres: [
        { n: 'Caramelised torrija',  p: '6.50 €', d: 'Day-old brioche, cinnamon and cinnamon-milk ice cream.', top: true },
        { n: 'Baked cheesecake',     p: '6.00 €', d: 'Creamy inside, with fig jam.' },
        { n: 'Artisan ice cream',    p: '5.00 €', d: 'Three scoops. Turrón, lemon, chocolate or vanilla.' },
        { n: 'Seasonal fruit',       p: '4.50 €', d: 'Whatever is at its best that week.' },
        { n: 'Irish coffee',         p: '5.50 €', d: 'With hand-whipped cream.' }
      ]
    }
  };

  // La pagina declara su idioma en <html lang>. De ahi sale la carta.
  var idioma = (document.documentElement.lang || 'es').slice(0, 2).toLowerCase();
  if (!CARTA[idioma]) idioma = 'es';
  var carta = CARTA[idioma];

  function pintarPlatos(idContenedor, platos) {
    var cont = document.getElementById(idContenedor);
    if (!cont || cont.dataset.pintado === '1') return;

    platos.forEach(function (plato) {
      var art = document.createElement('article');
      art.className = 'plato' + (plato.top ? ' plato--destacado' : '');

      var h = document.createElement('h3');
      h.className = 'plato__nombre';
      h.textContent = plato.n;

      var precio = document.createElement('span');
      precio.className = 'plato__precio';
      precio.textContent = plato.p;

      var desc = document.createElement('p');
      desc.className = 'plato__desc';
      desc.textContent = plato.d;

      art.appendChild(h);
      art.appendChild(precio);
      art.appendChild(desc);
      cont.appendChild(art);
    });

    cont.dataset.pintado = '1';
  }

  pintarPlatos('p-arroces', carta.arroces);
  pintarPlatos('p-pescado', carta.pescado);
  pintarPlatos('p-postres', carta.postres);


  /* ------------------------------------------------------------ pestanas */
  var pestanas = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));

  function activarPestana(pestana) {
    pestanas.forEach(function (p) {
      var panel = document.getElementById(p.getAttribute('aria-controls'));
      var activa = p === pestana;
      p.setAttribute('aria-selected', activa ? 'true' : 'false');
      if (panel) panel.hidden = !activa;
    });
  }

  pestanas.forEach(function (p, i) {
    p.addEventListener('click', function () { activarPestana(p); });

    // Navegacion con flechas, como espera un lector de pantalla en un tablist
    p.addEventListener('keydown', function (e) {
      var salto = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!salto) return;
      e.preventDefault();
      var destino = pestanas[(i + salto + pestanas.length) % pestanas.length];
      destino.focus();
      activarPestana(destino);
    });
  });


  /* ------------------------------------------------------------ revelado */
  /* Umbral bajo y rootMargin amplio: si esperamos a que el elemento este
     muy dentro, en movil el contenido aparece tarde y se siente roto. */
  var aRevelar = document.querySelectorAll('.revelar');

  if ('IntersectionObserver' in window) {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add('visible');
        observador.unobserve(entrada.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -60px 0px' });

    aRevelar.forEach(function (el) { observador.observe(el); });
  } else {
    aRevelar.forEach(function (el) { el.classList.add('visible'); });
  }


  /* ------------------------------------------------------------ cabecera */
  var cabecera = document.getElementById('cabecera');
  var ultimo = 0;

  function alScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (y > 60 && !cabecera.classList.contains('cabecera--pegada')) {
      cabecera.classList.add('cabecera--pegada');
    } else if (y <= 60 && cabecera.classList.contains('cabecera--pegada')) {
      cabecera.classList.remove('cabecera--pegada');
    }
    ultimo = y;
  }

  // rAF: no recalcular en cada evento de scroll
  var pendiente = false;
  window.addEventListener('scroll', function () {
    if (pendiente) return;
    pendiente = true;
    window.requestAnimationFrame(function () {
      alScroll();
      pendiente = false;
    });
  }, { passive: true });
  alScroll();


  /* ------------------------------------------------------------ mapa diferido
     El mapa pesa y bloquea. Se inyecta solo si el visitante lo pide. */
  var mapa = document.getElementById('mapa');
  if (mapa) {
    mapa.style.cursor = 'pointer';
    mapa.setAttribute('role', 'button');
    mapa.setAttribute('tabindex', '0');
    mapa.setAttribute('aria-label', 'Cargar el mapa de la ubicación');

    function cargarMapa() {
      mapa.innerHTML =
        '<iframe title="Mapa de La Barra de Levante" width="100%" height="100%" ' +
        'style="border:0;min-height:340px;display:block" loading="lazy" ' +
        'referrerpolicy="no-referrer-when-downgrade" ' +
        'src="https://www.openstreetmap.org/export/embed.html?bbox=-0.125%2C38.533%2C-0.112%2C38.541&layer=mapnik&marker=38.5366%2C-0.1183">' +
        '</iframe>';
      mapa.style.cursor = 'default';
      mapa.removeAttribute('role');
      mapa.removeAttribute('tabindex');
    }

    mapa.addEventListener('click', cargarMapa);
    mapa.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cargarMapa(); }
    });
  }


  /* ------------------------------------------------------------ formulario */
  var form = document.getElementById('form-reserva');
  if (form) {
    // La fecha minima es hoy: no tiene sentido dejar elegir ayer
    var campoFecha = document.getElementById('fecha');
    if (campoFecha) {
      var hoy = new Date();
      var iso = hoy.getFullYear() + '-' +
                String(hoy.getMonth() + 1).padStart(2, '0') + '-' +
                String(hoy.getDate()).padStart(2, '0');
      campoFecha.min = iso;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var campos = form.querySelectorAll('[required]');
      var falta = null;
      Array.prototype.forEach.call(campos, function (c) {
        if (!c.value && !falta) falta = c;
      });

      if (falta) {
        falta.focus();
        falta.style.borderColor = 'var(--terracota)';
        setTimeout(function () { falta.style.borderColor = ''; }, 2200);
        return;
      }

      var boton = form.querySelector('button[type="submit"]');
      boton.disabled = true;
      boton.textContent = 'Enviando...';

      /* En un encargo real, aqui va el fetch al backend o al servicio de correo.
         En la demo simulamos la respuesta para que se vea el estado final. */
      setTimeout(function () {
        boton.disabled = false;
        boton.textContent = 'Pedir reserva';
        document.getElementById('exito').classList.add('visible');
        form.querySelectorAll('input, select, textarea').forEach(function (c) {
          if (c.type !== 'submit') c.value = '';
        });
      }, 700);
    });
  }

})();
