// Pone tus datos de contacto (datos.js) en los botones de la página.
(function () {
  var d = window.DATOS || {};
  var mensaje = "Hola, quiero ver una muestra de web para mi negocio. Se llama: ";

  var wa = (d.whatsapp || "").replace(/\D/g, "");
  if (wa) {
    var enlaceWa = "https://wa.me/" + wa + "?text=" + encodeURIComponent(mensaje);
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.href = enlaceWa;
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  if (d.correo) {
    var enlaceCorreo = "mailto:" + d.correo + "?subject=" +
      encodeURIComponent("Muestra de web para mi negocio") + "&body=" + encodeURIComponent(mensaje);
    document.querySelectorAll("[data-correo]").forEach(function (a) { a.href = enlaceCorreo; a.hidden = false; });
  } else {
    // Sin correo: se quita el botón en vez de dejar uno que no lleva a ningún sitio.
    document.querySelectorAll("[data-correo]").forEach(function (a) { a.remove(); });
  }

  if (d.nombre) {
    document.querySelectorAll("[data-nombre]").forEach(function (s) { s.textContent = d.nombre; });
  }

  // Aviso solo para ti mientras falten los datos: no se enseña cuando ya están puestos.
  var aviso = document.querySelector("[data-pendiente]");
  if (aviso && !wa) aviso.hidden = false;
})();
