// 14 Segundos Sports Agency
(() => {
  const top = document.querySelector('.top');
  const btn = document.querySelector('.menu-btn');
  btn.addEventListener('click', () => {
    const abierto = top.classList.toggle('abierto');
    btn.setAttribute('aria-expanded', abierto);
  });
  document.querySelectorAll('#menu a').forEach(a => a.addEventListener('click', () => {
    top.classList.remove('abierto'); btn.setAttribute('aria-expanded', false);
  }));

  // Reloj de posesión: cuenta 14 → 0 y vuelve a empezar.
  const seg = document.getElementById('seg');
  const arco = document.querySelector('.avance');
  const largo = 2 * Math.PI * 90;
  let t = 14;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pinta = () => {
    seg.textContent = t;
    arco.style.strokeDashoffset = largo * (1 - t / 14);
  };
  pinta();
  if (!quieto) setInterval(() => { t = t <= 0 ? 14 : t - 1; pinta(); }, 1000);

  // Aparición al hacer scroll.
  const els = document.querySelectorAll('.bloque h2, .tarjeta, .prog, .cobertura > div, .redes li, .texto');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('ver'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => { el.classList.add('rev'); io.observe(el); });
  }

  // Formulario: copia el mensaje y abre el Instagram para enviarlo por DM.
  const form = document.getElementById('form');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = new FormData(form);
    const txt = `Hola 14 Segundos, soy ${d.get('nombre')}${d.get('org') ? ' de ' + d.get('org') : ''}.\nTema: ${d.get('tema')}\n${d.get('msg')}`;
    const nota = document.getElementById('nota');
    try { await navigator.clipboard.writeText(txt); nota.textContent = '¡Mensaje copiado! Pégalo en el mensaje directo de Instagram.'; }
    catch { nota.textContent = 'Copia tu mensaje y envíalo por mensaje directo en Instagram.'; }
    window.open('https://ig.me/m/14segundos_', '_blank', 'noopener');
  });

  document.getElementById('anio').textContent = new Date().getFullYear();
})();
