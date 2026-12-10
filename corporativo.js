/* Página corporativa: año, entrada suave y formulario que abre un mensaje directo de Instagram. */
document.getElementById('anio').textContent = new Date().getFullYear();

if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.co-pilares article, .co-lista li, .co-plan, .co-pasos li, .co-tira .foto, .co-descargas li')
    .forEach((el) => { el.classList.add('entra'); io.observe(el); });
}

document.getElementById('co-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const d = new FormData(e.target);
  const texto = `Hola 14 Segundos, soy ${d.get('nombre')} de ${d.get('empresa')}.\nMe interesa: ${d.get('interes')}.\n${d.get('msg') || ''}`.trim();
  const nota = document.getElementById('co-nota');
  try { await navigator.clipboard.writeText(texto); nota.textContent = '¡Mensaje copiado! Pégalo en el mensaje directo de Instagram que se abrió.'; }
  catch { nota.textContent = 'Copia tu mensaje y envíalo por mensaje directo en Instagram.'; }
  window.open('https://ig.me/m/14segundos_', '_blank', 'noopener');
});
