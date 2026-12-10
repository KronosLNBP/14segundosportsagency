# Contrato de la web

Todos los agentes lo cumplen. Permite que el «modo construcción» arme la página en pantalla.

## Archivos
`web/index.html`, `web/styles.css`, `web/main.js`, imágenes en `web/img/`. Sin dependencias; debe abrir con doble clic.
`web/construccion.js` y `web/construccion.css` ya vienen en el kit: no editarlos. `index.html` los carga al final del `body`:
`<link rel="stylesheet" href="construccion.css">` y `<script src="construccion.js" defer></script>`.

## Secciones
Entre 7 y 9, cada una con `data-seccion="NOMBRE"`. Usa estos nombres y este orden; Dirección puede adaptar el contenido al negocio.

| NOMBRE | Contenido |
|---|---|
| MENU | Marca, enlaces y botón |
| PORTADA | Foto protagonista a todo el ancho, título corto y barra con la acción principal |
| LA CASA | Presentación en una frase grande |
| HABITACIONES | Tres productos, servicios o espacios |
| PANORAMA | Una foto ancha con una tarjeta de texto |
| EXPERIENCIAS | Franja de color con tres propuestas |
| OPINIONES | Citas o cifras reales; si no existen, huecos marcados [COMPLETAR] |
| RESERVA | Bloque de color con la llamada a la acción |
| PIE | Nombre grande y datos de contacto reales o [COMPLETAR] |

## Atributos de construcción
Cada pieza visible lleva, en orden de aparición:

- `data-bloque="Portada.Titulo"`: nombre corto, tipo componente.
- `data-tipo`: `texto` (se escribe letra a letra), `foto` (aparece pixelada) o `caja` (aparece entera).
- `data-agente`: `direccion`, `marca`, `copy`, `imagenes`, `diseno`, `frontend`, `animacion`, `seo`, `movil` o `revision`.

Reglas:
- Entre 40 y 65 piezas. No anidar un `data-bloque` dentro de otro.
- `data-tipo="texto"` va en el elemento que contiene el texto (se permiten `<em>` y `<br>` dentro).
- `data-tipo="foto"` va en un contenedor con tamaño definido que envuelve un `<img>`.
- Si hay foto `.jpg` y su boceto, el contenedor lleva `data-boceto="img/boceto-nombre.jpg"`.
- Las cifras que cuentan llevan además `data-contar`.
- Los fondos de color van en el elemento `data-seccion`. El menú no es fijo.
- Sin `scroll-snap` ni alturas que cambien al desplazarse.
