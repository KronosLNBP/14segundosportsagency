/* 14 Segundos · propuesta B: menú, foto que sigue al cursor en servicios, contadores y entradas. */
document.getElementById('anio').textContent = new Date().getFullYear();
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menú móvil
const nav = document.querySelector('.nav');
const botonMenu = document.querySelector('.nav-menu');
botonMenu.addEventListener('click', () => botonMenu.setAttribute('aria-expanded', nav.classList.toggle('abierto')));
document.querySelectorAll('.nav-enlaces a').forEach((a) => a.addEventListener('click', () => {
  nav.classList.remove('abierto'); botonMenu.setAttribute('aria-expanded', false);
}));

// Servicios: la foto del servicio sigue al cursor (solo con ratón).
const foto = document.getElementById('lista-foto');
if (matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.lista a').forEach((a) => {
    a.addEventListener('mouseenter', () => { foto.src = a.dataset.foto; foto.classList.add('ver'); });
    a.addEventListener('mouseleave', () => foto.classList.remove('ver'));
    a.addEventListener('mousemove', (e) => { foto.style.left = e.clientX + 150 + 'px'; foto.style.top = e.clientY + 'px'; });
  });
}

// Contadores: cuentan hasta su número al aparecer.
function contar(el) {
  const meta = Number(el.dataset.num); const t0 = performance.now(); const dur = 1400;
  const paso = (t) => {
    const p = Math.min(1, (t - t0) / dur); const v = Math.round(meta * (1 - Math.pow(1 - p, 3)));
    el.textContent = v.toLocaleString('en-US');
    if (p < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

if (!quieto && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visto');
    e.target.querySelectorAll?.('[data-num]').forEach(contar);
    if (e.target.dataset.num) contar(e.target);
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.manifiesto-txt, .lista li, .pieza, .cifras, .prog, .contacto-txt').forEach((el) => { el.classList.add('entra'); io.observe(el); });
  document.querySelectorAll('.hero-cifras dt').forEach(contar);
}

/* Portada: la foto de Fer se rompe como vidrio al hacer scroll.
   Primero aparecen grietas desde el pecho y después los pedazos salen volando,
   más lejos con cada scroll. Al subir, la foto se arma de nuevo. */
(() => {
  const hero = document.querySelector('.hero');
  const img = document.querySelector('.hero-fer');
  if (!hero || !img || quieto) return;

  const lienzo = document.createElement('canvas');
  lienzo.className = 'hero-vidrio';
  lienzo.setAttribute('aria-hidden', 'true');
  hero.appendChild(lienzo);
  const ctx = lienzo.getContext('2d');

  let pedazos = [], dpr = 1, ultimoP = -1, pendiente = false, caja = null;
  const azar = (() => { let s = 14; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

  function armar() {
    if (!img.complete || !img.naturalWidth) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const rh = hero.getBoundingClientRect();
    const ri = img.getBoundingClientRect();
    lienzo.width = Math.round(rh.width * dpr);
    lienzo.height = Math.round(rh.height * dpr);
    caja = { x: ri.left - rh.left, y: ri.top - rh.top, w: ri.width, h: ri.height };

    // Telaraña de vidrio: anillos alrededor del punto de impacto (pecho) y sectores con ángulos irregulares.
    const movil = rh.width < 700;
    const SECT = movil ? 14 : 20, ANIL = movil ? 7 : 9;
    const cx = caja.w * 0.5, cy = caja.h * 0.42;
    const rMax = Math.hypot(Math.max(cx, caja.w - cx), Math.max(cy, caja.h - cy)) * 1.02;
    const ang = [];
    for (let j = 0; j < SECT; j++) ang.push((j + (azar() - 0.5) * 0.7) / SECT * Math.PI * 2);
    const V = [];
    for (let k = 0; k <= ANIL; k++) {
      V.push(ang.map((a) => {
        if (k === 0) return [cx, cy];
        const r = rMax * Math.pow(k / ANIL, 1.35) * (k === ANIL ? 1 : 0.86 + azar() * 0.28);
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      }));
    }

    pedazos = [];
    for (let k = 0; k < ANIL; k++) {
      for (let j = 0; j < SECT; j++) {
        const j2 = (j + 1) % SECT;
        const pol = k === 0 ? [V[0][j], V[1][j], V[1][j2]] : [V[k][j], V[k][j2], V[k + 1][j2], V[k + 1][j]];
        const xs = pol.map((v) => v[0]), ys = pol.map((v) => v[1]);
        const bx = Math.max(0, Math.floor(Math.min(...xs))), by = Math.max(0, Math.floor(Math.min(...ys)));
        const bw = Math.min(caja.w, Math.ceil(Math.max(...xs))) - bx, bh = Math.min(caja.h, Math.ceil(Math.max(...ys))) - by;
        if (bw < 2 || bh < 2) continue;
        // Cada pedazo se pinta una sola vez en su propio lienzo.
        const c = document.createElement('canvas');
        c.width = Math.ceil(bw * dpr); c.height = Math.ceil(bh * dpr);
        const g = c.getContext('2d');
        g.scale(dpr, dpr);
        g.beginPath(); pol.forEach((v, i) => (i ? g.lineTo : g.moveTo).call(g, v[0] - bx, v[1] - by)); g.closePath(); g.clip();
        g.drawImage(img, -bx, -by, caja.w, caja.h);
        // Descarta pedazos vacíos (fondo transparente del recorte).
        const muestra = g.getImageData(0, 0, c.width, c.height).data;
        let lleno = false;
        for (let i = 3; i < muestra.length; i += 64) if (muestra[i] > 8) { lleno = true; break; }
        if (!lleno) continue;
        const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
        const dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy) || 1;
        const fuerza = 260 + azar() * 520;
        pedazos.push({
          c, bx, by, bw, bh, pol, mx, my, anillo: k / ANIL,
          vx: dx / d * fuerza + (azar() - 0.5) * 120,
          vy: dy / d * fuerza * 0.7 - 120 - azar() * 160,
          giro: (azar() - 0.5) * 5,
          t: 0.08 + 0.55 * (k / ANIL) + azar() * 0.14,
        });
      }
    }
    ultimoP = -1;
    pintar();
  }

  function progreso() {
    const alto = hero.offsetHeight || 1;
    return limitar(window.scrollY / (alto * 0.75), 0, 1);
  }

  function pintar() {
    pendiente = false;
    const p = progreso();
    if (p === ultimoP || !caja) return;
    ultimoP = p;
    const enReposo = p <= 0.001;
    img.style.visibility = enReposo ? 'visible' : 'hidden';
    lienzo.style.visibility = enReposo ? 'hidden' : 'visible';
    if (enReposo) return;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    ctx.setTransform(dpr, 0, 0, dpr, caja.x * dpr, caja.y * dpr);

    // Pedazos en su lugar y grietas sobre ellos.
    const quietos = [];
    for (const s of pedazos) {
      if (p <= s.t) { ctx.drawImage(s.c, s.bx, s.by, s.bw, s.bh); quietos.push(s); }
    }
    const grieta = limitar(p / 0.03, 0, 1);
    const alcance = limitar(p / 0.12, 0, 1); // las grietas avanzan del pecho hacia afuera
    if (quietos.length) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.strokeStyle = `rgba(255,255,255,${0.6 * grieta})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (const s of quietos) { if (s.anillo > alcance) continue; s.pol.forEach((v, i) => (i ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1]))); ctx.closePath(); }
      ctx.stroke();
      ctx.restore();
    }

    // Pedazos en vuelo: salen del impacto, giran, caen y se desvanecen.
    for (const s of pedazos) {
      if (p <= s.t) continue;
      const q = limitar((p - s.t) / 0.38, 0, 1);
      const e = q * q;
      const alfa = 1 - Math.pow(q, 1.6);
      if (alfa <= 0.01) continue;
      const ox = s.vx * e, oy = s.vy * e + 900 * e * e;
      const esc = 1 - 0.35 * q;
      ctx.save();
      ctx.globalAlpha = alfa;
      ctx.translate(s.mx + ox, s.my + oy);
      ctx.rotate(s.giro * e);
      ctx.scale(esc, esc);
      ctx.drawImage(s.c, s.bx - s.mx, s.by - s.my, s.bw, s.bh);
      ctx.strokeStyle = 'rgba(255,255,255,.35)';
      ctx.lineWidth = 1;
      ctx.beginPath(); s.pol.forEach((v, i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, v[0] - s.mx, v[1] - s.my)); ctx.closePath(); ctx.stroke();
      ctx.restore();
    }
  }

  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
  let espera;
  const rearmar = () => { clearTimeout(espera); espera = setTimeout(armar, 150); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', rearmar);
  if (img.complete) armar(); else img.addEventListener('load', armar);
  if (document.fonts) document.fonts.ready.then(rearmar);
  img.addEventListener('transitionend', rearmar); // la foto entra con animación: medir cuando termina
})();

/* Barra de redes: aparece por la izquierda cuando la foto de la portada ya se rompió
   (al final de la portada) y se esconde al volver arriba. */
(() => {
  const barra = document.getElementById('redes-lateral');
  const hero = document.querySelector('.hero');
  if (!barra || !hero) return;
  let pendiente = false;
  const revisar = () => {
    pendiente = false;
    const ver = window.scrollY >= hero.offsetHeight * 0.75;
    barra.classList.toggle('ver', ver);
    barra.inert = !ver; // oculta para teclado y lectores mientras no se ve
  };
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(revisar); } }, { passive: true });
  revisar();
})();

/* ===== Ronda 1 ===== */
// Intro: reloj de posesión 14 → 0 con bocina. Una vez por sesión; un clic la salta.
(() => {
  const intro = document.getElementById('intro');
  if (!intro) return;
  let visto = false;
  try { visto = sessionStorage.getItem('ik14-intro') === '1'; sessionStorage.setItem('ik14-intro', '1'); } catch {}
  if (visto || quieto) { document.documentElement.classList.add('sin-intro'); return; }
  const num = document.getElementById('intro-num');
  document.body.style.overflow = 'hidden';
  let n = 14, fin = false;
  const cerrar = () => {
    if (fin) return; fin = true;
    intro.classList.add('fuera');
    document.body.style.overflow = '';
    setTimeout(() => intro.remove(), 800);
  };
  const tic = setInterval(() => {
    n--; num.textContent = Math.max(n, 0);
    if (n <= 0) { clearInterval(tic); intro.classList.add('bocina'); setTimeout(cerrar, 380); }
  }, 85);
  intro.addEventListener('click', () => { clearInterval(tic); cerrar(); });
  addEventListener('keydown', () => { clearInterval(tic); cerrar(); }, { once: true });
})();

// Reloj del menú: 14 arriba de la página, 0 al llegar al final; bocina al tocar cero.
(() => {
  const reloj = document.getElementById('reloj-nav');
  if (!reloj) return;
  const arco = reloj.querySelector('.rn-avance'), txt = reloj.querySelector('span');
  const largo = 2 * Math.PI * 19;
  let previo = -1, pendiente = false;
  const pintar = () => {
    pendiente = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    const v = Math.ceil(14 * (1 - p));
    arco.style.strokeDashoffset = largo * p;
    if (v !== previo) {
      txt.textContent = v;
      reloj.classList.toggle('cero', v === 0);
      previo = v;
    }
  };
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }, { passive: true });
  addEventListener('resize', pintar);
  pintar();
})();

// Marcador: los LED cuentan al aparecer.
(() => {
  const leds = document.querySelectorAll('.marcador .led[data-num]');
  if (!leds.length || quieto || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { leds.forEach(contar); io.disconnect(); }
  }), { threshold: .4 });
  io.observe(document.querySelector('.marcador'));
})();

// Videos: la miniatura se cambia por el video al tocarla (no carga YouTube hasta que alguien lo pide).
(() => {
  const modal = document.createElement('div');
  modal.className = 'vid-modal'; modal.hidden = true;
  modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', 'Video');
  modal.innerHTML = '<button class="vid-cerrar" type="button" aria-label="Cerrar video">×</button><div class="vid-modal-caja"></div>';
  document.body.appendChild(modal);
  const caja = modal.querySelector('.vid-modal-caja');
  let origen = null;
  const cerrar = () => { modal.hidden = true; caja.innerHTML = ''; document.body.style.overflow = ''; origen?.focus(); };
  modal.querySelector('.vid-cerrar').addEventListener('click', cerrar);
  modal.addEventListener('click', (e) => { if (e.target === modal) cerrar(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) cerrar(); });
  document.querySelectorAll('.vid[data-id]').forEach((b) => {
    const titulo = b.querySelector('b')?.textContent || 'Video';
    b.setAttribute('aria-label', 'Reproducir: ' + titulo);
    b.addEventListener('click', () => {
      origen = b;
      caja.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1&rel=0" title="${titulo.replace(/"/g, '&quot;')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      modal.hidden = false; document.body.style.overflow = 'hidden';
      modal.querySelector('.vid-cerrar').focus();
    });
  });
})();

/* ===== Ronda 2 ===== */
// Portada lista: suben las letras y entra Fer (después de la intro, si la hubo).
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const intro = document.getElementById('intro');
  const listo = () => hero.classList.add('listo');
  if (!intro || document.documentElement.classList.contains('sin-intro') || quieto) { requestAnimationFrame(listo); return; }
  new MutationObserver((m, o) => { if (intro.classList.contains('fuera')) { setTimeout(listo, 150); o.disconnect(); } })
    .observe(intro, { attributes: true, attributeFilter: ['class'] });
  setTimeout(listo, 3500); // por si acaso
})();

// Títulos h2: cada renglón sube desde abajo al aparecer.
(() => {
  if (quieto || !('IntersectionObserver' in window)) return;
  const titulos = document.querySelectorAll('main h2');
  titulos.forEach((h) => {
    const partes = h.innerHTML.split(/<br\s*\/?>/i);
    h.innerHTML = partes.map((p) => `<span class="renglon"><span>${p.trim()}</span></span>`).join('');
  });
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('revelado'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  titulos.forEach((h) => io.observe(h));
  // Respaldo: si se salta a una sección con un enlace, revela lo que ya está a la vista o arriba.
  let pend = false;
  const revisar = () => {
    pend = false;
    titulos.forEach((h) => { if (!h.classList.contains('revelado') && h.getBoundingClientRect().top < innerHeight * 0.95) h.classList.add('revelado'); });
  };
  addEventListener('scroll', () => { if (!pend) { pend = true; setTimeout(revisar, 120); } }, { passive: true });
  addEventListener('hashchange', revisar);
})();

// Cursor que sigue al ratón (solo escritorio con ratón).
(() => {
  if (quieto || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const anillo = document.createElement('div'); anillo.className = 'cursor'; anillo.setAttribute('aria-hidden', 'true');
  const punto = document.createElement('div'); punto.className = 'cursor-punto'; punto.setAttribute('aria-hidden', 'true');
  document.body.append(anillo, punto);
  let x = innerWidth / 2, y = innerHeight / 2, ax = x, ay = y;
  addEventListener('mousemove', (e) => {
    x = e.clientX; y = e.clientY;
    punto.style.transform = `translate(${x}px, ${y}px)`;
    anillo.classList.add('activo'); punto.classList.add('activo');
  }, { passive: true });
  document.addEventListener('mouseleave', () => { anillo.classList.remove('activo'); punto.classList.remove('activo'); });
  const mover = () => {
    ax += (x - ax) * 0.18; ay += (y - ay) * 0.18;
    anillo.style.transform = `translate(${ax}px, ${ay}px)`;
    requestAnimationFrame(mover);
  };
  mover();
  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest('.vid, .pieza, .prog, a, button');
    anillo.classList.toggle('sobre', !!t);
    const etiqueta = e.target.closest('.vid') ? 'Play' : e.target.closest('.pieza') ? 'Ver' : e.target.closest('.prog') ? 'Ir' : '';
    anillo.classList.toggle('texto', !!etiqueta);
    anillo.textContent = etiqueta;
  });
})();

// Botones magnéticos: se acercan un poco al cursor.
(() => {
  if (quieto || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll('.btn, .redes-lateral a').forEach((b) => {
    b.classList.add('magnetico');
    b.addEventListener('mousemove', (e) => {
      const r = b.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width / 2) / r.width, dy = (e.clientY - r.top - r.height / 2) / r.height;
      b.style.transform = `translate(${dx * 10}px, ${dy * 8}px)`;
    });
    b.addEventListener('mouseleave', () => { b.style.transform = ''; });
  });
})();

// Pie: en táctil, el texto grande se llena al llegar al final.
(() => {
  const pie = document.querySelector('.pie');
  if (!pie || !('IntersectionObserver' in window) || matchMedia('(hover: hover)').matches) return;
  new IntersectionObserver((es) => es.forEach((e) => pie.classList.toggle('lleno', e.isIntersecting)), { threshold: .6 }).observe(pie);
})();

/* ===== Ronda 4 ===== */
// Tira de momentos: se arrastra con el ratón (en táctil se desliza normal) y con flechas del teclado.
(() => {
  const pista = document.getElementById('tira-pista');
  if (!pista) return;
  let abajo = false, x0 = 0, s0 = 0, movio = false;
  pista.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    abajo = true; movio = false; x0 = e.clientX; s0 = pista.scrollLeft; pista.setPointerCapture(e.pointerId);
  });
  pista.addEventListener('pointermove', (e) => {
    if (!abajo) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 4) { movio = true; pista.classList.add('arrastrando'); }
    pista.scrollLeft = s0 - dx;
  });
  const soltar = () => { abajo = false; pista.classList.remove('arrastrando'); };
  pista.addEventListener('pointerup', soltar);
  pista.addEventListener('pointercancel', soltar);
  pista.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { pista.scrollBy({ left: 360, behavior: quieto ? 'auto' : 'smooth' }); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { pista.scrollBy({ left: -360, behavior: quieto ? 'auto' : 'smooth' }); e.preventDefault(); }
  });
})();

// Carta de jugador: se inclina con el ratón y brilla donde está el cursor.
(() => {
  const carta = document.querySelector('.carta');
  if (!carta || quieto || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const int = carta.querySelector('.carta-int');
  carta.addEventListener('mousemove', (e) => {
    const r = carta.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    int.style.transform = `rotateY(${(px - .5) * 16}deg) rotateX(${(.5 - py) * 14}deg)`;
    int.style.setProperty('--bx', px * 100 + '%'); int.style.setProperty('--by', py * 100 + '%');
  });
  carta.addEventListener('mouseleave', () => { int.style.transform = ''; });
})();

/* ===== Ronda 5 ===== */
// Celular: botón «Hablemos» flotante después de la portada; se oculta al llegar a contacto.
(() => {
  const flota = document.getElementById('flota');
  const hero = document.querySelector('.hero');
  const contacto = document.getElementById('contacto');
  if (!flota || !hero) return;
  let pend = false;
  const revisar = () => {
    pend = false;
    const c = contacto.getBoundingClientRect();
    const ver = scrollY >= hero.offsetHeight * 0.75 && !(c.top < innerHeight && c.bottom > 0);
    flota.classList.toggle('ver', ver);
    flota.inert = !ver;
  };
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(revisar); } }, { passive: true });
  revisar();
})();

// Celular: puntos del carrusel del mosaico de trabajo.
(() => {
  const mos = document.querySelector('.mosaico');
  if (!mos) return;
  const piezas = [...mos.querySelectorAll('.pieza')];
  const puntos = document.createElement('div');
  puntos.className = 'mosaico-puntos'; puntos.setAttribute('aria-hidden', 'true');
  puntos.innerHTML = piezas.map(() => '<span></span>').join('');
  mos.after(puntos);
  const marcar = () => {
    const centro = mos.scrollLeft + mos.clientWidth / 2;
    let mejor = 0, dist = Infinity;
    piezas.forEach((p, i) => { const d = Math.abs(p.offsetLeft + p.offsetWidth / 2 - centro); if (d < dist) { dist = d; mejor = i; } });
    puntos.querySelectorAll('span').forEach((s, i) => s.classList.toggle('activo', i === mejor));
  };
  mos.addEventListener('scroll', () => requestAnimationFrame(marcar), { passive: true });
  marcar();
})();
