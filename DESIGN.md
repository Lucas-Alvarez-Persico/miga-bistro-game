# Guía de arte de Miga Bistró

Todo el arte nuevo sigue la estética de este árbol. Ante una duda, gana el árbol.

![Árbol de referencia](assets/referencia/arbol-original.jpeg)

- **Referencia para generar:** [assets/referencia/arbol-original.jpeg](assets/referencia/arbol-original.jpeg). No la edites ni la reemplaces por un sprite ya achicado.
- **Sprite en el juego:** [assets/sprites/escenario/arbol.png](assets/sprites/escenario/arbol.png).
- **Otros originales aprobados:** [assets/originales](assets/originales). Guardá ahí cada imagen descargada, con el mismo nombre que su sprite. Las que empiezan con `lamina-` traen varios adornos juntos.

## La estética en seis reglas

1. **Contorno oscuro del mismo material.** Verde muy oscuro para las hojas y marrón oscuro para la madera. Nunca negro puro. Es parejo, cerrado y de puntas redondas.
2. **Dos tonos planos por material.** Uno de luz y uno de sombra, sin degradados ni texturas. El borde entre los dos es irregular y suave.
3. **Luz desde arriba a la izquierda.** La sombra cae abajo y a la derecha de cada volumen. Se suman dos o tres marcas claras y chicas, no brillos grandes.
4. **Volúmenes redondeados y separados.** La silueta se arma con pocos bloques gorditos a distintas alturas. Tiene que reconocerse en negro.
5. **Irregular, como hecho a mano.** Curvas suaves, nada perfectamente recto ni simétrico.
6. **Pocos detalles.** Dos o tres por objeto, como la veta del tronco o las flores crema. Si no se ven a 100 píxeles de alto, sobran.

### Colores

Las hojas, la madera y las marcas claras están medidas sobre el árbol. El resto parte de la paleta del juego y es un punto de partida: ajustalo cuando apruebes el primer objeto de ese color.

| Material | Luz | Sombra | Contorno |
| --- | --- | --- | --- |
| Hojas | `#9ebe5e` | `#699555` | `#2c4726` |
| Madera | `#bb8854` | `#956744` | `#56361b` |
| Marcas claras de las hojas | `#e2e399` | | |
| Crema de las flores | `#fff3d2` | | `#56361b` |
| Verde azulado | `#53a390` | `#327c6a` | `#22443f` |
| Rojo tomate | `#e95142` | `#b93d35` | `#5c2620` |
| Dorado | `#ffd153` | `#e99535` | `#6b431c` |
| Rosa | `#f5878b` | `#cf6470` | `#6b2f3a` |

### Vista y tamaño del contorno

- Isométrica 2:1, vista desde arriba. Una casilla mide 126 × 60 unidades del juego.
- El frente mira hacia abajo a la izquierda. El juego espeja la imagen para girarla, así que no lleva texto.
- El contorno tiene que medir entre 2 y 3,5 unidades **ya dentro del juego**. Un objeto chico necesita, en proporción, una línea más gruesa: cerca del 2 % de su alto para un mueble y del 1 % para un árbol.

## Cómo generar un asset

### 1. Elegí la pieza y su medida

| Pieza | `--lienzo` | `--base` | `--alto` sugerido | Carpeta |
| --- | --- | --- | --- | --- |
| Mueble o adorno de pie | `240x288` | `120,240` | 120 a 220 | `assets/sprites/<grupo>/` |
| Alfombra | `252x120` | `126,120` | 120 | `assets/sprites/<grupo>/` |
| Cliente | `180x180` | `90,180` | 170 | `assets/sprites/clientes/` |
| Plato | `192x192` | `96,164` a `96,182` | el que deje el plato en 186 de ancho | `assets/sprites/platos/` |
| Árbol | `512x600` a `600x600` | centro, `576` | 490 a 560 | `assets/sprites/escenario/` |
| Farol | `240x600` | `120,576` | 552 | `assets/sprites/escenario/` |
| Cantero | `456x325` | `228,312`, con `--pie 0.752` | la caja mide siempre lo mismo | `assets/sprites/escenario/` |
| Arbusto | `360x200` | `180,192` | 155 a 170 | `assets/sprites/escenario/` |

Las medidas son el doble del tamaño en el juego, para que se vea nítido al acercar.

### 2. Pedila en Gemini

1. Abrí un chat **nuevo** en [gemini.google.com](https://gemini.google.com/app) por cada objeto. Hace falta iniciar sesión para crear imágenes.
2. Adjuntá `assets/referencia/arbol-original.jpeg`.
3. Pegá esta plantilla y cambiá solo lo que está entre corchetes.

```text
Generate an image. The attached tree is the style guide for all the art of my cozy isometric cat café game. Draw a new object in exactly the same style: [OBJECT, WITH MATERIALS, COLORS AND TWO OR THREE DETAILS].

Keep from the reference: bold, clean, even outlines in a very dark shade of each material (dark green for leaves, dark brown for wood), never pure black. Flat cel shading with exactly two tones per material plus two or three small pale highlight marks. Soft irregular edge between light and shade, light coming from the upper left. Chunky rounded shapes, slightly irregular as if drawn by hand, warm natural colors. Isometric three-quarter view from above, the object faces the lower left, its base lies on a 2:1 isometric diamond. Outline thickness about 2% of the object's height, few details, readable at 100 pixels tall.

No gradients, no texture, no watercolor, no text. Do not include the tree. One object only, centered, fully visible with a wide margin, on a plain solid pure white background, no floor, no drop shadow, no sticker border. Square image.
```

Ejemplo de objeto ya probado, un sillón: `a small armchair for a cat café, with a rounded backrest, a teal cushioned seat and short honey-brown wooden legs`.

#### Varios objetos en una sola imagen

Gemini limita las imágenes por día. Los adornos se pidieron de a cuatro, con una lámina de 2 × 2 que marca el lugar y el tamaño de cada uno. Las usadas están en [assets/referencia/laminas](assets/referencia/laminas).

- **Muebles con forma de caja** (biblioteca, vitrina, radio): usá una lámina de cajas isométricas lisas, como [cajas-rincones.png](assets/referencia/laminas/cajas-rincones.png). Pedí `Each object must fill exactly its box: keep the position, size, proportions, angles and bottom corners. The wide front faces the lower left and the narrow side faces the lower right. Do not draw the boxes themselves.`
- **Plantas, canastas y lámparas:** alcanza con un dibujo simple de cada una, como [canastas.png](assets/referencia/laminas/canastas.png). Pedí `Redraw them, do not trace them` y `Each object stays in its own quarter, same size and same place, well separated.`
- **Platos:** usá [platos-1.png](assets/referencia/laminas/platos-1.png) como lámina. Pedí la vajilla `warm cream, never pure white`, para que el conversor no la confunda con el fondo, y convertilos sin `--huecos`. No pidas vapor.
- **Estilo:** adjuntá el árbol en el primer pedido. En los siguientes del mismo chat, escribí `in exactly the same style as your last image`.

Pedí siempre diseños propios. No uses como adjunto arte de otras personas ni pidas copiar una marca, un personaje o un sticker.

### 3. Corregí en el mismo chat

Pedí un cambio por vez y repetí `Keep everything else exactly the same`.

| Si pasa esto | Pedí |
| --- | --- |
| Parece acuarela o tiene ruido | `Remove all texture. Flat solid colors only, two tones per material.` |
| El contorno es fino o negro | `Make the outline twice as thick, in a very dark shade of each material, not black.` |
| Tiene demasiado detalle | `Simplify into fewer, larger rounded shapes.` |
| La vista es de frente | `Rotate to a 2:1 isometric view from above, facing the lower left.` |
| No respeta las medidas de una pieza que tiene que encajar | Adjuntá también una caja lisa con las medidas del juego, como [guia-cantero.png](assets/referencia/guia-cantero.png), y pedí `Keep the exact position, size, proportions, angles and corners of the box in the guide.` |
| Un detalle no se distingue en el juego | `The [DETAIL] are three times larger and are the protagonists.` |
| Copia la silueta del árbol | `Keep the style and colors. Change the silhouette: [NEW SHAPE].` |
| Hay piso o sombra | `Remove the floor and the shadow. Plain pure white background.` |

Si después de tres correcciones no se acerca, empezá un chat nuevo.

### 4. Descargala y convertila

Descargá la imagen con **⋯ → Descargar**. Una captura de pantalla pierde calidad. Después corré el conversor, que borra el fondo, quita el halo blanco, achica y apoya el objeto en su base:

```bash
node tools/sprite.cjs ~/Downloads/imagen.jpeg assets/sprites/rincones/sillon.png --lienzo 240x288 --alto 190 --base 120,240
```

- `--pie 0.5` indica dónde está el centro de apoyo a lo ancho del dibujo, de 0 a 1. Cambialo si el objeto queda corrido.
- `--huecos` borra también los blancos encerrados, como los que quedan entre ramas. Respeta los tonos crema, pero borra las partes de blanco puro.
- `--recorte x,y,ancho,alto` toma un solo objeto de una lámina. En una de 1024 × 1024, los cuartos son `0,0,512,512`, `512,0,512,512`, `0,512,512,512` y `512,512,512,512`.
- En Mac acepta JPEG, PNG y WebP. En Windows, exportá antes la imagen como PNG.

Así se sacó la biblioteca de su lámina:

```bash
node tools/sprite.cjs assets/originales/lamina-rincones.jpeg assets/sprites/adornos/biblioteca.png --recorte 512,0,512,512 --alto 277 --base 120,280 --huecos
```

En un mueble con forma de caja, `--base` va más abajo que el centro de la casilla (`240`), porque ahí apoya su esquina de adelante. Sumale 30 × (largo + profundidad), medidos en casillas.

Este es el comando exacto del árbol:

```bash
node tools/sprite.cjs assets/referencia/arbol-original.jpeg assets/sprites/escenario/arbol.png --lienzo 512x600 --alto 552 --base 256,576 --pie 0.51 --huecos
```

### 5. Sumala al juego

- **Muebles del salón:** dejá las otras vistas junto a la imagen principal, en `assets/sprites/muebles/`. El juego las suma solas por su nombre.

  | Archivo | Qué muestra |
  | --- | --- |
  | `silla.png` | El estilo básico, de frente |
  | `silla-1.png`, `silla-2.png` | Los otros dos estilos |
  | `silla-atras.png`, `silla-1-atras.png` | La misma silla de espaldas. El juego espeja las dos vistas para completar los cuatro giros |
  | `mesa.png`, `mesa-1.png` | La mesa vacía, sin mantel, en un lienzo de `252x288` con base en `126,240` |
  | `mesa-florero.png`, `mesa-1-florero.png` | El florero de esa mesa, en `120x144` con base en `60,120` |

  | `mostrador.png`, `mostrador-atras.png` | El módulo vacío, del lado de la huella y del lado de los cajones, en `264x360` con base en `132,300` |
  | `mostrador-1.png`, `mostrador-2.png` | El módulo con vajilla y con panera, también con su `-atras` |
  | `caja.png`, `vitrina.png`, `cafetera.png` | El mostrador con cada objeto encima, también con su `-atras` |

  Todas estas imágenes tienen dos píxeles por unidad del juego y la base a 5/6 del alto. El florero tiene tres.

  El mantel, los cubiertos y el plato los dibuja el juego sobre la mesa. Generá el tapizado y los floreros en verde azulado: el juego reconoce ese tono y lo cambia por el color de cada ambiente. No uses ese verde en las partes que tienen que quedar fijas. Pedí todas las vistas de una pieza en la misma imagen, con las guías [cajas-sillas.png](assets/referencia/laminas/cajas-sillas.png), [mesas.png](assets/referencia/laminas/mesas.png), [cajas-barra.png](assets/referencia/laminas/cajas-barra.png) y [cajas-vitrina.png](assets/referencia/laminas/cajas-vitrina.png), para que coincidan.

  Los objetos de la barra se generan sueltos y se apoyan sobre el mostrador ya convertido con `--sobre`. Así todos los módulos comparten el mismo mueble:

  ```bash
  node tools/sprite.cjs assets/originales/lamina-vitrina.jpeg assets/sprites/muebles/vitrina.png --recorte 0,0,512,512 --lienzo 264x360 --alto 184 --base 132,243 --huecos --sobre assets/sprites/muebles/mostrador.png
  ```
- **Equipos de la cocina:** guardalos en `assets/sprites/cocina/`. El juego incluye toda la carpeta. Cada sección se arma con capas, en `drawn`, en `src/art/kitchen.js`, y los nombres de cada nivel están en `parts`.

  - Generalos apagados: sin fuego, luz, vapor ni café cayendo. Eso lo anima el juego cuando hay un pedido.
  - Lo que se mueve por su cuenta va en otro archivo, como `palo.png`, las batidoras y `molinillo.png`.
  - El lienzo mide dos píxeles por unidad y el punto de apoyo va centrado, a 5/6 del alto.
  - Si cambiás la posición de una puerta, una boca o un pico, ajustá también su efecto en `drawn`.
  - El verde azulado cambia con el ambiente, como en los muebles.

  Las guías son [cajas-hornos.png](assets/referencia/laminas/cajas-hornos.png), [cajas-obrador.png](assets/referencia/laminas/cajas-obrador.png), [cajas-batidoras.png](assets/referencia/laminas/cajas-batidoras.png) y [cajas-cafeteras.png](assets/referencia/laminas/cajas-cafeteras.png).
- **Paredes:** guardá la pieza en `assets/sprites/pared/`, recortada al ras y a dos píxeles por unidad. Dibujala de frente, sin perspectiva: la pared la inclina. Se coloca con `MigaSprites.hang` en `src/art/art.js` y `src/art/kitchen.js`. El letrero, la huella del cuadro y las lámparas se generan en verde azulado y toman el color de cada ambiente. La luz de base de cada uno está en `enamel`, en `src/art/sprites.js`. Pedí los carteles vacíos, porque el texto lo escribe el juego. Las guías son [pared.png](assets/referencia/laminas/pared.png) y [pared-chica.png](assets/referencia/laminas/pared-chica.png).
- **Objetos con volumen en la pared:** lo que sobresale, como las ventanas, el estante, las sartenes, el reloj, el cuadro, la pizarra y el letrero, se genera ya en perspectiva y con el espesor visible arriba y del lado de afuera: a la derecha en la pared del salón y a la izquierda en la de la cocina. Los textos se escriben con `relief`, que los lleva hasta el frente del marco. Se coloca con `MigaSprites.hang` fuera del plano de la pared, para que no se incline dos veces, y lleva una sombra suave sobre el empapelado. Las guías son [reloj.png](assets/referencia/laminas/reloj.png), [marcos.png](assets/referencia/laminas/marcos.png), [letrero.png](assets/referencia/laminas/letrero.png), [ventanas.png](assets/referencia/laminas/ventanas.png) y [estante.png](assets/referencia/laminas/estante.png). Lo que se apoya en un estante, como los frascos, va derecho y no se inclina con la pared. En las ventanas el vidrio va hundido, así que del lado izquierdo y abajo se ve el interior del marco. El vidrio de `ventana.png` y `ventanita.png` es translúcido, con unos reflejos: no pintes un paisaje. Lo que se ve es el jardín de verdad, que `seeThrough` recorta y dibuja detrás. Si cambiás el hueco del marco, ajustá sus cuatro esquinas. No pongas toldos: van del lado de la calle y desde adentro no se ven.
- **Lámparas, planta y timbre de la barra:** son `lampara.png`, `maceta.png` y `timbre.png`, en `assets/sprites/pared/`, a tres píxeles por unidad. La lámpara trae el florón, el cable y la bombita, y cuelga de la viga. La guía es [barra-luces.png](assets/referencia/laminas/barra-luces.png) y la lámina original, [lamina-barra-luces.jpeg](assets/originales/lamina-barra-luces.jpeg).
- **Texturas de pared:** el friso, el empapelado, los azulejos, las vigas y el zócalo son imágenes opacas que se repiten. Recortalas de junta a junta, para que el final de una copia continúe en la siguiente, y guardalas en `assets/sprites/pared/`. Se pintan con `MigaSprites.pave`, que recibe el rectángulo, el alto de una repetición y, si hace falta, el color del ambiente. La guía es [pared-fondos.png](assets/referencia/laminas/pared-fondos.png) y la lámina original, [lamina-pared-fondos.jpeg](assets/originales/lamina-pared-fondos.jpeg).
- **Pisos y tapa de la barra:** se generan como piezas sueltas vistas desde arriba, sin perspectiva, y el juego las acomoda. Así las juntas coinciden siempre y no se nota la repetición. Se guardan en `assets/sprites/pisos/` y se dibujan con `MigaSprites.lay`, en `src/art/sprites.js`.

  - `tablas.png` trae seis tablas, una por fila. La junta la dibuja el juego, así que recortalas por dentro del contorno.
  - `mosaico.png`, `huellas.png` y `cocina.png` traen cuatro baldosas en fila: clara, de color, clara y de color.
  - `felpudo.png` se genera en verde azulado y toma el color de cada ambiente. `barra.png` es un tramo de la tapa, que se repite tres veces.
  - Pedilas con poco contraste, para que los gatos y los muebles se destaquen.

  Las guías son [pisos-tablas.png](assets/referencia/laminas/pisos-tablas.png) y [pisos-baldosas.png](assets/referencia/laminas/pisos-baldosas.png), y las láminas originales, [lamina-pisos-tablas.jpeg](assets/originales/lamina-pisos-tablas.jpeg) y [lamina-pisos-baldosas.jpeg](assets/originales/lamina-pisos-baldosas.jpeg).
- **Alfombras:** guardalas en `assets/sprites/alfombras/`, cuadradas, de 160 × 160 y vistas desde arriba, y poné la ruta en la columna `sprite` de `data/muebles.csv`. El juego las acuesta y las gira.

  - Las que continúan en la casilla vecina, como el damero, la pinotea, el vitral y el estanque, se recortan sobre el contorno. Probalas de a cuatro, para ver que el dibujo siga.
  - Las que llevan guarda propia conservan su borde y ocupan toda la casilla.
  - No les pongas flecos: se meterían en la casilla de al lado.

  Las guías son [alfombras-1.png](assets/referencia/laminas/alfombras-1.png) y [alfombras-2.png](assets/referencia/laminas/alfombras-2.png), y las láminas originales, [lamina-alfombras-1.jpeg](assets/originales/lamina-alfombras-1.jpeg) y [lamina-alfombras-2.jpeg](assets/originales/lamina-alfombras-2.jpeg).
- **Íconos:** los ilustrados están en `assets/sprites/iconos/`, de 192 × 192, centrados y con el lado mayor de 184. Se listan en `pictures`, en `src/art/icons.js`, y se usan con `icon('nombre')` o `data-icon`. En el lienzo se dibujan con `MigaSprites.badge`, como la moneda y la estrella de Coco.

  - Tienen que entenderse a 20 píxeles: una sola idea, pocas piezas y contorno parejo.
  - Más, menos, cerrar, centrar y listo son signos y van por código.
  - La huella y el borde de la moneda se aclararon después de recortarla, para que resalte en chico.

  - Los minijuegos usan `star`, `miss` y `empty` para la estrella ganada, la perdida y la que falta jugar.

  Las guías son [detalles.png](assets/referencia/laminas/detalles.png), [iconos-1.png](assets/referencia/laminas/iconos-1.png) y [iconos-2.png](assets/referencia/laminas/iconos-2.png), y las láminas originales, [lamina-detalles.jpeg](assets/originales/lamina-detalles.jpeg), [lamina-iconos-1.jpeg](assets/originales/lamina-iconos-1.jpeg) y [lamina-iconos-2.jpeg](assets/originales/lamina-iconos-2.jpeg).
- **Globos de pedido:** `globo` y `globo-listo` están en `assets/sprites/iconos/`, de 400 × 400, con el centro del círculo en el centro del lienzo. Van vacíos: el plato y el anillo de cocción los dibuja `bubble`, en `src/art/art.js`.

  - Las insignias `pedir` y `listo`, y la flecha `mejorar`, son de 192 × 192, como los íconos. También `insignia`, el disco que va detrás de la estrella de Coco.
  - El borde marrón es de un pedido en curso, y el verde, de un plato listo.

  La guía es [globos.png](assets/referencia/laminas/globos.png) y la lámina original, [lamina-globos.jpeg](assets/originales/lamina-globos.jpeg).
- **Fuera del juego:** el ícono del celular, de 180 y 192, y la imagen para compartir, de 1200 × 630, están en `assets/app/` y se declaran en `index.html`. Salen de `assets/originales/coco.jpeg` y de una vista real del bistró. El ícono de la pestaña es la cara de Coco y va dentro de `index.html`.

  - El ícono del celular lleva el fondo lleno y la cara dentro del círculo, porque cada teléfono lo recorta distinto.
  - La imagen para compartir necesita una dirección completa. Hoy apunta al repositorio: si publicás el juego en otro lado, cambiala en `og:image`.
- **Estaciones y clima:** `src/core/climate.js` los saca del reloj de la partida: cuatro días por estación, y cada lluvia o nevada dura parte de una jornada. Son solo visuales. **Por ahora solo se usa la primavera.** Para sumar otra, agregala a `active`, en ese archivo.

  - No hace falta un dibujo por estación. `leaves`, en `src/art/art.js`, cambia el tono del follaje, y `cover`, en `src/art/sprites.js`, apoya la nieve debajo de cada contorno. Por eso los dibujos nuevos del exterior necesitan un contorno oscuro y continuo.
  - Los cipreses quedan verdes en otoño, para que haya contraste.
  - La lluvia y la nieve no entran al local: `outdoors` recorta la silueta.
  - Cada estación tiene su objeto en la esquina: heladero, hojas o gato de nieve. En primavera queda libre.
- **Calle:** hay una sola y pasa por la entrada, a la izquierda. El puesto, el paraguas y los objetos de estación están en `assets/sprites/calle/`, apoyados al 96 % del alto. Los dibuja `src/art/street.js`, donde también caminan los vecinos, que son los mismos doce clientes. El puesto mide el doble que un gatito. La bici y los pajaritos de la lámina no se usan.
- **Luz de las ventanas:** `sunlight` proyecta en el piso cada paño de vidrio de `ventana.png`, con las medidas de `panes`. La luz tiene el ancho del vidrio y respeta los travesaños. Si cambiás la imagen, volvé a medir los paños.
- **Terrenos:** los otros tres lados son pasto y árboles que se pueden comprar. `MigaLayout.size` da las medidas del local, y `art.js` las guarda en `U` (de las ventanas a la calle) y `V` (de la cocina al frente). No escribas 10 ni 630 en un dibujo nuevo: usá esas medidas. El origen siempre es la esquina del fondo del salón. No llevan carteles fijos: en Salón → Ampliar el local, las paredes bajan a un murete, `parcels` marca los terrenos en verde sobre el suelo y la interfaz pone un cartel flotante con el precio sobre cada uno. El local está a ras del suelo: solo asoma un umbral de 5 unidades, sin tarima. La calle empieza en `U + road`, justo en ese borde, sin taparse ni dejar pasto en el medio. Lo que va afuera se apoya en altura 0.

  Las guías son [calle.png](assets/referencia/laminas/calle.png) y [estaciones.png](assets/referencia/laminas/estaciones.png), y las láminas originales, [lamina-calle.jpeg](assets/originales/lamina-calle.jpeg) y [lamina-estaciones.jpeg](assets/originales/lamina-estaciones.jpeg).
- **Vereda y pasto:** las seis losas están en `assets/sprites/pisos/losas.png`, en tres columnas y dos filas, vistas desde arriba y recortadas por dentro del contorno. `pavement` las reparte y pinta la junta y el canto. Pedilas de tonos muy parecidos, para que la vereda no compita con el salón.

  - Las matas, las flores, el trébol y las piedritas están en `assets/sprites/escenario/` y se listan en `tufts`, con su alto. No llevan contorno abajo, para fundirse con el pasto.
  - Las plantas toman el verde de cada barrio. Las piedritas no cambian.
  - El césped de base son manchas planas de dos tonos, que pinta `lawn`.

  La guía es [vereda-pasto.png](assets/referencia/laminas/vereda-pasto.png) y la lámina original, [lamina-vereda-pasto.jpeg](assets/originales/lamina-vereda-pasto.jpeg).
- **Entrada:** el cartel de ABIERTO y la maceta están en `assets/sprites/escenario/`, como `cartel.png` y `maceta-entrada.png`. La guía es [entrada.png](assets/referencia/laminas/entrada.png) y la lámina original, [lamina-entrada.jpeg](assets/originales/lamina-entrada.jpeg).
- **Letras del letrero:** van por código, porque cada jugador elige el nombre de su local. `raised`, en `src/art/art.js`, les da el volumen y `paintNeon` prepara la versión encendida, que aparece de noche. El lugar y el tamaño del letrero están en `sign`. Si lo movés, revisá que no lo tape la cafetera más alta.
- **Minijuegos:** guardá los dibujos en `assets/sprites/minijuegos/`, con el nombre del minijuego adelante, a dos píxeles por unidad y vistos desde arriba. La mesada mide 800 × 472 y es opaca. Se dibujan en `src/kitchen/minigames.js` con `picture`, o con `stretch` si se ensanchan, como la masa: las puntas conservan su forma y solo crece el centro. Lo que se anima, como las vetas del palo, la harina y la carita, va por código. Los ocho usan esta estética.

  - `mesada.png` y los platos son compartidos. La mesada se dibuja con `scene`, los platos con `piece`, y `flat` los achata si hace falta.
  - El lugar y el tamaño de cada pieza están en `pieces`, respecto de su centro.
  - La taza se genera vacía. El café, la espuma y el chorro los dibuja el juego dentro de su contorno, así que la silueta tiene que coincidir con la guía.

  - La milanesa tiene dos imágenes con la misma silueta, cruda y empanada. Al pasar el dedo se descubre la segunda.
  - Los números, el caramelo, las burbujas y la barra de tiempo van por código.

  Las guías son [medialunas.png](assets/referencia/laminas/medialunas.png), [mini-mesada.png](assets/referencia/laminas/mini-mesada.png), [mini-tostado.png](assets/referencia/laminas/mini-tostado.png) [mini-cafe-taza.png](assets/referencia/laminas/mini-cafe-taza.png), [mini-flan.png](assets/referencia/laminas/mini-flan.png), [mini-empanada.png](assets/referencia/laminas/mini-empanada.png), [mini-olla.png](assets/referencia/laminas/mini-olla.png), [mini-milanesa.png](assets/referencia/laminas/mini-milanesa.png) y [mini-torta.png](assets/referencia/laminas/mini-torta.png), y las láminas originales, [lamina-medialunas.jpeg](assets/originales/lamina-medialunas.jpeg), [lamina-mini-mesada.jpeg](assets/originales/lamina-mini-mesada.jpeg), [lamina-mini-tostado.jpeg](assets/originales/lamina-mini-tostado.jpeg), [lamina-mini-cafe.jpeg](assets/originales/lamina-mini-cafe.jpeg), [lamina-mini-flan.jpeg](assets/originales/lamina-mini-flan.jpeg), [lamina-mini-empanada.jpeg](assets/originales/lamina-mini-empanada.jpeg), [lamina-mini-olla.jpeg](assets/originales/lamina-mini-olla.jpeg), [lamina-mini-milanesa.jpeg](assets/originales/lamina-mini-milanesa.jpeg) y [lamina-mini-torta.jpeg](assets/originales/lamina-mini-torta.jpeg).
- **Adornos con movimiento:** la imagen lleva solo lo que queda quieto, en `assets/sprites/adornos/`: la vela sin llama, la pecera sin peces y la fuente sin chorros. Lo demás lo agrega el juego encima, con `motion`, en `src/art/decor.js`, en las unidades del adorno.

  - El agua, el vapor, las burbujas y los destellos van por código.
  - Las piezas con forma propia, como la llama o el pez, pueden tener su imagen en `assets/sprites/adornos/partes/`, a dos píxeles por unidad y centrada en el punto donde gira. Si falta, el juego la dibuja por código.
  - El gatito de la suerte se ve sobre la barra de la cocina, al 56 % del tamaño de un adorno. Los cuatro usan el mismo lugar, `luckySpot`, en `src/art/art.js`.
  - El brazo de los gatitos de la suerte va detrás del cuerpo, con `behind`. Por eso la imagen lleva el hombro liso, sin brazo.
  - La cama no lleva partes: respira estirando apenas la mitad de arriba, con `breathe`, en `src/art/sprites.js`.
  - Si cambiás la imagen, revisá en `motion` dónde empieza cada movimiento.

  Las guías son [cajas-hogar.png](assets/referencia/laminas/cajas-hogar.png), [agua.png](assets/referencia/laminas/agua.png) y [luces-2.png](assets/referencia/laminas/luces-2.png). Las láminas originales son [lamina-hogar.jpeg](assets/originales/lamina-hogar.jpeg), [lamina-agua.jpeg](assets/originales/lamina-agua.jpeg) y [lamina-luces-2.jpeg](assets/originales/lamina-luces-2.jpeg). La copa de `lamina-luces-2` no se usa: el pedestal salió con otra perspectiva. La buena está en `lamina-copa`.

  Las del resto son [copa.png](assets/referencia/laminas/copa.png), [tesoros.png](assets/referencia/laminas/tesoros.png), [suerte.png](assets/referencia/laminas/suerte.png) y [partes.png](assets/referencia/laminas/partes.png), y sus láminas, [lamina-copa.jpeg](assets/originales/lamina-copa.jpeg), [lamina-tesoros.jpeg](assets/originales/lamina-tesoros.jpeg), [lamina-suerte.jpeg](assets/originales/lamina-suerte.jpeg) y [lamina-partes.jpeg](assets/originales/lamina-partes.jpeg).
- **Personajes por partes:** guardalos en `assets/sprites/gatos/`, como `coco-cabeza.png`. Todos llevan `cabeza`, `guino`, con los ojos cerrados, `cuerpo`, `cola`, `brazo` y `pata`. Coco suma la `cuchara`. Tito, Olivia, Lola y los clientes suman `nuca` y `espalda`, para caminar hacia el fondo. Los clientes, con el prefijo `cliente-`, suman también `feliz`, con la boca abierta, para comer y festejar. Los mozos comparten `bandeja.png` y los clientes, `cubierto.png`. La lista está en `troupe`, en `src/art/sprites.js`. Si falta una parte, el juego usa el dibujo por código.

  1. Pedí primero el personaje entero, con [coco-guia.png](assets/referencia/laminas/coco-guia.png) y el árbol. Quedó en [coco.jpeg](assets/originales/coco.jpeg).
  2. En el mismo chat pedí las partes sueltas, con [coco-partes.png](assets/referencia/laminas/coco-partes.png) como guía de lugar, tamaño y ángulo. Quedaron en [lamina-coco.jpeg](assets/originales/lamina-coco.jpeg).
  3. Convertí cada parte a tres píxeles por unidad, con su articulación centrada a 5/6 del alto: el cuello en la cabeza, el hombro en el brazo y el arranque en la cola.

  Para sumar otro gato, pasá directo a las partes: subí su guía, como [tito-partes.png](assets/referencia/laminas/tito-partes.png), y una lámina terminada como referencia de estilo. Las de [Tito](assets/originales/lamina-tito.jpeg), [Olivia](assets/originales/lamina-olivia.jpeg) y [Lola](assets/originales/lamina-lola.jpeg) salieron así. Tené en cuenta:

  - Pedí los bigotes en marrón oscuro. Los claros se pierden al recortar el fondo blanco.
  - Dale a cada gato un detalle propio que se vea de lejos, como el moño de Olivia o la flor de Lola.
  - Compará las proporciones del torso con la guía. En los tres salió más alto, y al convertirlo subí el delantal sobre el chaleco.

  Los doce clientes salieron de una sola lámina cada uno, como [lamina-cliente-frida.jpeg](assets/originales/lamina-cliente-frida.jpeg), con guías como [cliente-frida.png](assets/referencia/laminas/cliente-frida.png). Para sumar otro:

  - Usá la sección **Imágenes** de Gemini y pedí las láminas de a una. En el chat común a veces contesta con texto.
  - Vestilo según su descripción en `data/clientes.csv`, para que cuente algo: Mora dirige el coro y lleva una nota musical, y Churro lleva la llave de su cantina.
  - Evitá los parecidos con personajes conocidos. Las gorras con jardinero de Mora y Churro, y la luna en la frente de Pepo, se cambiaron por eso.
  - Olivia, Tito y Lola vienen también de clientes. Conservan su cabeza, su cola y sus patas, y solo cambian la ropa. Está en [lamina-cliente-equipo.jpeg](assets/originales/lamina-cliente-equipo.jpeg).

  Las poses están en `cat`, en `src/art/cats.js`. Todas las partes llevan el contorno cerrado y del mismo grosor.
- **Muebles, adornos, platos y clientes:** poné la ruta en la columna `sprite` del CSV que corresponda. Los pasos están en [assets/sprites/README.md](assets/sprites/README.md). Conservá el `id` para no afectar las partidas. La sombra de los adornos la agrega el juego. El resplandor de las lámparas está en `glows`, en `src/art/decor.js`.
- **Paisaje:** alcanza con guardar el PNG en `assets/sprites/escenario/`. Para dibujarlo, usá `MigaSprites.scene` en `src/art/art.js`, como hace `tree()`. El follaje cambia de color en cada barrio con los tonos de `foliage`: dibujalo siempre con los verdes o el rosa del primer barrio.

Después actualizá el catálogo y corré las pruebas:

```bash
npm test
```

### 6. Aprobala dentro del juego

- [ ] Al lado del árbol parece dibujada por la misma mano.
- [ ] Se reconoce con el zoom más lejano y en un celular.
- [ ] El contorno se ve tan firme como el de los objetos vecinos.
- [ ] No tiene halo blanco sobre el pasto ni sobre el piso de madera.
- [ ] Apoya en el centro de su casilla y no flota.
- [ ] Espejada también queda bien.
- [ ] Un sprite de 240 × 288 pesa menos de 80 KB. Las imágenes van dentro del juego y suman a su tamaño.

## Qué no se puede reemplazar solo con una imagen

El juego usa **una imagen fija** por objeto. Antes de cambiar estas piezas hay que programar cómo mostrar sus variantes:

| Pieza | Qué se perdería hoy |
| --- | --- |
| Adornos con movimiento | El movimiento, si no se agrega en `motion` |

## Orden de trabajo

1. **Jardín y entrada:** árboles, arbustos, canteros, faroles, cartel de ABIERTO, maceta, vereda y pasto (listo).
2. **Adornos:** los 30 quietos y los 21 con movimiento (listo).
3. **Platos:** los ocho de la carta (listo). El vapor del café y de los ñoquis lo anima el juego, con `steam`, en `src/art/dishes.js`.
4. **Muebles y cocina:** los seis muebles del salón y los doce equipos de la cocina (listo).
5. **Paredes:** ventanas, letrero, pizarra, reloj, cuadro, estante, utensilios, lámparas, macetas, guirnaldas, empapelado, azulejos, friso, zócalos y vigas (listo).
6. **Pisos:** madera, mosaico, huellas, cocina, felpudo, tapa de la barra y las doce alfombras (listo).
7. **Gatos,** por partes, para que se muevan. Coco, Tito, Olivia, Lola y los doce clientes (listo).
8. **Minijuegos:** los ocho (listo).
9. **Íconos:** los dieciocho ilustrados, la moneda, los globos de pedido, la flecha de mejoras, el ícono del celular y la imagen para compartir (listo).
10. **Estaciones, clima y calle** (listo).

Terminá un grupo completo antes de pasar al siguiente, para que no convivan dos estilos en la misma zona.

## Menús

Carta, Equipo, Salón, Barrio, Encargos, el perfil, Ajustes, Cómo jugar, Visitas, Nuevo local y los avisos comparten un estilo. Entran en la pantalla sin desplazarse y se entienden por el dibujo.

- **Vitrina (`showcase`):** arriba va lo elegido, con dibujo grande, nombre, una línea como mucho, datos en números y un solo botón verde.
- **Tarjetas (`tile`):** dibujo, nombre y estado. El detalle aparece al tocar.
- **Flecha verde:** la mejora se puede pagar. El candado lleva el nivel que falta.
- **Acciones que borran:** muestran con dibujos qué se pierde. El botón verde es el que conserva la partida.
- **Reglas del juego:** van en Cómo jugar, no en el menú. Cada tema es una entrada de `lessons`, con dos frases como mucho.
