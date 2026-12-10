/* Modo construcción: repite en pantalla, acelerada, la creación de la página.
   Teclas: Espacio o clic inicia (tras 2 s) · R vuelve a blanco · Esc sale.
   Dirección: index.html?construir  ·  opciones: &duracion=25 &auto &visita (no oculta el puntero) */
(() => {
  'use strict';

  const AGENTES = {
    direccion: ['Dirección', '#e11d48'],
    marca: ['Marca', '#c026d3'],
    copy: ['Copy', '#ea580c'],
    diseno: ['Diseño', '#7c3aed'],
    imagenes: ['Imágenes', '#0891b2'],
    frontend: ['Frontend', '#2563eb'],
    animacion: ['Animación', '#db2777'],
    seo: ['SEO', '#16a34a'],
    movil: ['Móvil', '#ca8a04'],
    revision: ['Revisión', '#0f766e'],
  };
  const IDS = Object.keys(AGENTES);

  // Parte del tiempo total que ocupa cada sección: [inicio, fin].
  const VENTANAS = {
    MENU: [0, 0.06], PORTADA: [0.04, 0.26], 'LA CASA': [0.27, 0.34],
    HABITACIONES: [0.34, 0.48], PANORAMA: [0.49, 0.62], EXPERIENCIAS: [0.62, 0.75],
    OPINIONES: [0.75, 0.84], RESERVA: [0.84, 0.9], PIE: [0.9, 0.96],
  };

  const params = new URLSearchParams(location.search);
  const DURACION = Math.min(120, Math.max(8, Number(params.get('duracion')) || 25));
  const ESPERA = 2;
  const raiz = document.documentElement;

  let estado = 'apagado'; // apagado | listo | corriendo
  let bloques = [];
  let cursores = [];
  let capa, barra, registro, cuadro = 0, inicio = 0, previo = 0, scrollY = 0, azar;

  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
  const suave = (v) => v * v * (3 - 2 * v);
  const semilla = (s) => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const crear = (etiqueta, clase, padre, texto) => {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    if (padre) padre.appendChild(el);
    return el;
  };

  /* ---------- Preparación ---------- */

  function leerBloques() {
    const lista = [...document.querySelectorAll('[data-bloque]')].map((el) => ({
      el,
      nombre: el.dataset.bloque,
      tipo: el.dataset.tipo || 'caja',
      agente: AGENTES[el.dataset.agente] ? el.dataset.agente : 'frontend',
      seccion: el.closest('[data-seccion]'),
      fase: 0, // 0 oculto · 1 en obra · 2 listo
    }));

    const porSeccion = new Map();
    lista.forEach((b) => {
      if (!porSeccion.has(b.seccion)) porSeccion.set(b.seccion, []);
      porSeccion.get(b.seccion).push(b);
    });

    const secciones = [...porSeccion.keys()];
    const conocidas = secciones.every((s) => s && VENTANAS[s.dataset.seccion]);
    porSeccion.forEach((grupo, seccion) => {
      const i = secciones.indexOf(seccion);
      const nombre = seccion ? seccion.dataset.seccion : '';
      const [a, z] = conocidas ? VENTANAS[nombre] : [i / secciones.length * 0.96, (i + 1) / secciones.length * 0.96];
      const largo = (z - a) * DURACION;
      grupo.forEach((b, n) => {
        b.nombreSeccion = nombre;
        b.t0 = a * DURACION + (largo * 0.72 * n) / grupo.length;
        const letras = b.el.textContent.trim().length;
        let dur = 0.45;
        if (b.tipo === 'texto') dur = limitar(letras * 0.032, 0.45, 1.8);
        if (b.tipo === 'foto') dur = nombre === 'PORTADA' ? 2.2 : 1.3;
        if (b.tipo === 'foto' && b.el.dataset.boceto) {
          dur = (nombre === 'PORTADA' ? 4 : 2.5) * (DURACION / 25);
          b.boceto = new Image();
          b.boceto.src = b.el.dataset.boceto;
        }
        if (b.el.hasAttribute('data-contar')) dur = 1.2;
        b.t1 = Math.min(b.t0 + dur, DURACION - 0.15);
      });
    });
    return lista.sort((x, y) => x.t0 - y.t0);
  }

  function entrar() {
    if (estado !== 'apagado') return;
    estado = 'listo';
    raiz.classList.add('construyendo');
    if (params.has('visita')) raiz.classList.add('cb-visita');
    document.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
    window.scrollTo(0, 0);
    scrollY = 0;
    azar = semilla(9);
    bloques = leerBloques();
    bloques.forEach((b) => b.el.classList.add('cb-oculto'));
    montarCapa();
    previo = performance.now();
    cuadro = requestAnimationFrame(dibujar);
  }

  function salir() {
    if (estado === 'apagado') return;
    cancelAnimationFrame(cuadro);
    bloques.forEach(limpiar);
    capa.remove();
    raiz.classList.remove('construyendo', 'cb-visita');
    estado = 'apagado';
  }

  function reiniciar() {
    salir();
    entrar();
  }

  function iniciar() {
    if (estado === 'apagado') entrar();
    else if (estado === 'corriendo') return;
    estado = 'corriendo';
    inicio = performance.now() + ESPERA * 1000;
  }

  function limpiar(b) {
    restaurarTexto(b);
    b.convertida = false;
    if (b.lienzo) { b.lienzo.remove(); b.lienzo = null; }
    if (b.img) { b.img.style.opacity = ''; }
    if (b.posicion !== undefined) { b.el.style.position = b.posicion; b.posicion = undefined; }
    if (b.marco) { b.marco.remove(); b.marco = null; }
    if (b.hueco) { b.hueco.remove(); b.hueco = null; }
    b.el.classList.remove('cb-oculto');
    b.fase = 0;
  }

  /* ---------- Capa de agentes ---------- */

  function montarCapa() {
    capa = crear('div', 'cb-capa', document.body);
    capa.setAttribute('aria-hidden', 'true');

    cursores = IDS.map((id, i) => {
      const [nombre, color] = AGENTES[id];
      const el = crear('div', 'cb-cursor', capa);
      el.style.setProperty('--c', color);
      el.innerHTML = '<svg viewBox="0 0 16 20" width="18" height="22"><path d="M1 1l13 10.5H7.8L4.6 18z"/></svg>';
      crear('span', '', el, nombre);
      const x = innerWidth * (0.12 + 0.76 * azar());
      const y = innerHeight * (0.15 + 0.65 * azar());
      return { id, el, x, y, mx: x, my: y, cambio: 0, fase: i * 1.7 };
    });

    barra = crear('div', 'cb-barra', capa);
    const caras = crear('div', 'cb-caras', barra);
    IDS.forEach((id) => {
      const cara = crear('i', '', caras, AGENTES[id][0][0]);
      cara.style.background = AGENTES[id][1];
    });
    crear('b', '', barra, `${IDS.length} agentes`);
    barra.seccion = crear('span', 'cb-seccion', barra, 'EN ESPERA');
    const pista = crear('div', 'cb-pista', barra);
    barra.avance = crear('div', '', pista);
    barra.pct = crear('span', 'cb-pct', barra, `0/${bloques.length} piezas`);
    crear('em', '', barra, 'repetición acelerada');

    registro = crear('div', 'cb-registro', capa);
    crear('h4', '', registro, 'Registro de agentes');
    registro.lista = crear('ul', '', registro);
  }

  function anotar(t, agente, texto) {
    const li = crear('li', '', registro.lista);
    crear('time', '', li, `00:${String(Math.floor(t)).padStart(2, '0')}`);
    const quien = crear('b', '', li, AGENTES[agente][0]);
    quien.style.background = AGENTES[agente][1];
    crear('span', '', li, texto);
    while (registro.lista.children.length > 5) registro.lista.firstChild.remove();
  }

  /* ---------- Efectos por tipo ---------- */

  function partirTexto(b) {
    const nodos = [];
    const camino = document.createTreeWalker(b.el, NodeFilter.SHOW_TEXT);
    while (camino.nextNode()) if (camino.currentNode.nodeValue.trim()) nodos.push(camino.currentNode);
    b.letras = [];
    b.cambios = nodos.map((nodo) => {
      const envoltura = crear('span', 'cb-texto');
      nodo.nodeValue.split(/(\s+)/).forEach((trozo) => {
        if (!trozo) return;
        if (/^\s+$/.test(trozo)) { envoltura.appendChild(document.createTextNode(trozo)); return; }
        const palabra = crear('span', 'cb-palabra', envoltura);
        [...trozo].forEach((c) => b.letras.push(crear('span', 'cb-letra', palabra, c)));
      });
      nodo.replaceWith(envoltura);
      return [envoltura, nodo];
    });
    b.vistas = 0;
  }

  function restaurarTexto(b) {
    if (b.cambios) { b.cambios.forEach(([env, nodo]) => env.replaceWith(nodo)); b.cambios = null; b.letras = null; }
    if (b.contador) { b.contador.nodo.nodeValue = b.contador.original; b.contador = null; }
  }

  function prepararContador(b) {
    const camino = document.createTreeWalker(b.el, NodeFilter.SHOW_TEXT);
    while (camino.nextNode()) {
      const nodo = camino.currentNode;
      const hallado = nodo.nodeValue.match(/\d+(?:[.,]\d+)*/);
      if (!hallado) continue;
      const crudo = hallado[0];
      const miles = /^\d{1,3}([.,]\d{3})+$/.test(crudo);
      const decimales = !miles && /[.,]\d+$/.test(crudo) ? crudo.split(/[.,]/).pop().length : 0;
      const meta = Number(miles ? crudo.replace(/[.,]/g, '') : crudo.replace(',', '.'));
      b.contador = { nodo, original: nodo.nodeValue, crudo, meta, decimales, miles };
      return;
    }
  }

  function contar(b, p) {
    const c = b.contador;
    if (!c) return;
    let valor = (c.meta * suave(p)).toFixed(c.decimales);
    if (c.decimales && c.crudo.includes(',')) valor = valor.replace('.', ',');
    if (c.miles) valor = valor.replace(/\B(?=(\d{3})+(?!\d))/g, c.crudo.includes(',') ? ',' : '.');
    c.nodo.nodeValue = c.original.replace(c.crudo, valor);
  }

  function prepararFoto(b) {
    const img = b.el.matches('img') ? b.el : b.el.querySelector('img');
    if (!img || b.el === img) return;
    b.img = img;
    if (getComputedStyle(b.el).position === 'static') { b.posicion = b.el.style.position; b.el.style.position = 'relative'; }
    img.style.opacity = '0';
    b.lienzo = crear('canvas', 'cb-lienzo', b.el);
    b.chico = document.createElement('canvas');
  }

  // Dibuja una imagen cubriendo el lienzo con el mismo encuadre que usa el <img> (object-position).
  function cubrir(ctx, fuente, ancho, alto, foco) {
    const nw = fuente.naturalWidth || ancho, nh = fuente.naturalHeight || alto;
    const escala = Math.max(ancho / nw, alto / nh);
    ctx.drawImage(fuente, (ancho - nw * escala) * foco[0], (alto - nh * escala) * foco[1], nw * escala, nh * escala);
  }

  // Aparición pixelada: primero bloques que suben, después cada vez más nitidez.
  function pixelar(b, fuente, p, w, h, foco) {
    const ctx = b.lienzo.getContext('2d');
    const resolucion = p < 0.5 ? 32 : Math.round(32 * Math.pow(12, (p - 0.5) / 0.5));
    b.chico.width = resolucion;
    b.chico.height = Math.max(4, Math.round((resolucion * h) / w));
    cubrir(b.chico.getContext('2d'), fuente, b.chico.width, b.chico.height, foco);
    ctx.save();
    if (p < 0.5) {
      ctx.beginPath();
      const corte = (p / 0.5) * 1.02;
      b.celdas.forEach((c) => {
        if (c.orden <= corte) {
          ctx.rect(Math.floor((c.x * w) / c.columnas), Math.floor((c.y * h) / c.filas),
            Math.ceil(w / c.columnas), Math.ceil(h / c.filas));
        }
      });
      ctx.clip();
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(b.chico, 0, 0, w, h);
    ctx.restore();
  }

  function pintarFoto(b, p) {
    const { img, lienzo, boceto } = b;
    if (!lienzo || !img.complete) return;
    if (boceto && !boceto.complete) return;
    const w = img.offsetWidth, h = img.offsetHeight;
    if (!w || !h) return;
    if (lienzo.width !== w || lienzo.height !== h) {
      lienzo.width = w; lienzo.height = h;
      lienzo.style.cssText = `left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${w}px;height:${h}px;`
        + `border-radius:${getComputedStyle(img).borderRadius}`;
      const r = semilla(w * 31 + h);
      const columnas = 32, filas = Math.max(4, Math.round((32 * h) / w));
      b.celdas = [];
      for (let y = 0; y < filas; y++) for (let x = 0; x < columnas; x++) {
        b.celdas.push({ x, y, orden: (1 - y / filas) * 0.65 + r() * 0.35, columnas, filas });
      }
    }
    const foco = getComputedStyle(img).objectPosition.split(' ').map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5));
    const ctx = lienzo.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    if (!boceto || !boceto.naturalWidth) {
      pixelar(b, img, p, w, h, foco);
      img.style.opacity = String(limitar((p - 0.82) / 0.18, 0, 1));
      lienzo.style.opacity = String(1 - limitar((p - 0.9) / 0.1, 0, 1));
      return;
    }

    // Con boceto: se dibuja la ilustración (0–45 %), se mira (45–62 %) y un barrido la vuelve foto (62–95 %).
    if (p < 0.45) { pixelar(b, boceto, p / 0.45, w, h, foco); return; }
    cubrir(ctx, boceto, w, h, foco);
    const paso = suave(limitar((p - 0.62) / 0.33, 0, 1));
    if (paso <= 0) return;
    const x = paso * w;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, x, h);
    ctx.clip();
    cubrir(ctx, img, w, h, foco);
    ctx.restore();
    if (paso < 1) {
      ctx.save();
      ctx.shadowColor = '#ffc530';
      ctx.shadowBlur = 28;
      ctx.fillStyle = '#fff';
      ctx.fillRect(x - 3, 0, 6, h);
      ctx.restore();
    }
    if (!b.convertida) { b.convertida = true; anotar((b.t0 + b.t1 * 2) / 3, b.agente, `convierte en foto ${b.nombre}`); }
  }

  function marco(b) {
    const m = crear('div', 'cb-marco', capa);
    m.style.setProperty('--c', AGENTES[b.agente][1]);
    crear('span', 'cb-nombre', m, `<${b.nombre} />`);
    m.medida = crear('span', 'cb-medida', m);
    return m;
  }

  const encajar = (el, r) => Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });

  /* ---------- Ciclo ---------- */

  function actualizar(b, t) {
    if (t < b.t0) {
      if (t >= b.t0 - 1.1) {
        if (!b.hueco) b.hueco = crear('div', `cb-hueco cb-hueco-${b.tipo}`, capa);
        encajar(b.hueco, b.el.getBoundingClientRect());
      }
      return;
    }
    if (b.hueco) { b.hueco.remove(); b.hueco = null; }
    const p = limitar((t - b.t0) / (b.t1 - b.t0), 0, 1);

    if (b.fase === 0) {
      b.fase = 1;
      if (b.el.hasAttribute('data-contar')) prepararContador(b);
      else if (b.tipo === 'texto') partirTexto(b);
      else if (b.tipo === 'foto') prepararFoto(b);
      if (!b.lienzo && !b.letras && !b.contador) b.el.classList.add('cb-aparece');
      b.el.classList.remove('cb-oculto');
      b.marco = marco(b);
      const verbo = b.tipo === 'texto' ? 'escribe' : b.tipo === 'foto' ? 'revela' : 'monta';
      anotar(t, b.agente, `${verbo} ${b.nombre}`);
    }

    if (b.fase === 1) {
      if (b.letras) {
        const hasta = Math.round(p * b.letras.length);
        while (b.vistas < hasta) b.letras[b.vistas++].classList.add('cb-visible');
      }
      if (b.contador) contar(b, p);
      if (b.lienzo) pintarFoto(b, p);
    }

    if (b.marco) {
      const r = b.el.getBoundingClientRect();
      encajar(b.marco, r);
      b.marco.medida.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
    }

    if (b.fase === 1 && p >= 1) {
      b.fase = 2;
      restaurarTexto(b);
      if (b.lienzo) { b.lienzo.remove(); b.lienzo = null; b.img.style.opacity = ''; }
    }
    if (b.marco && t > b.t1 + 0.3) { b.marco.remove(); b.marco = null; }
  }

  function destino(b, t) {
    if (b.letras && b.vistas > 0) {
      const r = b.letras[b.vistas - 1].getBoundingClientRect();
      return [r.right + 2, r.bottom - 6];
    }
    const r = b.el.getBoundingClientRect();
    if (b.tipo === 'foto') {
      return [r.left + r.width * (0.5 + 0.36 * Math.sin(t * 3.1)), r.top + r.height * (0.5 + 0.34 * Math.cos(t * 2.3))];
    }
    return [r.right - 6, r.bottom - 6];
  }

  function mover(t, reloj, dt) {
    cursores.forEach((c) => {
      const obra = estado === 'corriendo' && t >= 0
        ? bloques.find((b) => b.agente === c.id && t >= b.t0 - 0.55 && t <= b.t1) : null;
      let x, y, k = 3;
      if (obra) {
        [x, y] = destino(obra, t);
        k = 11;
      } else {
        if (reloj > c.cambio) {
          c.cambio = reloj + 0.7 + azar() * 1.4;
          c.mx = innerWidth * (0.08 + 0.82 * azar());
          c.my = innerHeight * (0.1 + 0.72 * azar());
        }
        x = c.mx + Math.sin(reloj * 1.9 + c.fase) * 22;
        y = c.my + Math.cos(reloj * 1.5 + c.fase) * 16;
      }
      const f = 1 - Math.exp(-dt * k);
      c.x += (limitar(x, 4, innerWidth - 90) - c.x) * f;
      c.y += (limitar(y, 4, innerHeight - 40) - c.y) * f;
      c.el.style.transform = `translate(${c.x}px, ${c.y}px)`;
      c.el.classList.toggle('cb-activo', Boolean(obra));
    });
  }

  function desplazar(t, dt) {
    const alto = innerHeight;
    const tope = Math.max(0, document.body.scrollHeight - alto);
    let meta = 0;
    bloques.forEach((b) => {
      if (t < b.t0 - 0.25) return;
      const r = b.el.getBoundingClientRect();
      const s = (b.seccion || b.el).getBoundingClientRect();
      if (s.bottom + window.scrollY <= alto + 40) return;
      const arriba = r.top + window.scrollY;
      const porSeccion = s.top + window.scrollY - alto * 0.14;
      const porBloque = Math.min(r.bottom + window.scrollY - alto * 0.8, arriba - alto * 0.06);
      meta = Math.max(meta, porSeccion, porBloque);
    });
    if (t > DURACION - 1.2) meta = tope;
    scrollY += (limitar(meta, 0, tope) - scrollY) * (1 - Math.exp(-dt * 4.2));
    window.scrollTo(0, scrollY);
  }

  let revisado = 0;
  function revisar(t) {
    // Los agentes que revisan el conjunto dejan constancia sobre piezas ya terminadas.
    const turnos = ['direccion', 'seo', 'movil', 'revision'];
    const paso = Math.floor(t / (DURACION / 12));
    if (paso <= revisado || t >= DURACION) return;
    revisado = paso;
    const hechos = bloques.filter((b) => b.fase === 2);
    if (!hechos.length) return;
    const agente = turnos[paso % turnos.length];
    const verbo = { direccion: 'aprueba', seo: 'etiqueta', movil: 'ajusta', revision: 'revisa' }[agente];
    anotar(t, agente, `${verbo} ${hechos[hechos.length - 1].nombre}`);
  }

  function dibujar(ahora) {
    const dt = Math.min(0.05, Math.max(0.001, (ahora - previo) / 1000));
    previo = ahora;
    const t = estado === 'corriendo' ? (ahora - inicio) / 1000 : -1;

    if (t < 0) revisado = 0;
    if (t >= 0) {
      bloques.forEach((b) => actualizar(b, t));
      desplazar(t, dt);
      revisar(t);
      const avance = limitar(t / DURACION, 0, 1);
      barra.avance.style.width = `${avance * 100}%`;
      barra.pct.textContent = `${bloques.filter((b) => b.fase === 2).length}/${bloques.length} piezas`;
      const ultimo = [...bloques].reverse().find((b) => b.fase > 0);
      barra.seccion.textContent = avance >= 1 ? 'WEB LISTA' : (ultimo ? ultimo.nombreSeccion : 'PREPARANDO');
    }
    mover(t, ahora / 1000, dt);
    cuadro = requestAnimationFrame(dibujar);
  }

  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Space' && estado !== 'apagado') { e.preventDefault(); iniciar(); }
    else if (e.code === 'KeyR') reiniciar();
    else if (e.code === 'Escape') salir();
  });

  // Un clic también inicia. Mientras se construye, los enlaces invisibles no reaccionan.
  addEventListener('click', (e) => {
    if (estado === 'apagado') return;
    e.preventDefault();
    e.stopPropagation();
    iniciar();
  }, true);

  window.construccion = { entrar, iniciar, reiniciar, salir };

  const arrancar = () => {
    if (!params.has('construir')) return;
    entrar();
    if (params.has('auto')) iniciar();
  };
  if (document.readyState === 'complete') arrancar();
  else addEventListener('load', arrancar);
})();
