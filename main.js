/* 14 Segundos: año del pie y entrada suave de las piezas al desplazarse. */
document.getElementById('anio').textContent = new Date().getFullYear();

(() => {
  const raiz = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const piezas = document.querySelectorAll('.casa-frase, .servicio, .panorama-tarjeta, .plan, .cita, .cifras li, .contacto');
  const io = new IntersectionObserver((entradas) => entradas.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  piezas.forEach((el) => { el.classList.add('entra'); io.observe(el); });
  // El modo construcción muestra todo sin esta animación.
  new MutationObserver(() => {
    if (raiz.classList.contains('construyendo')) piezas.forEach((el) => el.classList.add('visto'));
  }).observe(raiz, { attributes: true, attributeFilter: ['class'] });
})();
