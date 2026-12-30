// Portada de la agencia: menú que se vuelve sólido al bajar y menú de celular.
(() => {
  const nav = document.getElementById('nav');
  const boton = nav.querySelector('.nav-boton');
  const menu = document.getElementById('menu');
  const solida = () => nav.classList.toggle('solida', window.scrollY > 40);
  solida();
  window.addEventListener('scroll', solida, { passive: true });

  const cerrar = () => {
    nav.classList.remove('abierta');
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-label', 'Abrir menú');
  };
  boton.addEventListener('click', () => {
    const abierta = nav.classList.toggle('abierta');
    boton.setAttribute('aria-expanded', String(abierta));
    boton.setAttribute('aria-label', abierta ? 'Cerrar menú' : 'Abrir menú');
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) cerrar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('abierta')) { cerrar(); boton.focus(); } });
})();
