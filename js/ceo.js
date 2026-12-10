// Página del CEO: menú, galería con filtros y visor con descarga.
import { FOTOS } from './galeria-ceo.js?v=20261210b';

const top = document.querySelector('.top');
const btn = document.querySelector('.menu-btn');
btn.addEventListener('click', () => btn.setAttribute('aria-expanded', top.classList.toggle('abierto')));
document.querySelectorAll('#menu a').forEach(a => a.addEventListener('click', () => top.classList.remove('abierto')));
document.getElementById('anio').textContent = new Date().getFullYear();

const grid = document.getElementById('galeria-grid');
const filtros = document.getElementById('filtros');
const cats = ['Todas', ...new Set(FOTOS.map(f => f.c))];
let lista = FOTOS, actual = 0;

cats.forEach((c, i) => {
  const b = document.createElement('button');
  b.textContent = c; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === 0);
  b.addEventListener('click', () => {
    filtros.querySelectorAll('button').forEach(x => x.setAttribute('aria-selected', x === b));
    lista = c === 'Todas' ? FOTOS : FOTOS.filter(f => f.c === c);
    pinta();
  });
  filtros.append(b);
});

function pinta() {
  grid.innerHTML = '';
  lista.forEach((f, i) => {
    const a = document.createElement('a');
    a.href = `img/ceo/${f.f}.jpg`;
    a.className = 'foto' + (f.h > f.w * 1.15 ? ' alta' : '');
    a.innerHTML = `<img src="img/ceo/${f.f}-t.jpg" alt="Fer Vargas · ${f.t}" loading="lazy" width="${f.w}" height="${f.h}"><span>${f.t}</span>`;
    a.addEventListener('click', e => { e.preventDefault(); abre(i); });
    grid.append(a);
  });
}
pinta();

const visor = document.getElementById('visor');
const vimg = document.getElementById('v-img');
function abre(i) {
  actual = (i + lista.length) % lista.length;
  const f = lista[actual];
  vimg.src = `img/ceo/${f.f}.jpg`; vimg.alt = `Fer Vargas · ${f.t}`;
  document.getElementById('v-tit').textContent = f.t;
  const d = document.getElementById('v-desc');
  d.href = vimg.src; d.download = `fer-vargas-${f.f}.jpg`;
  visor.hidden = false; document.body.style.overflow = 'hidden';
}
function cierra() { visor.hidden = true; document.body.style.overflow = ''; }
visor.querySelector('.v-cerrar').onclick = cierra;
visor.querySelector('.v-ant').onclick = () => abre(actual - 1);
visor.querySelector('.v-sig').onclick = () => abre(actual + 1);
visor.addEventListener('click', e => { if (e.target === visor) cierra(); });
addEventListener('keydown', e => {
  if (visor.hidden) return;
  if (e.key === 'Escape') cierra();
  if (e.key === 'ArrowLeft') abre(actual - 1);
  if (e.key === 'ArrowRight') abre(actual + 1);
});
let x0 = null;
visor.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
visor.addEventListener('touchend', e => {
  if (x0 === null) return;
  const dx = e.changedTouches[0].clientX - x0; x0 = null;
  if (Math.abs(dx) > 50) abre(actual + (dx < 0 ? 1 : -1));
});
