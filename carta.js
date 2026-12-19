/* Flora & Miga · los precios, productos y horarios vienen de la base de teko (los cambia el equipo
   desde el panel o por WhatsApp, con aprobación). Si la base no responde a tiempo, o se abre la web con
   doble clic sin internet, se usa config.js tal cual: la web nunca queda vacía.
   ?vista=<código> muestra un cambio que todavía no se publicó (vista previa).
   Cuando la carta está lista, carga app.js (el que dibuja todo). */
(function () {
  'use strict';
  var URL_CARTA = document.currentScript.getAttribute('data-carta');
  var ESPERA_MS = 4000;
  var yo = document.currentScript;
  var vista = (location.search.match(/[?&]vista=([A-Za-z0-9_-]{20,64})/) || [])[1];
  var listo = false;

  // Un producto "oculto" (por ejemplo, se terminó) no aparece en la carta, en destacados ni en el pedido.
  function sinOcultos(datos) {
    datos.categorias.forEach(function (c) { c.items = (c.items || []).filter(function (it) { return !it.oculto; }); });
    return datos;
  }

  function cartel(texto) {
    var b = document.createElement('div');
    b.setAttribute('role', 'status');
    b.textContent = texto;
    b.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:9999;max-width:calc(100% - 24px);' +
      'background:#1d1d1b;color:#fff;font:600 14px/1.3 system-ui,sans-serif;text-align:center;padding:10px 16px;border-radius:999px;' +
      'box-shadow:0 6px 20px rgba(0,0,0,.25);pointer-events:none';
    document.body.appendChild(b);
  }

  function arrancar(respuesta) {
    if (listo) return;
    listo = true;
    var datos = respuesta && respuesta.datos && Array.isArray(respuesta.datos.categorias) ? respuesta.datos : null;
    window.CARTA = sinOcultos(datos || JSON.parse(JSON.stringify(CONFIG)));
    if (vista && respuesta && respuesta.vista) cartel('Vista previa · todavía no está publicada');
    else if (vista && datos) cartel('Este link de vista previa ya no vale: estás viendo la carta publicada');
    var s = document.createElement('script');
    s.src = yo.getAttribute('data-app');
    document.body.appendChild(s);
  }

  var reloj = setTimeout(function () { arrancar(null); }, ESPERA_MS);
  var fin = function (r) { clearTimeout(reloj); arrancar(r); };
  try {
    fetch(URL_CARTA + (vista ? '?vista=' + vista : ''), { cache: vista ? 'no-store' : 'default' })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(fin, function () { fin(null); });
  } catch (e) { fin(null); }
})();
