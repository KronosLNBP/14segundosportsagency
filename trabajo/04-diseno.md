# 04 · Diseño

Dirección editorial de revista deportiva: fondo papel, Garamond fina en los titulares con la segunda línea en cursiva naranja, texto en sans y fotos de cancha grandes. El ancho de referencia es 1440 px. El margen lateral es `--lado: clamp(22px, 6vw, 112px)`.

| Sección | Retícula y composición | Letra | Fondo |
|---|---|---|---|
| MENU | 3 columnas (1fr auto 1fr): enlaces a la izquierda, marca al centro, botón a la derecha; alto 84 px | marca en cursiva de 32 px | papel |
| PORTADA | Foto a sangre de alto max(560px, 100vh − 194px). Degradado oscuro desde la izquierda. Píldora de aviso arriba a la izquierda, antetítulo y título abajo a la izquierda, sello giratorio abajo a la derecha. Barra blanca de 100 px que monta −50 px sobre la foto | h1 clamp(58px, 6.6vw, 120px) | foto |
| LA CASA | 2 columnas (1fr 2.4fr), 150 px de aire arriba y abajo. A la izquierda el índice y el balón; a la derecha la frase grande | clamp(32px, 3.2vw, 56px) | papel |
| HABITACIONES | 4 columnas: cabecera más 3 servicios. Fotos 4:5; la primera con arco y la segunda bajada 70 px | h2 clamp(42px, 4.1vw, 76px) | papel |
| PANORAMA | Foto ancha de 640 px de alto con margen lateral y radio de 28 px. Tarjeta blanca de 460 px que monta en la esquina inferior derecha | h2 | papel |
| EXPERIENCIAS | Franja noche. Cabecera en 2 columnas; 3 programas con foto 4:3; el del centro bajado 60 px | texto papel, cursivas en naranja claro | noche |
| OPINIONES | 2 columnas: cita grande a la izquierda y 4 cifras (2×2) a la derecha, con números en cursiva de 64 px | cita clamp(30px, 3vw, 50px) | papel |
| RESERVA | Bloque naranja con margen lateral y radio de 28 px, 2 columnas: título grande y texto con botón claro | h2 clamp(52px, 6vw, 104px) | duela |
| PIE | Nombre gigante en cursiva, lema y 3 columnas de datos | clamp(84px, 13vw, 240px) | noche |

Evitado: tres tarjetas idénticas (arco, desfase y formatos distintos), sombras en todo, emojis e íconos.

Qué entregué: la composición por sección. Qué falta: programarla. Siguiente agente: las fotos son 3:2, así que se recortan con object-position por foto.
