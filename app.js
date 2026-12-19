/* Flora & Miga · menú digital con pedido por WhatsApp.
   Los datos del negocio vienen de la base de teko (carta.js, que carga este archivo); config.js es el respaldo. */
(function () {
  'use strict';
  var C = window.CARTA || CONFIG;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  /* Las animaciones van siempre (es una web para mostrar en video).
     ?calma en la URL apaga todo. */
  var calma = /[?&]calma/.test(location.search);
  if (calma) root.classList.add('calma');
  var finePointer = window.matchMedia && matchMedia('(pointer:fine)').matches;

  /* ---------- Utilidades ---------- */
  var plata = function (n) { return C.moneda + n.toLocaleString('es-AR'); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var r = function (a, b) { return a + Math.random() * (b - a); };
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var items = {}, catDe = {};
  C.categorias.forEach(function (cat) { cat.items.forEach(function (it) { items[it.id] = it; catDe[it.id] = cat; }); });
  var wa = function (t) { return 'https://wa.me/' + C.whatsapp + (t ? '?text=' + encodeURIComponent(t) : ''); };
  var igUrl = 'https://www.instagram.com/' + C.instagram + '/';
  var mapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(C.direccion + ', ' + C.ciudad);
  /* Las fotos de productos nuevos vienen de la base (https://...); las demás están en img/. */
  var rutaImg = function (img) { return /^https:\/\//.test(img) ? img : 'img/' + img; };
  var foto = function (it) { return '<img src="' + esc(rutaImg(it.img)) + '" alt="' + esc(it.nombre) + '" loading="lazy"' + (it.pos ? ' style="object-position:' + it.pos + '"' : '') + '>'; };

  /* ---------- Pantalla de carga: el logo se llena con el progreso real ---------- */
  function preloader(listo) {
    var el = $('#preloader');
    if (!el || calma) { if (el) el.remove(); root.classList.add('is-loaded'); listo(); return; }
    root.classList.add('is-loading');
    if ('scrollRestoration' in history && location.hash.length <= 1) { history.scrollRestoration = 'manual'; scrollTo(0, 0); }
    var heroImg = $('.hero__bg img');
    var tareas = [
      document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
      heroImg && heroImg.decode ? heroImg.decode().catch(function () {}) : Promise.resolve()
    ]; // solo portada y fuentes: el resto de las fotos carga mientras la persona ya ve la página
    var hechas = 0; tareas.forEach(function (t) { t.then(function () { hechas++; }); });
    var MIN = 600, MAX = 1800, inicio = performance.now(), visto = 0, fin = false, pct = $('#loadPct');
    (function cuadro(now) {
      if (fin) return;
      var t = now - inicio;
      var meta = t > MAX ? 1 : Math.min(hechas / tareas.length, Math.min(1, t / MIN));
      visto += (meta - visto) * 0.18;
      if (meta === 1 && visto > 0.995) visto = 1;
      el.style.setProperty('--p', visto.toFixed(3));
      pct.textContent = Math.round(visto * 100) + '%';
      if (visto >= 1) {
        fin = true;
        setTimeout(function () {
          el.classList.add('is-done'); root.classList.remove('is-loading'); root.classList.add('is-loaded');
          listo(); setTimeout(function () { el.remove(); }, 1000);
        }, 250);
        return;
      }
      requestAnimationFrame(cuadro);
    })(performance.now());
  }

  /* ---------- Datos fijos ---------- */
  $('#descripcion').textContent = C.descripcion;
  $$('.js-wa').forEach(function (a) { a.href = wa('¡Hola ' + C.negocio + '! Quiero hacer un pedido.'); a.target = '_blank'; a.rel = 'noopener'; });
  $$('.js-ig').forEach(function (a) { a.href = igUrl; });
  $$('.js-ig-handle').forEach(function (a) { a.textContent = '@' + C.instagram; });
  $$('.js-maps').forEach(function (a) { a.href = mapsUrl; });
  $('#dir').textContent = C.direccion + ', ' + C.ciudad;
  $('#sticker').innerHTML = esc(C.ciudad.split(',')[0]) + '<em>' + esc(C.direccion) + '</em>';

  /* ---------- Horarios y "abierto ahora" ---------- */
  var DIAS = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'];
  var aMin = function (h) { var x = h.split(':'); return +x[0] * 60 + +x[1]; };
  function ahora() {
    try {
      var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Argentina/Buenos_Aires', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var g = function (t) { return p.filter(function (x) { return x.type === t; })[0].value; };
      return { dia: { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g('weekday')], min: (+g('hour') % 24) * 60 + +g('minute') };
    } catch (e) { var n = new Date(); return { dia: n.getDay(), min: n.getHours() * 60 + n.getMinutes() }; }
  }
  function estado() {
    var a = ahora(), h = C.horarios[DIAS[a.dia]], abierto = false, txt;
    if (h) { var x = h.split('-'); abierto = a.min >= aMin(x[0]) && a.min < aMin(x[1]); }
    if (abierto) txt = 'Abierto ahora';
    else {
      txt = 'Cerrado ahora';
      for (var i = 0; i < 7; i++) {
        var hh = C.horarios[DIAS[(a.dia + i) % 7]];
        if (!hh || (i === 0 && a.min >= aMin(hh.split('-')[0]))) continue;
        txt = 'Abre ' + (i === 0 ? 'hoy' : i === 1 ? 'mañana' : '') + ' ' + hh.split('-')[0].replace(/^0/, '') + ' h'; break;
      }
    }
    $$('.js-status').forEach(function (s) { s.classList.toggle('is-closed', !abierto); $('b', s).textContent = txt; });
  }
  estado(); setInterval(estado, 60000);
  $('#horario').textContent = 'Lunes a sábados · 8 a 20 h · Domingos · 9 a 13 h';

  /* ---------- Cinta, carrusel, combos, galería ---------- */
  var cinta = C.categorias.reduce(function (a, c) { return a.concat(c.items.map(function (i) { return i.nombre; })); }, []).slice(0, 10)
    .map(function (n) { return '<span>' + esc(n) + '</span><i>✦</i>'; }).join('');
  $('#marquee').innerHTML = cinta + cinta;

  $('#rail').innerHTML = C.destacados.filter(function (id) { return items[id]; }).map(function (id) {
    var it = items[id];
    return '<article class="feat" data-open="' + id + '" data-tilt tabindex="0" role="button" aria-label="Ver ' + esc(it.nombre) + '">' + foto(it) +
      '<span class="feat__glare"></span>' + (it.tag ? '<span class="badge">' + esc(it.tag) + '</span>' : '') +
      '<div class="feat__body"><div><h3>' + esc(it.nombre) + '</h3><span class="feat__price">' + plata(it.precio) + '</span></div>' +
      '<button type="button" class="add add--light" data-add="' + id + '" aria-label="Agregar ' + esc(it.nombre) + '"><svg class="icon"><use href="#i-plus"/></svg></button></div></article>';
  }).join('');
  $$('[data-rail]').forEach(function (b) {
    b.addEventListener('click', function () { var rail = $('#rail'); rail.scrollBy({ left: +b.dataset.rail * rail.clientWidth * 0.8, behavior: 'smooth' }); });
  });

  var combos = C.categorias.filter(function (c) { return c.id === C.categoriaCombos; })[0];
  $('#combos').className = 'combos stagger';
  $('#combos').innerHTML = combos ? combos.items.map(function (it, i) {
    return '<article class="combo" style="--i:' + i + '" data-open="' + it.id + '"><div class="combo__img">' + foto(it) + (it.tag ? '<span class="badge">' + esc(it.tag) + '</span>' : '') + '</div>' +
      '<div class="combo__body"><h3>' + esc(it.nombre) + '</h3><p>' + esc(it.desc || '') + '</p><div class="card__foot"><span class="price">' + plata(it.precio) + '</span>' +
      '<button type="button" class="add add--light" data-add="' + it.id + '" aria-label="Agregar ' + esc(it.nombre) + '"><svg class="icon"><use href="#i-plus"/></svg></button></div></div></article>';
  }).join('') : '';

  $('#gallery').className = 'gallery stagger';
  $('#gallery').innerHTML = C.galeria.map(function (src, i) {
    return '<a href="' + igUrl + '" target="_blank" rel="noopener" style="--i:' + i + '" aria-label="Ver en Instagram"><img src="img/' + src + '" alt="" loading="lazy"><svg class="icon"><use href="#i-instagram"/></svg></a>';
  }).join('');

  /* ---------- Menú ---------- */
  var cats = C.categorias.filter(function (c) { return c.id !== C.categoriaCombos; });
  $('#chips').insertAdjacentHTML('beforeend', cats.map(function (c) {
    return '<button type="button" class="chip" data-cat="' + c.id + '">' + esc(c.nombre) + '</button>';
  }).join(''));
  $('#menuBody').innerHTML = cats.map(function (c, n) {
    return '<section class="cat" id="cat-' + c.id + '" data-cat="' + c.id + '">' +
      '<div class="cat__head reveal"><span class="cat__num">' + String(n + 1).padStart(2, '0') + '</span><h3>' + esc(c.nombre) + '</h3><p>' + esc(c.nota) + '</p></div>' +
      '<div class="cards stagger">' + c.items.map(function (it, i) {
        return '<article class="card" style="--i:' + i + '" data-id="' + it.id + '" data-open="' + it.id + '" data-q="' + esc(norm(it.nombre + ' ' + (it.desc || ''))) + '">' +
          '<div class="card__img">' + foto(it) + (it.tag ? '<span class="badge">' + esc(it.tag) + '</span>' : '') + '<span class="card__qty">0</span></div>' +
          '<div class="card__body"><h4>' + esc(it.nombre) + '</h4><p>' + esc(it.desc || '') + '</p>' +
          '<div class="card__foot"><span class="price">' + plata(it.precio) + '</span>' +
          '<button type="button" class="add" data-add="' + it.id + '" aria-label="Agregar ' + esc(it.nombre) + '"><svg class="icon"><use href="#i-plus"/></svg></button></div></div></article>';
      }).join('') + '</div></section>';
  }).join('');

  /* Pastillas con indicador que se desliza */
  var ind = $('.chips__ind'), chips = $$('.chip'), secciones = $$('.cat');
  function marcarChip(id) {
    chips.forEach(function (c) { c.classList.toggle('is-active', c.dataset.cat === id); });
    var a = $('.chip.is-active'); if (!a) { ind.style.width = '0'; return; }
    ind.style.width = a.offsetWidth + 'px'; ind.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    var box = $('#chips'); box.scrollTo({ left: a.offsetLeft - box.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
  }
  $('#chips').addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    if ($('#search').value) { $('#search').value = ''; buscar(); }
    $('#cat-' + b.dataset.cat).scrollIntoView({ behavior: calma ? 'auto' : 'smooth' });
  });

  /* Buscador */
  function buscar() {
    var q = norm($('#search').value.trim()), total = 0;
    $$('.card').forEach(function (c) { var ok = !q || c.dataset.q.indexOf(q) > -1; c.hidden = !ok; if (ok) total++; });
    secciones.forEach(function (s) { s.hidden = q && !$('.card:not([hidden])', s); });
    $('#searchCount').textContent = q ? total + (total === 1 ? ' resultado' : ' resultados') : '';
    $('#empty').hidden = !q || total > 0;
  }
  $('#search').addEventListener('input', buscar);

  /* ---------- Carrito (líneas: producto + aclaración) ---------- */
  var KEY = 'floraymiga-pedido-v' + C.version, cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }
  cart = Array.isArray(cart) ? cart.filter(function (l) { return items[l.id] && l.qty > 0; }) : [];
  var guardar = function () { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };
  var cantidad = function () { return cart.reduce(function (a, l) { return a + l.qty; }, 0); };
  var total = function () { return cart.reduce(function (a, l) { return a + l.qty * items[l.id].precio; }, 0); };
  function saltito(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); el.addEventListener('animationend', function () { el.classList.remove('bump'); }, { once: true }); }
  function sumar(id, qty, nota, sinSaltito) {
    nota = (nota || '').trim();
    var l = cart.filter(function (x) { return x.id === id && x.nota === nota; })[0];
    if (l) l.qty = Math.min(l.qty + qty, 30); else cart.push({ id: id, qty: qty, nota: nota });
    guardar(); pintar();
    if (!sinSaltito) saltito($('#cartBtn'));
    aviso((qty > 1 ? qty + ' × ' : '') + items[id].nombre + ' en tu pedido');
  }
  function pintar() {
    var n = cantidad(), t = total();
    $('#cartCount').textContent = n; $('#cartBtn').classList.toggle('has-items', n > 0);
    $('#cartbarCount').textContent = n; contar($('#cartbarTotal'), t);
    $('#cartbar').hidden = n === 0 || $('#drawer').classList.contains('is-open');
    contar($('#cartTotal'), t);
    $('#drawerCount').textContent = n ? n + (n === 1 ? ' producto' : ' productos') : '';
    $('#drawer').classList.toggle('is-empty', n === 0);
    var porId = {}; cart.forEach(function (l) { porId[l.id] = (porId[l.id] || 0) + l.qty; });
    $$('.card').forEach(function (c) { var q = porId[c.dataset.id] || 0; c.classList.toggle('in-cart', q > 0); $('.card__qty', c).textContent = q; });
    $('#cartItems').innerHTML = cart.map(function (l, i) {
      var it = items[l.id];
      return '<li class="line"><img src="' + esc(rutaImg(it.img)) + '" alt=""' + (it.pos ? ' style="object-position:' + it.pos + '"' : '') + '><div><b>' + esc(it.nombre) + '</b>' +
        (l.nota ? '<small>“' + esc(l.nota) + '”</small>' : '<small>' + plata(it.precio) + ' c/u</small>') +
        '<div class="qty"><button type="button" data-line="' + i + '" data-d="-1" aria-label="Uno menos"><svg class="icon"><use href="#i-minus"/></svg></button><output>' + l.qty +
        '</output><button type="button" data-line="' + i + '" data-d="1" aria-label="Uno más"><svg class="icon"><use href="#i-plus"/></svg></button></div></div>' +
        '<span class="line__sub">' + plata(it.precio * l.qty) + '</span></li>';
    }).join('');
  }
  $('#cartItems').addEventListener('click', function (e) {
    var b = e.target.closest('[data-line]'); if (!b) return;
    var l = cart[+b.dataset.line]; l.qty += +b.dataset.d;
    if (l.qty <= 0) cart.splice(+b.dataset.line, 1);
    guardar(); pintar();
  });
  $('#clearCart').addEventListener('click', function () { if (confirm('¿Vaciar todo el pedido?')) { cart = []; guardar(); pintar(); } });

  /* Aviso */
  var avisoT;
  function aviso(m) { var t = $('#toast'); $('span', t).textContent = m; t.classList.add('show'); clearTimeout(avisoT); avisoT = setTimeout(function () { t.classList.remove('show'); }, 2000); }

  /* El total cuenta rápido hasta el número nuevo. Es solo visual:
     el mensaje de WhatsApp usa total(), que sale del carrito. */
  function contar(el, valor) {
    var primera = el.dataset.val == null, desde = +el.dataset.val || 0; el.dataset.val = valor;
    cancelAnimationFrame(el._raf);
    if (calma || primera || desde === valor) { el.textContent = plata(valor); return; }
    var t0 = performance.now();
    (function paso(t) {
      var k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3);
      el.textContent = plata(Math.round(desde + (valor - desde) * e));
      if (k < 1) el._raf = requestAnimationFrame(paso);
    })(t0);
  }

  /* La foto vuela hasta el pedido: en el celular a la barra de abajo,
     en la compu al botón de arriba. Devuelve true si arrancó. */
  function volar(desde) {
    var bar = $('#cartbar'), enBarra = !bar.hidden && getComputedStyle(bar).display !== 'none';
    var img = desde && desde.querySelector('img'), destino = enBarra ? $('#cartbarCount') : $('#cartBtn');
    if (!img || calma || !img.animate) return false;
    var a = img.getBoundingClientRect(), b = destino.getBoundingClientRect(); if (!a.width || !b.width) return false;
    var g = document.createElement('div'); g.className = 'fly'; g.style.backgroundImage = 'url("' + (img.currentSrc || img.src) + '")';
    g.style.left = (a.left + a.width / 2 - 36) + 'px'; g.style.top = (a.top + a.height / 2 - 36) + 'px';
    document.body.appendChild(g);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    var an = g.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + dx * .45 + 'px,' + (dy * .45 - 90) + 'px) scale(.8)', opacity: 1, offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.2)', opacity: .4 }], { duration: 750, easing: 'cubic-bezier(.45,0,.2,1)' });
    an.onfinish = an.oncancel = function () { g.remove(); saltito(enBarra ? bar : $('#cartBtn')); };
    return true;
  }

  /* ---------- Ficha de producto ---------- */
  var modal = $('#modal'), actual = null, mQty = 1, focoPrevio;
  function abrirFicha(id) {
    var it = items[id]; if (!it) return;
    actual = id; mQty = 1; focoPrevio = document.activeElement;
    $('#mMedia').innerHTML = foto(it); $('#mCat').textContent = catDe[id].nombre;
    $('#mTitle').textContent = it.nombre; $('#mDesc').textContent = it.desc || ''; $('#mNote').value = '';
    actualizarFicha(); modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; setTimeout(function () { $('.modal__close').focus(); }, 300);
  }
  function actualizarFicha() { $('#mQty').textContent = mQty; $('#mPrice').textContent = plata(items[actual].precio * mQty); }
  function cerrarFicha() { modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; if (focoPrevio) focoPrevio.focus(); }
  $$('[data-q]', modal).forEach(function (b) { b.addEventListener('click', function () { mQty = Math.max(1, Math.min(20, mQty + +b.dataset.q)); actualizarFicha(); }); });
  $$('[data-close]', modal).forEach(function (b) { b.addEventListener('click', cerrarFicha); });
  $('#mAdd').addEventListener('click', function () { sumar(actual, mQty, $('#mNote').value, true); if (!volar($('#mMedia'))) saltito($('#cartBtn')); cerrarFicha(); });

  /* Clicks: + agrega rápido, la tarjeta abre la ficha */
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) { e.stopPropagation(); add.classList.remove('added'); void add.offsetWidth; add.classList.add('added'); sumar(add.dataset.add, 1, '', true); if (!volar(add.closest('[data-open]'))) saltito($('#cartBtn')); return; }
    var open = e.target.closest('[data-open]'); if (open) abrirFicha(open.dataset.open);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (modal.classList.contains('is-open')) cerrarFicha(); else if (drawer.classList.contains('is-open')) cerrarPedido(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.feat')) { e.preventDefault(); abrirFicha(e.target.dataset.open); }
  });

  /* ---------- Panel del pedido ---------- */
  var drawer = $('#drawer');
  function abrirPedido() { drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; pintar(); }
  function cerrarPedido() { drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; pintar(); }
  $('#cartBtn').addEventListener('click', abrirPedido);
  $('#cartbar').addEventListener('click', abrirPedido);
  $$('[data-close-cart]').forEach(function (b) {
    b.addEventListener('click', function () { cerrarPedido(); if (b.dataset.goto) $(b.dataset.goto).scrollIntoView({ behavior: 'smooth' }); });
  });
  var form = $('#cartForm');
  $$('input[name=mode]', form).forEach(function (i) { i.addEventListener('change', function () { $('#addrField').hidden = form.mode.value !== 'envio'; }); });
  $('#sendOrder').addEventListener('click', function () {
    var nombre = form.name.value.trim(), modo = form.mode.value, dir = form.addr.value.trim(), nota = form.note.value.trim(), err = $('#cartError');
    $$('.field', form).forEach(function (f) { f.classList.remove('is-error'); }); err.hidden = true;
    var falta = !nombre ? [form.name, 'Decinos tu nombre para armar el pedido.'] : (modo === 'envio' && !dir ? [form.addr, 'Poné la dirección para el envío.'] : null);
    if (falta) { falta[0].closest('.field').classList.add('is-error'); err.textContent = falta[1]; err.hidden = false; falta[0].focus(); return; }
    var l = ['¡Hola ' + C.negocio + '! Quiero hacer un pedido.', '', '*Nombre:* ' + nombre, '*Entrega:* ' + (modo === 'envio' ? 'Envío a coordinar (' + dir + ')' : 'Retiro en el local'), '', '*Pedido:*'];
    cart.forEach(function (x) { var it = items[x.id]; l.push('• ' + x.qty + ' × ' + it.nombre + ' — ' + plata(it.precio * x.qty) + (x.nota ? '\n   _' + x.nota + '_' : '')); });
    l.push('', '*Total: ' + plata(total()) + '*');
    if (modo === 'envio') l.push('(El costo de envío lo confirman por acá)');
    if (nota) l.push('', '*Aclaraciones:* ' + nota);
    window.open(wa(l.join('\n')), '_blank', 'noopener');
  });

  /* ---------- Títulos palabra por palabra ---------- */
  $$('[data-split]').forEach(function (t) {
    var i = 0, out = '';
    (function walk(node, em) {
      node.childNodes.forEach(function (ch) {
        if (ch.nodeType === 3) ch.textContent.split(/(\s+)/).forEach(function (p) {
          if (!p) return; if (!p.trim()) { out += ' '; return; }
          var h = em ? '<em>' + esc(p) + '</em>' : esc(p);
          out += '<span class="w" aria-hidden="true"><span style="--w:' + (i++) + '">' + h + '</span></span>';
        });
        else if (ch.nodeName === 'BR') out += '<br>';
        else walk(ch, em || ch.nodeName === 'EM');
      });
    })(t, false);
    t.setAttribute('aria-label', t.textContent.replace(/\s+/g, ' ').trim());
    t.innerHTML = out;
  });

  /* ---------- Aparición al hacer scroll ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -10% 0px' }) : null;
  function observar() { $$('.reveal, .stagger, [data-split]').forEach(function (el) { if (el.closest('.hero')) return; if (io) io.observe(el); else el.classList.add('in'); }); }

  /* ---------- Inclinación 3D en el carrusel ---------- */
  if (finePointer && !calma) $$('[data-tilt]').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      c.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg'); c.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
      c.style.setProperty('--gx', (x + .5) * 100 + '%'); c.style.setProperty('--gy', (y + .5) * 100 + '%');
    });
    c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });

  /* ---------- Onda al tocar botones ---------- */
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('.btn, .add, .chip'); if (!b || calma) return;
    var k = b.getBoundingClientRect(), d = document.createElement('span'), s = Math.max(k.width, k.height) * 2;
    d.className = 'ripple'; d.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - k.left - s / 2) + 'px;top:' + (e.clientY - k.top - s / 2) + 'px';
    b.appendChild(d); d.addEventListener('animationend', function () { d.remove(); });
  });

  /* ---------- Scroll: progreso, volver arriba, menú activo, parallax ---------- */
  var anillo = $('.to-top__ring circle:last-child'), largo = 2 * Math.PI * 23;
  anillo.style.strokeDasharray = largo;
  var navLinks = $$('.nav__links a'), destinos = navLinks.map(function (a) { return $(a.getAttribute('href')); });
  var parallax = $$('[data-speed]'), chipActual = '', tic = false;
  function alScroll() {
    var max = root.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0, vh = innerHeight;
    $('#progress').style.transform = 'scaleX(' + p + ')';
    $('#toTop').classList.toggle('show', scrollY > vh * 1.2);
    anillo.style.strokeDashoffset = largo * (1 - p);
    $('#nav').classList.toggle('is-scrolled', scrollY > 10);
    var act = -1; destinos.forEach(function (d, i) { if (d && d.getBoundingClientRect().top < vh * .4) act = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle('is-active', i === act); });
    var lim = $('#menuTools').getBoundingClientRect().bottom + 80, id = '';
    secciones.forEach(function (s) { if (!s.hidden && s.getBoundingClientRect().top < lim) id = s.dataset.cat; });
    var menuR = $('#menu').getBoundingClientRect();
    if (menuR.top > vh * .5 || menuR.bottom < 200) id = '';
    if (id !== chipActual) { chipActual = id; marcarChip(id); }
    if (!calma) parallax.forEach(function (el) {
      var b = el.parentElement.getBoundingClientRect(); if (b.bottom < -200 || b.top > vh + 200) return;
      el.style.setProperty('--py', ((b.top + b.height / 2 - vh / 2) * +el.dataset.speed).toFixed(1) + 'px');
    });
    tic = false;
  }
  addEventListener('scroll', function () { if (!tic) { tic = true; requestAnimationFrame(alScroll); } }, { passive: true });
  addEventListener('resize', function () { marcarChip(chipActual); });
  $('#toTop').addEventListener('click', function () { scrollTo({ top: 0, behavior: calma ? 'auto' : 'smooth' }); });

  /* ---------- Pétalos en la portada (pocos y suaves) ---------- */
  var COL = ['#D98F8F', 'color-mix(in srgb,#D98F8F 60%,#F9F6EF)', '#F9F6EF', '#D98F8F'];
  if (!calma) $$('[data-petalos]').forEach(function (box) {
    var n = +box.dataset.petalos, h = '';
    if (innerWidth < 600) n = Math.ceil(n * .6);
    for (var i = 0; i < n; i++) {
      var d = r(10, 18);
      h += '<span class="petalo" style="left:' + r(0, 100).toFixed(1) + '%;--tam:' + r(9, 15).toFixed(0) + 'px;--dur:' + d.toFixed(1) + 's;--del:-' + r(0, d).toFixed(1) + 's;--dx:' + r(14, 40).toFixed(0) + 'px;--c:' + COL[i % COL.length] + '"><i></i></span>';
    }
    box.innerHTML = h;
    var alto = function () { box.style.setProperty('--h', (box.offsetHeight + 60) + 'px'); }; alto(); addEventListener('resize', alto);
  });

  /* ---------- Enredadera sobre el pie: arbustitos, guía de hojas y lianas ---------- */
  var HJ = 'M0 0C-8-6-9-19 0-28C9-19 8-6 0 0Z';
  var VERDES = ['#A7B59D', 'color-mix(in srgb,#A7B59D 72%,#4A342E)', 'color-mix(in srgb,#A7B59D 55%,#F9F6EF)', 'color-mix(in srgb,#B86B5F 55%,#A7B59D)', '#A7B59D'];
  var vc = function () { return VERDES[Math.floor(Math.random() * VERDES.length)]; };
  var hoja = function (x, y, ang, e, d) { return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + ang.toFixed(0) + ') scale(' + e.toFixed(2) + ')"><path class="hj" style="fill:' + vc() + ';--d:' + d.toFixed(2) + 's" d="' + HJ + '"/></g>'; };
  function arbusto(x, tam, d0) {
    var n = Math.round(r(9, 14)), g = '';
    for (var i = 0; i < n; i++) { var ang = -78 + 156 * i / (n - 1) + r(-8, 8); g += hoja(ang / 78 * 9, -r(0, 6), ang, r(.75, 1.1) * (.6 + (1 - Math.abs(ang) / 110) * .7), d0 + r(0, .5)); }
    for (var k = 0; k < 4; k++) g += hoja(r(-6, 6), -r(10, 22), r(-35, 35), r(.5, .75), d0 + .3 + r(0, .4));
    return '<svg class="arb" viewBox="-50 -62 100 64" style="left:' + x.toFixed(0) + 'px;width:' + tam.toFixed(0) + 'px;margin-left:-' + (tam / 2).toFixed(0) + 'px;--b:-' + r(0, 6).toFixed(1) + 's">' + g + '</svg>';
  }
  function liana(x, L, d0) {
    var g = '<path class="tl" pathLength="1" style="--d:' + d0.toFixed(2) + 's" d="M0 0C9 ' + (L * .3).toFixed(0) + ' -9 ' + (L * .62).toFixed(0) + ' 0 ' + L + '"/>', lado = 1;
    for (var y = 10; y < L; y += r(11, 16)) { lado = -lado; g += hoja(0, y, lado * r(110, 140), r(.42, .62), d0 + (y / L) * 1.3); }
    g += hoja(0, L, 180, .6, d0 + 1.35);
    return '<svg class="liana" viewBox="-30 0 60 ' + (L + 22) + '" style="left:' + x.toFixed(0) + 'px;width:60px;height:' + (L + 22) + 'px;margin-left:-30px;--b:-' + r(0, 6).toFixed(1) + 's">' + g + '</svg>';
  }
  function guia(W) {
    var p = 'M0 0', x;
    for (x = 0; x < W; x += 120) p += 'Q' + (x + 30) + ' -5 ' + (x + 60) + ' 0T' + (x + 120) + ' 0';
    var g = '<path class="tl" pathLength="1" d="' + p + '"/>', lado = 1;
    for (x = 14; x < W; x += r(18, 28)) { lado = -lado; g += hoja(x, 0, lado > 0 ? r(25, 70) : r(-70, -25) + (Math.random() < .35 ? 180 : 0), r(.38, .55), (x / W) * 1.6); }
    return '<svg class="guia" width="' + W + '" height="28" viewBox="0 -14 ' + W + ' 28">' + g + '</svg>';
  }
  var verde = $('.verde'), anchoVerde = 0;
  function armarVerde(animar) {
    var W = verde.offsetWidth; if (!W || W === anchoVerde) return; anchoVerde = W;
    var h = '<div class="verde-in"><div class="arbustos">', x = r(10, 40);
    while (x < W - 20) { h += arbusto(x, r(58, 104), (x / W) * 1.2); x += r(70, 150); }
    h += '</div>' + guia(W);
    (W < 600 ? [.06, .2, .82, .95] : [.04, .11, .2, .29, .72, .81, .9, .97]).forEach(function (p, i) { h += liana(W * p, (W < 600 ? r(50, 100) : r(70, 170)) * (i % 2 ? .75 : 1), .4 + r(0, .6)); });
    verde.innerHTML = h + '</div>';
    if (!animar) verde.classList.add('crece');
  }
  if (verde) {
    armarVerde(true);
    if (io && !calma) { var ioV = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { requestAnimationFrame(function () { verde.classList.add('crece'); }); ioV.disconnect(); } }, { rootMargin: '0px 0px -60px 0px' }); ioV.observe($('.footer')); }
    else verde.classList.add('crece');
    var tv; addEventListener('resize', function () { clearTimeout(tv); tv = setTimeout(function () { armarVerde(false); }, 250); });
  }

  /* ---------- Arranque ---------- */
  root.classList.add('js-ok');
  pintar();
  preloader(function () {
    $$('.hero [data-split]').forEach(function (t) { t.classList.add('in'); });
    observar(); alScroll();
  });
})();
