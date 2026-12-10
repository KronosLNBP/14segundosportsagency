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
