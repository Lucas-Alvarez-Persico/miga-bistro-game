'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const {decode, encode, crop, convert, stack} = require('../tools/sprite.cjs');
const {buildCatalog} = require('../tools/catalog.cjs');

// Un marco oscuro con blanco adentro, sobre fondo blanco.
function drawing() {
  const width = 100, height = 100, rgba = new Uint8ClampedArray(width * height * 4).fill(255);
  for (let y = 20; y < 80; y++) for (let x = 30; x < 70; x++) {
    if (x >= 40 && x < 60 && y >= 40 && y < 60) continue;
    rgba.set([60, 40, 20, 255], (y * width + x) * 4);
  }
  return {width, height, rgba};
}
const alpha = ({width, rgba}, x, y) => rgba[(y * width + x) * 4 + 3];

test('El conversor borra el fondo, conserva los blancos del dibujo y lo apoya en la base', () => {
  const options = {canvas:[60, 60], tall:30, base:[30, 50]};
  const sprite = convert(drawing(), options);
  assert.deepEqual([sprite.width, sprite.height], [60, 60]);
  assert.equal(alpha(sprite, 2, 2), 0);
  assert.equal(alpha(sprite, 30, 51), 0);
  assert.equal(alpha(sprite, 30, 46), 255);
  assert.equal(alpha(sprite, 30, 35), 255);
  assert.equal(alpha(convert(drawing(), {...options, holes:true}), 30, 35), 0);
  assert.deepEqual(decode(encode(sprite)), sprite);
  assert.throws(() => convert(drawing(), {...options, tall:55}), /no entra/);
  assert.throws(() => convert(drawing(), {canvas:[300, 300], tall:200, base:[150, 280]}), /más grande/);
});

test('Las piezas del exterior se incluyen en el juego y respetan su punto de apoyo', () => {
  const {images} = buildCatalog();
  for (const name of ['arbol', 'arbol-rosado', 'naranjo', 'cipres', 'arbusto', 'arbusto-flores', 'farol', 'cantero']) {
    const file = 'assets/sprites/escenario/' + name + '.png';
    assert.match(images[file], /^data:image\/png;base64,/);
    const sprite = decode(fs.readFileSync(path.join(__dirname, '..', file)));
    const row = y => Array.from({length:sprite.width}, (_, x) => alpha(sprite, x, y));
    const base = Math.round(sprite.height * .96);
    assert.ok(Math.max(...row(base - 2)) > 200, name);
    assert.ok(row(base + 1).every(a => a === 0), name);
  }
});

test('El conversor separa un objeto de una lámina y respeta los tonos crema', () => {
  const sheet = drawing(), options = {canvas:[60, 60], tall:30, base:[30, 50], holes:true};
  const quarter = crop(sheet, [20, 10, 60, 80]);
  assert.deepEqual([quarter.width, quarter.height], [60, 80]);
  assert.deepEqual(convert(quarter, options), convert(drawing(), options));
  assert.throws(() => crop(sheet, [60, 0, 50, 50]), /recorte/);
  const cream = drawing();
  for (let y = 40; y < 60; y++) for (let x = 40; x < 60; x++) cream.rgba.set([255, 250, 242, 255], (y * 100 + x) * 4);
  assert.equal(alpha(convert(cream, options), 30, 35), 255);
});

test('Los adornos con imagen usan el lienzo del juego y pesan poco', () => {
  const {items, images} = buildCatalog();
  const decor = items.filter(item => item.sprite?.startsWith('assets/sprites/adornos/'));
  assert.equal(decor.length, 51);
  for (const {id, sprite:file} of decor) {
    const bytes = fs.readFileSync(path.join(__dirname, '..', file)), sprite = decode(bytes);
    assert.ok(images[file], id);
    assert.deepEqual([sprite.width, sprite.height], [240, 288], id);
    assert.ok(bytes.length < 80 * 1024, id);
    for (let x = 0; x < 240; x++) assert.equal(alpha(sprite, x, 0) + alpha(sprite, x, 287), 0, id);
  }
});

test('Los platos con imagen entran centrados en su lienzo', () => {
  const {dishes, images} = buildCatalog();
  assert.equal(dishes.length, 8);
  for (const {id, sprite:file} of dishes) {
    assert.equal(file, 'assets/sprites/platos/' + id + '.png');
    const bytes = fs.readFileSync(path.join(__dirname, '..', file)), sprite = decode(bytes);
    assert.ok(images[file], id);
    assert.deepEqual([sprite.width, sprite.height], [192, 192], id);
    assert.ok(bytes.length < 60 * 1024, id);
    const columns = Array.from({length:192}, (_, x) => x).filter(x => {
      for (let y = 0; y < 192; y++) if (alpha(sprite, x, y) > 100) return true;
    });
    assert.ok(Math.abs(columns[0] + columns.at(-1) - 191) <= 3, id + ' no está centrado');
    assert.ok(columns.length > 180, id + ' es más angosto que el plato');
  }
});

test('Los muebles tienen una imagen por estilo y por vista', () => {
  const {images} = buildCatalog();
  const files = ['', '-1', '-2'].flatMap(style => [
    ['silla' + style, 240, 288], ['silla' + style + '-atras', 240, 288],
    ['mesa' + style, 252, 288], ['mesa' + style + '-florero', 120, 144]
  ]).concat(['mostrador', 'mostrador-1', 'mostrador-2', 'caja', 'vitrina', 'cafetera'].flatMap(name => [
    [name, 264, 360], [name + '-atras', 264, 360]
  ]));
  for (const [name, width, height] of files) {
    const file = 'assets/sprites/muebles/' + name + '.png';
    assert.ok(images[file], name + ' no está en el catálogo');
    const bytes = fs.readFileSync(path.join(__dirname, '..', file)), sprite = decode(bytes);
    assert.deepEqual([sprite.width, sprite.height], [width, height], name);
    assert.ok(bytes.length < 80 * 1024, name);
  }
});

test('El tapizado y los floreros tienen el verde que el juego cambia de color', () => {
  const teal = name => {
    const {rgba} = decode(fs.readFileSync(path.join(__dirname, '../assets/sprites/muebles', name + '.png')));
    let count = 0, total = 0;
    for (let i = 0; i < rgba.length; i += 4) if (rgba[i + 3] > 200) {
      const [r, g, b] = rgba.subarray(i, i + 3);
      total++;
      if (g >= r + 8 && g >= b && b >= r - 4) count++;
    }
    return count / total;
  };
  for (const style of ['', '-1', '-2']) {
    assert.ok(teal('silla' + style) > .15, 'silla' + style);
    assert.ok(teal('silla' + style + '-atras') > .15, 'silla' + style + '-atras');
    assert.ok(teal('mesa' + style) < .01, 'mesa' + style);
  }
  for (const name of ['mostrador', 'caja', 'vitrina', 'cafetera']) assert.ok(teal(name) > .15 && teal(name + '-atras') > .15, name);
  assert.ok(teal('mesa-florero') > .15);
  assert.ok(teal('mesa-1-florero') < .02);
  assert.ok(teal('mesa-2-florero') > .15);
});

test('El conversor apoya un sprite sobre otro sin perder el de abajo', () => {
  const layer = pixels => ({width:3, height:1, rgba:new Uint8ClampedArray(pixels.flat())});
  const under = layer([[60, 120, 60, 255], [60, 120, 60, 255], [0, 0, 0, 0]]);
  const over = layer([[0, 0, 0, 0], [240, 0, 0, 255], [240, 0, 0, 128]]);
  assert.deepEqual([...stack(under, over).rgba], [60, 120, 60, 255, 240, 0, 0, 255, 240, 0, 0, 128]);
  assert.throws(() => stack(under, {width:1, height:3, rgba:over.rgba}), /lienzo/);
});

test('Cada nivel de la cocina tiene todas sus imágenes', () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/art/kitchen.js'), 'utf8');
  const parts = Function('return {' + source.match(/const parts=\{([\s\S]*?)\n\};/)[1] + '}')();
  const {images} = buildCatalog();
  assert.deepEqual(Object.values(parts).map(levels => levels.length), [4, 4, 4]);
  for (const name of new Set(['mueble', ...Object.values(parts).flat(2)])) {
    const file = 'assets/sprites/cocina/' + name + '.png';
    assert.ok(images[file], name + ' no está en el catálogo');
    const bytes = fs.readFileSync(path.join(__dirname, '..', file)), sprite = decode(bytes);
    assert.equal(sprite.width % 2 + sprite.height % 6, 0, name + ' no tiene la base centrada a 5/6');
    assert.ok(bytes.length < 130 * 1024, name);
  }
});

test('El equipo y los clientes tienen todas las partes que se animan', () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/art/sprites.js'), 'utf8');
  const {troupe, limb} = Function(source.match(/const limbs=[\s\S]*?\nfunction limb[\s\S]*?\n\}/)[0] + 'return {troupe, limb}')();
  const {images, guests} = buildCatalog();
  const cast = guests.slice(0, 12).map(guest => 'cliente-' + guest.id);
  assert.deepEqual(Object.keys(troupe).sort(), ['coco', 'lola', 'olivia', 'tito', ...cast].sort());
  // El orden de los clientes en el dibujo es el de la planilla.
  const order = fs.readFileSync(path.join(__dirname, '../src/art/cats.js'), 'utf8').match(/const guests = \[(.*?)\]/)[1];
  assert.deepEqual(order.match(/[a-z]+/g).map(name => 'cliente-' + name), cast);
  for (const [name, parts] of Object.entries(troupe)) for (const part of parts) {
    const file = limb(name, part);
    assert.ok(images[file], file + ' no está en el catálogo');
    const sprite = decode(fs.readFileSync(path.join(__dirname, '..', file)));
    assert.equal(sprite.width % 2 + sprite.height % 6, 0, file);
  }
});

test('Todo lo que cuelga de las paredes tiene su imagen', () => {
  const read = name => fs.readFileSync(path.join(__dirname, '../src/art/' + name), 'utf8');
  const calls = [...(read('art.js') + read('kitchen.js')).matchAll(/MigaSprites\.(?:hang|pave)\([^,]*,([^\n]*)/g)];
  const names = new Set(calls.flatMap(([, call]) => call.match(/'[a-z-]+'/g).map(name => name.slice(1, -1))));
  const {images} = buildCatalog();
  assert.equal(names.size, 22);
  for (const name of names) assert.ok(images['assets/sprites/pared/' + name + '.png'], name + ' no está en el catálogo');
});

test('Los pisos y la barra tienen sus piezas', () => {
  const read = name => fs.readFileSync(path.join(__dirname, '../src/art/' + name), 'utf8');
  const {images} = buildCatalog(), source = read('art.js') + read('kitchen.js');
  // Cuántas piezas trae cada tira, en columnas y filas.
  for (const [name, cols, rows] of [['tablas', 1, 6], ['mosaico', 4, 1], ['huellas', 4, 1], ['cocina', 4, 1], ['felpudo', 1, 1], ['barra', 1, 1], ['losas', 3, 2]]) {
    const file = 'assets/sprites/pisos/' + name + '.png';
    assert.ok(source.includes("'" + name + "'"), name + ' no se usa');
    assert.ok(images[file], name + ' no está en el catálogo');
    const sprite = decode(fs.readFileSync(path.join(__dirname, '..', file)));
    assert.equal(sprite.width % cols + sprite.height % rows, 0, name);
  }
});

test('La página trae el ícono del celular y la imagen para compartir', () => {
  const root = path.join(__dirname, '..'), index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const size of [180, 192]) {
    const file = 'assets/app/icono-' + size + '.png';
    assert.ok(index.includes('href="' + file + '"'), file);
    const {width, height, rgba} = decode(fs.readFileSync(path.join(root, file)));
    assert.deepEqual([width, height], [size, size]);
    // El celular pinta de negro lo transparente, así que el fondo va lleno.
    assert.equal(rgba[3], 255);
  }
  const shared = index.match(/og:image" content="([^"]+)"/)[1];
  assert.match(shared, /^https:/);
  assert.ok(fs.statSync(path.join(root, 'assets/app', path.basename(shared))).size < 400000);
});

test('La calle tiene sus dibujos', () => {
  const root = path.join(__dirname, '..'), {images} = buildCatalog();
  const source = fs.readFileSync(path.join(root, 'src/art/street.js'), 'utf8');
  for (const name of ['puesto', 'heladero', 'hojas', 'gato-de-nieve', 'paraguas']) {
    assert.ok(source.includes("'" + name + "'"), name + ' no se dibuja');
    assert.ok(images['assets/sprites/calle/' + name + '.png'], name + ' no está en el catálogo');
  }
});

test('Los globos de pedido y las insignias existen', () => {
  const root = path.join(__dirname, '..'), {images} = buildCatalog();
  const art = fs.readFileSync(path.join(root, 'src/art/art.js'), 'utf8');
  const calls = art.split('MigaSprites.badge(c,').slice(1).map(rest => rest.split(')')[0]);
  const used = new Set(calls.flatMap(call => [...call.matchAll(/'([\w-]+)'/g)].map(m => m[1])));
  for (const name of ['globo', 'globo-listo', 'pedir', 'listo', 'mejorar', 'insignia', 'coin', 'star']) assert.ok(used.has(name), name + ' no se dibuja');
  for (const name of used) assert.ok(images['assets/sprites/iconos/' + name + '.png'], name + ' no está en el catálogo');
  // Los dos globos se intercambian, así que comparten lienzo.
  const size = name => {const {width, height} = decode(fs.readFileSync(path.join(root, 'assets/sprites/iconos', name + '.png')));return [width, height]};
  assert.deepEqual(size('globo'), [400, 400]);
  assert.deepEqual(size('globo-listo'), [400, 400]);
});

test('Todos los íconos que se usan existen', () => {
  const root = path.join(__dirname, '..'), read = name => fs.readFileSync(path.join(root, name), 'utf8');
  const {images} = buildCatalog(), icons = read('src/art/icons.js');
  const pictures = [...icons.match(/pictures=\[(.*)\]/)[1].matchAll(/'(\w+)'/g)].map(m => m[1]);
  assert.equal(pictures.length, 18);
  for (const name of pictures) {
    assert.ok(images['assets/sprites/iconos/' + name + '.png'], name + ' no está en el catálogo');
    const {width, height} = decode(fs.readFileSync(path.join(root, 'assets/sprites/iconos', name + '.png')));
    assert.deepEqual([width, height], [192, 192], name);
  }
  const used = ['index.html', 'src/ui/main.js', 'src/ui/workshop.js', 'src/ui/visits.js', 'src/kitchen/minigames.js'].flatMap(name =>
    [...read(name).matchAll(/(?:\bicon\(|data-icon=")([^)">]*)/g)].flatMap(([, call]) => call.match(/^\w+$/) ? [] : [...call.matchAll(/'(\w+)'/g)].map(m => m[1])).concat(
      [...read(name).matchAll(/data-icon="(\w+)"/g)].map(m => m[1])));
  assert.ok(used.length > 20);
  for (const name of new Set(used)) assert.ok(pictures.includes(name) || new RegExp('^\\s*' + name + ':', 'm').test(icons), name + ' no tiene dibujo');
});

test('El pasto tiene sus matas', () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/art/art.js'), 'utf8');
  const {images} = buildCatalog(), names = new Set([...source.match(/const tufts=(.*)/)[1].matchAll(/'([a-z0-9-]+)'/g)].map(m => m[1]));
  assert.equal(names.size, 6);
  for (const name of names) assert.ok(images['assets/sprites/escenario/' + name + '.png'], name + ' no está en el catálogo');
});

test('La entrada tiene su cartel y su maceta', () => {
  const {images} = buildCatalog();
  for (const name of ['cartel', 'maceta-entrada']) assert.ok(images['assets/sprites/escenario/' + name + '.png'], name);
});

test('Los minijuegos tienen los dibujos que usan', () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/kitchen/minigames.js'), 'utf8'), {images} = buildCatalog();
  const names = Array.from(source.matchAll(/(?:picture|stretch|scene|piece|flat)\('([a-z-]+)'|'([a-z-]+)':\[-?\d/g), match => match[1] || match[2]);
  assert.equal(new Set(names).size, 26);
  for (const name of names) assert.ok(images['assets/sprites/minijuegos/' + name + '.png'], name + ' no está en el catálogo');
});

test('Las partes móviles de los adornos tienen su imagen', () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/art/decor.js'), 'utf8'), {images} = buildCatalog();
  const names = Array.from(source.matchAll(/(?:part|swim)\('([a-z-]+)'/g), match => match[1])
    .concat(Array.from(source.matchAll(/wave\('([a-z]+)'/g), match => 'brazo-' + match[1])).filter(name => name !== 'brazo-');
  assert.equal(new Set(names).size, 10);
  for (const name of names) assert.ok(images['assets/sprites/adornos/partes/' + name + '.png'], name + ' no está en el catálogo');
});

test('Las alfombras son cuadradas y tienen su imagen', () => {
  const {items, images} = buildCatalog(), rugs = items.filter(item => item.rug);
  assert.equal(rugs.length, 12);
  for (const {id, sprite} of rugs) {
    assert.ok(images[sprite], id + ' no está en el catálogo');
    const {width, height, rgba} = decode(fs.readFileSync(path.join(__dirname, '..', sprite)));
    assert.deepEqual([width, height], [160, 160], id);
    // El centro va lleno y el dibujo llega hasta los cuatro lados.
    for (const [x, y] of [[80, 80], [4, 80], [155, 80], [80, 4], [80, 155]]) assert.ok(rgba[(y * width + x) * 4 + 3] > 200, id);
  }
});

test('Todos los scripts del juego se pueden leer', () => {
  const root = path.join(__dirname, '..'), index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const files = Array.from(index.matchAll(/<script src="([^"]+)"/g), match => match[1]);
  assert.ok(files.length > 10);
  for (const file of files) new vm.Script(fs.readFileSync(path.join(root, file), 'utf8'), {filename:file});
});
