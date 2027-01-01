# Miga Bistró

Un restaurante de gatos con cocina, un equipo para contratar y un editor isométrico. Podés jugar sin conexión. El primer clic activa el sonido.

## Entregas del equipo

La carpeta compartida de Miga Bistró tiene una carpeta por versión. Para continuar el desarrollo, elegí la versión más alta y extraé el ZIP terminado en `-Proyecto.zip`. Abrí `Miga.code-workspace` y usá Node.js 22 o posterior. El número de partida para la próxima entrega está en `package.json`.

1. Cerrá el juego y ejecutá **Preparar entrega.cmd** o `npm run entrega` en Windows. El proceso suma una unidad al último número, ejecuta las pruebas y genera los dos ZIP y una guía con sus huellas SHA-256. Por ejemplo, de `2.0.0` pasa a `2.0.1`.
2. Subí la carpeta nueva de `dist/entregas` a la carpeta principal de Drive. El nombre de la carpeta y los tres archivos llevan la misma versión. Conservá las versiones anteriores.
3. Si alguien publicó mientras trabajabas, integrá sus cambios antes de generar tu entrega desde la última versión. Drive admite nombres duplicados. El empaquetador comprueba las carpetas que puede ver localmente.

Si tenés Google Drive para escritorio, podés hacer ambos pasos con `npm run entrega -- --drive "G:\Mi unidad\Miga Bistró"`. Reemplazá la ruta por la de tu carpeta sincronizada y verificá que Drive termine de subirla. Necesitás permiso de editor. Si se corta la sincronización, la entrega queda en `dist/entregas`.

Usá `npm run entrega -- minor` para una nueva serie de funciones y `npm run entrega -- major` para un cambio mayor. `npm run entrega:actual` empaqueta el número actual sin incrementarlo si todavía no existe localmente.

## Jugar en Windows

Abrí [Miga-Bistro.exe](dist/Miga-Bistro/Miga-Bistro.exe) después de compilar o extraé el ZIP terminado en `-Windows-x64.zip` de la versión elegida. Mantené el ejecutable junto a la carpeta `juego` y sus bibliotecas. La aplicación usa WebView2 de Microsoft y .NET Framework en Windows x64.

La [edición portátil](Miga-Bistro.html) sigue disponible. Abrila en Chrome o Edge, también sin conexión.

**Para traer tu partida anterior**, abrí el HTML en el navegador y la ubicación donde jugabas, entrá a **Ajustes → Exportar copia** y cargá ese JSON en **Ajustes → Importar copia** dentro de la app. Cada entorno guarda su propia partida. La app de Windows usa el perfil local `%LOCALAPPDATA%\MigaBistro\Perfil`.

Los guardados anteriores se convierten al abrirlos. Se mantienen la caja, los platos, las estrellas, el nivel ya alcanzado y el diseño. El Gato de la suerte anterior pasa a ser el Gatito de plata. Se acredita cada unidad colocada y al menos una de cada diseño desbloqueado. El sistema nuevo cuenta existencias por unidad. Una partida anterior conserva sus mesas. Las dos mesas iniciales son para partidas nuevas.

![Miga al empezar una partida](Vista-previa.png)

## Jugar en iPhone

`npm run web` arma en `dist/web` la versión para el teléfono. El flujo [publicar.yml](.github/workflows/publicar.yml) corre las pruebas y la publica en GitHub Pages con cada push a `main`.

1. Abrí el enlace en **Safari**.
2. Tocá **Compartir → Agregar a inicio**.
3. Abrí Miga Bistró desde el ícono, con internet la primera vez. Después funciona sin conexión.

Las versiones nuevas se bajan solas y se aplican al cerrar y volver a abrir el juego. La partida se guarda en el teléfono: borrar el ícono la borra. Exportá una copia en **Ajustes** antes de hacerlo.

## Editar contenido con Excel

1. Abrí [muebles.csv](data/muebles.csv), [platos.csv](data/platos.csv) o [clientes.csv](data/clientes.csv). Usá UTF-8 y punto y coma como separador.
2. Editá una fila o duplicala con un identificador nuevo. Para probar una ilustración propia, guardala en `assets/sprites` y escribí su ruta en la columna `sprite`. También podés usar ilustraciones integradas como `builtin:helecho`.
3. Guardá el CSV, cerrá la app y hacé doble clic en [Actualizar y jugar.cmd](Actualizar%20y%20jugar.cmd). El proceso valida las planillas, actualiza la aplicación y la abre. Necesitás Node.js. Si hay una celda inválida, se muestra el error para corregirla.

La [guía de arte](assets/sprites/README.md) incluye tamaños, ejemplos de filas, pasivas y minijuegos. En [Referencias](dist/Referencias) hay 87 PNG transparentes y tres láminas con identificadores para [muebles y decoración](dist/Referencias/Muebles%20y%20decoración.png), [platos](dist/Referencias/Platos.png) y [clientes](dist/Referencias/Clientes.png). Copiá la referencia que quieras editar a `assets/sprites`. El exportador puede sobrescribir las referencias.

## Armar el restaurante

En **Salón → Editar salón** se pausa el servicio. La tienda vende una unidad por compra y te deja elegir dónde colocarla. La compra queda guardada incluso si cancelás el diseño. Los filtros de inventario muestran unidades libres y en uso. Retirá una pieza para recuperarla. Los acabados completos se compran una sola vez y se pueden volver a aplicar desde el inventario.

![La tienda y las rutas de servicio](Editor.png)

- Empezás con dos mesas y dos sillas. Cada mesa atiende a un cliente por vez, necesita una silla orientada hacia ella y debe ser accesible desde la entrada y desde la barra de la cocina. El máximo es de 16 mesas.
- El mozo retira los platos de la barra de la cocina, en la casilla amarilla. Si la ocupás con un mueble, usa la libre más cercana. Dejá al menos una contra esa pared. Las partidas anteriores guardan los módulos de la vieja isla en el inventario. Arrastrá o tocá una pieza y después su destino. Usá R para girar, Supr para retirar y Ctrl+Z o Ctrl+Y para deshacer o rehacer.
- **Rutas** muestra el camino de los mozos en verde. Elegí una mesa para ver en azul el acceso del cliente. Compará los pasos y los platos por minuto en la esquina superior. Las baldosas decorativas se pueden pisar y admiten muebles encima.
- Cada cliente atendido suma un punto de experiencia y con ella subís de nivel. La decoración no da experiencia.
- La decoración da **fama**, con ocho niveles. Cada uno acerca un 15 % más rápido a los clientes. Cuentan los dos mejores modelos distintos de cada grupo y los acabados aplicados. Las copias no suman. La fama depende del salón guardado, así que baja si retirás piezas.
- El **gatito de la suerte** multiplica el ritmo de llegada: cobre ×1,1 (nivel 2), plata ×1,2 (nivel 4), oro ×1,35 (nivel 6) y diamante ×1,5 (nivel 8). Se compran en ese orden y cada uno reemplaza al anterior. Saluda siempre desde el extremo derecho de la barra de la cocina y no ocupa baldosas.
- En **Salón → Ampliar el local** podés comprar los tres terrenos que rodean el local al alcanzar los niveles 3, 5 y 7. Las parcelas aparecen marcadas en verde, cada una con su precio, y vos elegís el orden: sureste, noreste o noroeste. Cada uno suma una franja de 4 casillas de fondo, y la grilla pasa de 100 a 252 casillas.
- En **Barrio** conocé a los doce vecinos y sus propinas. En **Salón → Compartir y visitar** podés bajar una postal o una invitación `.miga.json` y comparar dos restaurantes con el mismo personal. La invitación solo contiene datos del salón. Usá la misma versión del catálogo para ver los objetos personalizados.

![Comparación de salones](Visitas.png)

## Cocina y progreso

Al empezar, cada pedido depende de vos. Tocalo para cocinarlo, tocalo de nuevo cuando esté listo para servirlo y tocá la moneda para cobrar. Los clientes esperan sin irse. En **Equipo** contratás a quienes hacen cada paso:

| Contratación | Nivel | Precio | Qué automatiza |
| --- | --- | --- | --- |
| Tito, el mozo | 2 | 120 | Servir |
| Coco, el chef | 3 | 400 | Cocinar |
| Olivia, la cajera | 4 | 1.500 | Cobrar |

Con los tres, el bistró funciona solo y genera ingresos por ausencia. Tocar sigue acelerando los pedidos y asegura propinas. La mejora Ritmo del chef requiere a Coco, y las de Servicio y el segundo mozo, a Tito. El equipo contratado se conserva al ganar una estrella. Las partidas guardadas antes de este cambio ya lo tienen completo.

Detrás de la media pared izquierda está la **cocina a la vista**. Tocala, o entrá a **Equipo**, para comprar mejores equipos. Cada sección empieza con el más simple y tiene tres mejoras:

| Sección | Equipos | Platos | Niveles | Precios |
| --- | --- | --- | --- | --- |
| Masas | Palo de amasar, amasadora de mesa, laminadora, obrador profesional | Medialunas, empanadas, ñoquis y torta | 2, 4 y 6 | 260, 7.500 y 95.000 |
| Horno | Horno sencillo, de convección, de barro, de tres pisos | Tostado, flan y milanesa | 3, 5 y 7 | 450, 12.000 y 140.000 |
| Cafetería | Cafetera sencilla, espresso de un grupo, de dos grupos, máquina de barista | Café con leche | 2, 4 y 6 | 320, 9.000 y 110.000 |

Cada mejora suma un 15 % de velocidad y un 8 % de valor a los platos de su sección. La cafetería agrega un 6 % a todas las propinas. Coco va de una sección a otra según el pedido y deja los platos listos sobre la barra. Los equipos trabajan a la vista cuando hay un pedido en curso y se conservan al ganar una estrella.

Los cuatro menús muestran tarjetas con dibujos. Tocá una para ver su detalle arriba; la flecha verde marca lo que ya podés pagar.

**Carta** permite elegir la especialidad y practicar cada receta. El especial habitual se pide el doble y paga un 25 % extra. Dos de cada tres días aparece un favorito. Si lo hacés especial, vale el doble, tiene cinco veces el peso de un plato común en el sorteo de pedidos y acelera el servicio un 12 %. Cada día dura cinco minutos de servicio.

| Receta | Práctica | Beneficio al aprenderla |
| --- | --- | --- |
| Medialunas | Estirar la masa con el palo | Ventas |
| Tostado | Armar las capas en orden | Velocidad de mozos |
| Café con leche | Controlar la cantidad de leche | Carga de campana |
| Flan con dulce | Dosificar el caramelo | Propinas |
| Empanadas | Recordar el repulgue | Velocidad de cocina |
| Ñoquis del 29 | Sacarlos al flotar | Ventas durante la hora pico |
| Milanesa napolitana | Recorrer los puntos numerados | Velocidad de mozos |
| Torta Miga | Ubicar la frutilla en el blanco | Ventas |

Cada práctica tiene tres rondas y su propia espera de 55 segundos de servicio. Tres aciertos suman un rango de maestría, hasta cinco. Cada rango agrega un 10 % al valor base de esa receta y un 20 % de su pasiva inicial. Tocá pedidos para adelantar el servicio. Juntar propinas antes de diez segundos permite alcanzar un multiplicador de ×3. La hora pico dura veinte segundos. La barra espaciadora la activa cuando la campana está llena.

La primera estrella requiere nivel 8, toda la carta, 4.500 platos servidos y 5.000.000 de monedas. Al mudarte conservás el salón, el inventario, los terrenos, el nivel, las maestrías y el álbum de vecinos. También conservás al equipo contratado y los equipos de la cocina. Volvés a comprar sus mejoras y a aprender las recetas. Cada estrella aporta un 50 % extra sobre el ingreso base.

El simulador con semilla 42 llegó a la primera estrella en unas 2 h 57 min con un toque por segundo, 4 h 22 min con un toque cada cinco segundos y algo más de 9 h si se deja de tocar al completar el equipo. Los tres perfiles compran, decoran y cambian el especial periódicamente. Son estimaciones sin prácticas, pausas de edición ni ganancias por ausencia. Al volver después de un minuto, el equipo completo aporta el 25 % del ingreso estimado por un máximo de cuatro horas.

## Trabajar en equipo

Abrí [Miga.code-workspace](Miga.code-workspace) en VS Code o la carpeta completa en tu editor. El proyecto mantiene un solo motor en JavaScript y Canvas. La ventana de Windows está en C# y aloja el juego sin servidor. La edición portátil se genera a partir de los mismos módulos.

| Carpeta | Qué modificar |
| --- | --- |
| `data` y `assets/sprites` | Catálogos y arte propio. La estética y los pasos para generar arte están en [DESIGN.md](DESIGN.md) |
| `src/core` | Economía, partidas, inventario, grilla y rutas |
| `src/art` | Salón, ilustraciones vectoriales y carga de sprites |
| `src/kitchen` | Minijuegos y controles |
| `src/ui` | Menús, editor, cámara, sonido y visitas |
| `desktop` | Ventana, perfil e ícono de Windows |
| `tests` y `tools` | Pruebas, compilación, exportación y simulación |

El punto de entrada de desarrollo es `index.html`. Editá los originales. `generated/content.js`, `Miga-Bistro.html` y `dist` se regeneran. Conservá los identificadores de filas publicadas para mantener las partidas. Se pueden sumar muebles, platos y clientes desde CSV. Un comportamiento de mueble nuevo, otra mecánica de práctica o un nuevo tipo de acabado requieren código.

Usá Node.js 22 o posterior. Las tareas de compilación y de simulación funcionan sin instalar paquetes de npm. El primer armado de Windows descarga el SDK oficial de WebView2 desde NuGet, verifica su SHA-256 y lo conserva en `.work`. El juego distribuido funciona sin Node.js.

| Comando | Resultado |
| --- | --- |
| `npm run catalog` | Valida los CSV e incrusta los sprites |
| `npm start` | Actualiza y abre la app de Windows |
| `npm run windows` | Compila la ventana de C# y copia los recursos a `dist/Miga-Bistro` |
| `npm run build` | Regenera el HTML portátil |
| `npm test` | Ejecuta las pruebas del modelo, los catálogos y las visitas |
| `npm run pace` | Simula tres ritmos de progresión |
| `npm run test:game` | Verifica compras, inventario, prácticas, ampliaciones, visitas e importación |
| `npm run test:minis` | Verifica 96 rondas y cancelación |
| `npm run art` | Genera las láminas y los PNG de referencia |

Las últimas tres tareas requieren Chrome o Edge y `playwright-core`. Instalalo con `npm install --prefix .work --no-save playwright-core`. Si hace falta, indicá la ruta del navegador en `MIGA_CHROME`. Las pruebas usan perfiles aislados. El ejecutable admite `--verify` para probar el inicio de WebView2 con un perfil separado.

Música original «Una mesa al sol», creada con Sound. Tipografías Fredoka y Nunito, con licencias en `fonts`. La carpeta de Windows incluye la licencia y los avisos de WebView2.

