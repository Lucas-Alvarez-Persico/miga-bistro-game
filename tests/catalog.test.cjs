'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const {buildCatalog, compileCatalog} = require('../tools/catalog.cjs');

const project = path.resolve(__dirname, '..');
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'miga-catalog-'));
  t.after(() => {
    assert.equal(path.dirname(root), path.resolve(os.tmpdir()));
    assert.ok(path.basename(root).startsWith('miga-catalog-'));
    fs.rmSync(root, {recursive:true, force:true});
  });
  // Los ensayos de error no dependen del precio, idioma o arte elegido en la planilla real.
  fs.mkdirSync(path.join(root, 'data'));
  const {items, dishes, guests} = buildCatalog();
  const save = (table, lines) => fs.writeFileSync(path.join(root, 'data', table + '.csv'),
    '\uFEFF' + lines.join('\r\n') + '\r\n');
  save('muebles', [
    'id;nombre;grupo;precio;nivel;alfombra;puntos;descripcion;sprite;tipo',
    ...items.filter(i => i.kind === 'furniture').map(i =>
      [i.id, i.id === 'table' ? 'Mesa' : i.id, 'Muebles', 400, 1, 0, 1, 'Un mueble.', 'builtin:' + i.id, i.kind].join(';')),
    ...items.filter(i => i.kind === 'finish').map(i =>
      [i.id, i.id, 'Ambiente', i.id.endsWith('0') ? 0 : 100, 1, 0, 0, 'Un estilo.', 'builtin:' + i.id, i.kind].join(';')),
    'puf;Puf;Rincones;80;1;0;4;Para descansar.;builtin:puf;decor',
    'helecho;Helecho;Jardín;40;1;0;4;Para la sombra.;builtin:helecho;decor',
    'flores;Flores;Jardín;55;1;0;5;Para el sol.;builtin:flores;decor'
  ]);
  save('platos', [
    'id;nombre;precio_base;costo;nivel;descripcion;sprite;minijuego;pasiva;valor',
    ...dishes.slice(0, 8).map((d, i) => [d.id, d.id, 11, 0, 1, 'Un plato.', 'builtin:' + i, d.id, 'income', '0,02'].join(';'))
  ]);
  save('clientes', [
    'id;nombre;nivel;propina;descripcion;sprite',
    ...guests.slice(0, 12).map((g, i) => [g.id, g.id, 1, '1,05', 'Vecino.', 'builtin:' + i].join(';'))
  ]);
  fs.mkdirSync(path.join(root, 'assets/sprites'), {recursive:true});
  const edit = (table, transform) => {
    const file = path.join(root, 'data', table + '.csv');
    fs.writeFileSync(file, transform(fs.readFileSync(file, 'utf8')));
  };
  return {root, edit};
}
function generated(root) {
  const code = fs.readFileSync(path.join(root, 'generated/content.js'), 'utf8');
  const context = {};
  vm.runInNewContext(code, context);
  return structuredClone(context.MigaContent);
}

test('la edición del juego coincide con los tres CSV y conserva los índices históricos', () => {
  const catalog = buildCatalog();
  assert.deepEqual(generated(project), catalog, 'Regenerá con node tools/catalog.cjs');
  const {items, dishes, guests} = catalog;
  assert.ok(items.filter(item => item.kind === 'decor').length >= 60);
  assert.equal(items.filter(item => item.kind === 'furniture').length, 6);
  assert.equal(items.filter(item => item.kind === 'finish').length, 13);
  assert.ok(items.every(item => typeof item.rug === 'boolean'));
  assert.deepEqual(dishes.slice(0, 8).map(d => d.id),
    ['medialunas','tostado','cafe','flan','empanadas','noquis','milanesa','torta']);
  assert.deepEqual(guests.slice(0, 12).map(g => g.id),
    ['coco','olivia','tito','frida','mochi','simon','mora','pepo','lola','pancho','nina','churro']);
});

test('se pueden sumar filas, reordenar columnas y conservar comillas y saltos de línea', t => {
  const {root, edit} = fixture(t);
  edit('muebles', csv => csv + '\r\njarra;Jarra;Café;130;1;0;5;"Dice ""mate"";\r\npero tiene agua.";builtin:mate;decor');
  edit('platos', csv => csv + '\r\nte;Té;21;240;2;Con miel.;builtin:2;cafe;charge;0.06');
  edit('clientes', csv => {
    const [heading, ...data] = csv.trim().split(/\r?\n/);
    return '\uFEFF' + heading.replace('id;nombre', 'nombre;id') + '\nFélix;felix;3;1,75;Toma té.;builtin:3\n' +
      data.reverse().map(row => row.replace(/^([^;]+);([^;]+)/, '$2;$1')).join('\n');
  });
  const catalog = compileCatalog(root);
  assert.deepEqual(generated(root), catalog);
  assert.equal(catalog.items.at(-1).description, 'Dice "mate";\npero tiene agua.');
  assert.equal(catalog.dishes.at(-1).value, 0.06);
  assert.equal(catalog.guests[0].id, 'coco');
  assert.equal(catalog.guests[12].name, 'Félix');
  assert.equal(catalog.guests[12].tip, 1.75);
});

test('una misma imagen se incluye una sola vez y queda disponible sin conexión', t => {
  const {root, edit} = fixture(t);
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lJkAAAAASUVORK5CYII=';
  const webp = 'UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA';
  fs.mkdirSync(path.join(root, 'assets/sprites/café'));
  const chair = 'assets/sprites/café/silla azul.png', cat = 'assets/sprites/azul.webp';
  fs.writeFileSync(path.join(root, chair), Buffer.from(png, 'base64'));
  fs.writeFileSync(path.join(root, cat), Buffer.from(webp, 'base64'));
  edit('muebles', csv => csv.replace('builtin:chair', chair).replace('builtin:puf', chair)
    + 'barra;Barra azul;Muebles;210;2;0;4;Un mueble nuevo.;' + chair + ';furniture\r\n');
  edit('clientes', csv => csv.replace('builtin:1', cat));
  compileCatalog(root);
  const data = generated(root);
  assert.equal(data.items.find(i => i.id === 'chair').sprite, chair);
  assert.equal(data.items.find(i => i.id === 'barra').kind, 'furniture');
  assert.equal(data.guests[1].sprite, cat);
  assert.deepEqual(data.images, {
    [chair]:'data:image/png;base64,' + png,
    [cat]:'data:image/webp;base64,' + webp
  });
});

test('los errores identifican archivo, línea y campo y preservan la última versión válida', t => {
  const {root, edit} = fixture(t);
  const original = compileCatalog(root);
  const file = path.join(root, 'data/muebles.csv');
  const before = fs.readFileSync(file, 'utf8');
  for (const [from, to, message] of [
    ['chair;chair;','table;chair;',/identificador repetido/],
    ['puf;Puf;','constructor;Puf;',/id .*constructor/],
    [';Mesa;', ';<img>;', /nombre .*texto simple/],
    [';Mesa;', ';"";', /nombre .*completá/],
    [';Mesa;', ';Mesa;extra;', /columnas/],
    [';Mesa;', ';"Mesa;', /comillas de cierre/],
    [';400;1;', ';0;1;', /precio/],
    [';400;1;', ';400;9;', /nivel/],
    [';400;1;', ';4,5;1;', /entero/],
    ['builtin:table', 'builtin:mesa', /dibujo integrado/],
    ['builtin:table', 'assets/sprites/vacia.png', /no se encontró/],
    ['builtin:table', 'assets/sprites/../fuera.png', /usá builtin/],
    ['builtin:table', 'https://example.com/mesa.png', /usá builtin/],
    ['builtin:table', 'assets/sprites/mesa.svg', /usá builtin/],
    ['builtin:floor2', 'assets/sprites/mesa.webp', /sprite .*builtin:floor2/]
  ]) {
    edit('muebles', () => before.replace(from, to));
    assert.throws(() => compileCatalog(root), error => {
      assert.match(error.message, /^data\/muebles\.csv:\d+ · /);
      assert.match(error.message, message);
      return true;
    });
  }
  assert.deepEqual(generated(root), original);
});

test('se detectan imágenes con extensión engañosa, claves mal escritas y multiplicadores inválidos', t => {
  const {root, edit} = fixture(t);
  const fake = 'assets/sprites/vecino.webp';
  fs.writeFileSync(path.join(root, fake), 'imagen');
  edit('clientes', csv => csv.replace('builtin:0', fake));
  assert.throws(() => buildCatalog(root), /cabecera .*WEBP/);
  edit('clientes', csv => csv.replace(fake, 'builtin:0').replace('1,05', '6'));
  assert.throws(() => buildCatalog(root), /propina/);
  edit('platos', csv => csv.replace(';medialunas;income;', ';cortar;income;'));
  assert.throws(() => buildCatalog(root), /minijuego/);
  edit('platos', csv => csv.replace(';cortar;income;', ';medialunas;instant;'));
  assert.throws(() => buildCatalog(root), /pasiva/);
  edit('platos', csv => csv.replace(';instant;0,02', ';income;20'));
  assert.throws(() => buildCatalog(root), /valor/);
});

test('el salón inicial necesita las dos plantas, una receta gratuita y clientes de nivel 1', t => {
  const {root, edit} = fixture(t);
  for (const id of ['helecho','flores']) {
    edit('muebles', csv => csv.replace(id + ';', id + '_otro;'));
    assert.throws(() => buildCatalog(root), new RegExp('falta el elemento esencial "' + id + '"'));
    edit('muebles', csv => csv.replace(id + '_otro;', id + ';'));
  }
  edit('platos', csv => csv.replaceAll(';11;0;1;', ';11;10;1;'));
  assert.throws(() => buildCatalog(root), /receta de nivel 1 debe tener costo cero/);
  edit('platos', csv => csv.replace(';11;10;1;', ';11;0;1;'));
  edit('clientes', csv => csv.replaceAll(';1;1,05;', ';2;1,05;'));
  assert.throws(() => buildCatalog(root), /cliente de nivel 1/);
});
