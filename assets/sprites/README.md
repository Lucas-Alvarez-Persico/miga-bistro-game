# Cómo sumar arte y contenido a Miga Bistró

Las planillas de [muebles](../../data/muebles.csv), [platos](../../data/platos.csv) y [clientes](../../data/clientes.csv) son los originales editables. Podés sumar objetos decorativos, recetas y comensales, cambiar precios o reemplazar una ilustración sin tocar JavaScript.

## Probá con una nueva planta

1. Exportá una planta con fondo transparente a `assets/sprites/jardin/menta.png`. Creá la carpeta `jardin` si hace falta.
2. Abrí `data/muebles.csv` en Excel o LibreOffice. Elegí UTF-8 y punto y coma como separador. Duplicá la fila del helecho al final de la tabla y ajustá las celdas según este ejemplo.

   ```csv
   menta;Menta fresca;Jardín;120;1;0;6;Para perfumar el patio.;assets/sprites/jardin/menta.png;decor
   ```

3. Guardá como CSV UTF-8 con los mismos encabezados. Si querés probar antes de dibujar, usá `builtin:helecho` en la columna `sprite`.
4. Cerrá el juego y hacé doble clic en **Actualizar y jugar.cmd**. Buscá **Menta fresca** en la sección Jardín de la tienda. Para actualizar la edición portátil, ejecutá también `node build.cjs`.

El generador valida las planillas antes de actualizar `generated/content.js`. Si hay un error, indica el archivo, la línea y el campo cuando se puede identificar. Corregí el CSV y repetí el paso 4. Las imágenes quedan incrustadas en el juego y se pueden usar sin conexión. Una misma ruta en varias filas ocupa espacio una sola vez.

## Guía de dibujo

Usá una imagen estática PNG o WebP por fila. Los muebles del salón suman otras vistas, con los nombres que figuran en [DESIGN.md](../../DESIGN.md). Estas son las medidas de exportación recomendadas al doble de la resolución de juego. Las coordenadas parten de la esquina superior izquierda.

En `dist/Referencias` tenés láminas con los nombres e identificadores y una copia en PNG transparente de cada ilustración. Para modificar una, copiala a una subcarpeta de `assets/sprites`, editá la copia y usá su ruta en el CSV. Podés regenerar las referencias con `npm run art`.

| Pieza | Lienzo en píxeles | Punto de referencia |
| --- | --- | --- |
| Mueble o adorno de pie | 240 × 288 | El centro de la base va en (120, 240), a 48 píxeles del borde inferior. |
| Alfombra vista desde arriba | 160 × 160 | Dibujala plana y cuadrada, sin perspectiva. El juego la acuesta sobre el piso y la gira en las cuatro direcciones. |
| Alfombra ya en perspectiva | 252 × 120 | Centrá el rombo en (126, 60) y dejá las esquinas transparentes. |
| Cliente | 180 × 180 | Ubicá las patas en el centro inferior (90, 180). |
| Plato | 192 × 192 | Centrá el plato en (96, 96). |

Los muebles y los clientes pueden verse en espejo. Evitá textos sobre la imagen. Para que el arte encaje con el salón, usá contornos marrones, luz desde arriba y el mismo ángulo isométrico que las baldosas. Escribí las rutas desde la raíz del proyecto con barras `/` y respetá mayúsculas y minúsculas.

## Qué significa cada columna

Los tres archivos comparten `id`, `nombre`, `nivel`, `descripcion` y `sprite`. Cada `id` debe ser único en todo el juego. Empezá con una letra y usá minúsculas de la a a la z, números, guiones o guiones bajos. Reservá las tildes y los espacios para el nombre y la descripción. El nivel de desbloqueo va del 1 al 8. Los textos admiten comillas y saltos de línea en celdas entrecomilladas. Para escribir una comilla dentro de la celda CSV, duplicala. Usá texto simple sin etiquetas HTML.

### Muebles y decoración

- `grupo` define el filtro de la tienda. Para un adorno nuevo, podés reutilizar un grupo como `Jardín` o crear otro.
- `precio` es el costo en monedas de una sola unidad. Los cuatro acabados iniciales tienen precio y puntos en cero.
- `alfombra` vale `1` para las piezas de suelo que se pueden pisar y `0` para las que ocupan una casilla y bloquean el paso.
- `puntos` es el aporte a la fama. Cuentan los dos mejores modelos distintos de cada `grupo` que estén colocados. Las copias y los objetos guardados no suman. Los multiplicadores de los gatitos de la suerte se cambian en `src/core/balance.js`.
- `tipo` admite `decor` para objetos, `furniture` para muebles y `finish` para los acabados del salón. Un mueble nuevo va en el grupo `Muebles`, ocupa una casilla y no suma fama. Podés darle un PNG, un WebP o un dibujo integrado de barra como `builtin:counter`. Para cambiar el arte de una mesa, silla o cocina conservá su identificador. Las familias de acabados `floor`, `lamps`, `cloth` y `theme` usan exclusivamente su dibujo integrado `builtin:<id>`.

### Platos

Usá `precio_base` para los ingresos de una venta y `costo` para el aprendizaje de la receta. La columna `minijuego` asigna una mecánica entre `medialunas`, `tostado`, `cafe`, `flan`, `empanadas`, `noquis`, `milanesa` y `torta`. Cada plato original tiene una mecánica distinta. Una receta adicional puede reutilizar cualquiera de ellas. Una mecánica nueva requiere programarla.

La columna `pasiva` selecciona el beneficio de aprender una receta. Usá `income` para ingresos, `speed` para servicio, `cooking` para cocina, `charge` para cargar la campana, `rush` para la hora pico o `tips` para propinas. El `valor` es una fracción entre 0,01 y 0,10. Por ejemplo, 0,05 equivale al 5 %. Los dibujos integrados van de `builtin:0` a `builtin:7`.

```csv
submarino;Submarino;22;300;2;Chocolate en leche caliente.;builtin:2;cafe;charge;0,04
```

### Clientes

`propina` multiplica la propina normal por un número de 1 a 5. Los dibujos integrados van de `builtin:0` a `builtin:11`. Este ejemplo habilita a un vecino en nivel 3 con un 50 % más de propina.

```csv
felix;Félix;3;1,5;Visita el barrio los domingos.;builtin:3
```

## Antes de compartir cambios

Mantené los identificadores publicados. Si cambiás el nombre visible de un objeto o su dibujo, conservá el `id` para que siga apareciendo en las partidas guardadas. Añadí las nuevas filas al final y mantené su orden. El compilador conserva los índices originales de los primeros ocho platos y doce clientes.

El diseño inicial necesita las filas `helecho` y `flores`. Dejá al menos una receta gratuita y un cliente disponibles en nivel 1 para que el bistró pueda abrir.

Guardá en el proyecto las planillas, los archivos de arte nuevos y el resultado de la compilación. Ejecutá `node --test tests/catalog.test.cjs` para verificar que la versión generada coincida con las planillas.
