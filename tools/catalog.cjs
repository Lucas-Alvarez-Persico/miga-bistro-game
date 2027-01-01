// Convierte el contenido editable del juego en un único recurso local.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const project = path.resolve(__dirname, '..');

// Los primeros índices de las partidas originales tienen que seguir apuntando
// al mismo plato o vecino aunque se ordenen las filas en una planilla.
const recipes = 'medialunas tostado cafe flan empanadas noquis milanesa torta'.split(' ');
const neighbors = 'coco olivia tito frida mochi simon mora pepo lola pancho nina churro'.split(' ');
const furniture = 'table chair counter till pastry coffee'.split(' ');
const finishes = 'floor0 floor1 floor2 lamps0 lamps1 lamps2 cloth0 cloth1 cloth2 theme0 theme1 theme2 theme3'.split(' ');
const passives = 'income speed cooking charge rush tips'.split(' ');
// Ilustraciones disponibles en decor.js. Las nuevas pueden usar cualquier PNG/WebP.
const drawings = [
  'helecho flores cactus limon bonsai bambu jacaranda pergola',
  'pie vela hongo farol papel luna neon cristal',
  'pizarra puf biombo sillon biblioteca baul chimenea piano',
  'baldosa tablas damero sandia felpudo estepa estanque sol rosas estrellas vitrales reina',
  'baguette vajilla frutas alacena vitrina espresso carrito pochoclo',
  'mate radio buzon guitarra gramofono caminito bondi obelisco',
  'lana cama pecera rascador suerte fuente acuario trofeo',
  'gato-cobre gato-oro gato-diamante'
].join(' ').split(' ');
const columns = {
  muebles: 'id nombre grupo precio nivel alfombra puntos descripcion sprite tipo',
  platos: 'id nombre precio_base costo nivel descripcion sprite minijuego pasiva valor',
  clientes: 'id nombre nivel propina descripcion sprite'
};

// Acepta BOM, CRLF, comillas duplicadas y saltos de línea dentro de una celda.
// Si Excel exporta con comas, se reconoce el delimitador por el encabezado.
function parseCSV(text, file) {
  text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const separator = text.split('\n', 1)[0].includes(';') ? ';' : ',';
  const rows = [];
  let values = [], field = '', line = 1, start = 1, quoted = false, closed = false;
  for (let i = 0; i <= text.length; i++) {
    const ch = text[i] ?? '\n';
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') { quoted = false; closed = true; }
      else { field += ch; if (ch === '\n') line++; }
    } else if (ch === separator || ch === '\n') {
      values.push(field.trim());
      field = '';
      closed = false;
      if (ch === '\n') {
        if (values.some(Boolean)) rows.push({values, where:file + ':' + start});
        values = [];
        start = ++line;
      }
    } else if (closed) {
      if (!/\s/.test(ch)) throw Error(file + ':' + line + ' · se esperaba un separador tras las comillas.');
    } else if (ch === '"') {
      if (field.trim()) throw Error(file + ':' + line + ' · comillas dentro de un campo sin delimitar.');
      field = '';
      quoted = true;
    } else field += ch;
  }
  if (quoted) throw Error(file + ':' + start + ' · faltan comillas de cierre.');
  return rows;
}

function readRows(root, table) {
  const file = 'data/' + table + '.csv';
  const bytes = fs.readFileSync(path.join(root, file));
  let text;
  try { text = new TextDecoder('utf-8', {fatal:true}).decode(bytes); }
  catch { throw Error(file + ' · guardá la planilla como CSV UTF-8.'); }
  const [header, ...rows] = parseCSV(text, file);
  const expected = columns[table].split(' ');
  const labels = header?.values || [];
  if (labels.length !== expected.length || !expected.every(key => labels.includes(key))) {
    throw Error(file + ' · revisá las columnas. Se esperan ' + expected.join(';'));
  }
  if (!rows.length) throw Error(file + ' · falta el contenido del catálogo.');
  return rows.map(({values, where}) => {
    if (values.length !== labels.length) {
      throw Error(where + ' · se esperaban ' + labels.length + ' columnas y hay ' + values.length + '.');
    }
    const fields = Object.fromEntries(labels.map((key, i) => [key, values[i]]));
    function fail(key, message) {
      throw Error(where + ' · ' + key + ' "' + fields[key] + '" · ' + message);
    }
    for (const key of labels) {
      if (!fields[key]) fail(key, 'completá el campo.');
      if (/[<>\u0000]/.test(fields[key])) fail(key, 'usá texto simple, sin etiquetas HTML.');
    }
    function number(key, min, max = Number.MAX_SAFE_INTEGER, decimal = false) {
      const raw = fields[key].replace(',', '.');
      const value = Number(raw);
      if (!/^\d+(\.\d+)?$/.test(raw) || (!decimal && !Number.isSafeInteger(value)) || value < min || value > max) {
        fail(key, 'se espera un ' + (decimal ? 'número' : 'entero') +
          (max < Number.MAX_SAFE_INTEGER ? ' entre ' + min + ' y ' + max : ' de al menos ' + min) + '.');
      }
      return value;
    }
    function choice(key, allowed) {
      if (!allowed.includes(fields[key])) fail(key, 'elegí entre ' + allowed.join(', ') + '.');
      return fields[key];
    }
    return {fields, where, fail, number, choice};
  });
}

function loadSprite(root, row, builtins, images) {
  const sprite = row.fields.sprite;
  const invalid = message => row.fail('sprite', message);
  if (sprite.startsWith('builtin:')) {
    if (!builtins.includes(sprite.slice(8))) invalid('dibujo integrado desconocido para esta categoría.');
    return sprite;
  }
  if (Object.hasOwn(images, sprite)) return sprite;
  if (!/^assets\/sprites\/(?:[\p{L}\p{N}_ .-]+\/)*[\p{L}\p{N}_ .-]+\.(png|webp)$/iu.test(sprite) ||
      sprite.split('/').some(part => part.startsWith('.') || part !== part.trim())) {
    invalid('usá builtin:... o una ruta como assets/sprites/jardin/rosa.png o .webp.');
  }
  const file = path.join(root, sprite);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) invalid('no se encontró el archivo.');
  const relative = path.relative(fs.realpathSync(path.join(root, 'assets/sprites')), fs.realpathSync(file));
  if (path.isAbsolute(relative) || relative.startsWith('..' + path.sep)) invalid('el archivo debe estar dentro de assets/sprites/.');
  const bytes = fs.readFileSync(file);
  const type = path.extname(file).slice(1).toLowerCase();
  const valid = type === 'png'
    ? bytes.length >= 45 && bytes.toString('hex', 0, 16) === '89504e470d0a1a0a0000000d49484452'
    : bytes.length >= 20 && bytes.toString('latin1', 0, 4) === 'RIFF' &&
      /^WEBPVP8[ LX]$/.test(bytes.toString('latin1', 8, 16)) && bytes.readUInt32LE(4) + 8 <= bytes.length;
  if (!valid) invalid('la cabecera no corresponde a una imagen ' + type.toUpperCase() + '.');
  images[sprite] = 'data:image/' + type + ';base64,' + bytes.toString('base64');
  return sprite;
}

// Las otras vistas de un mueble se suman solas si están junto a su imagen.
function loadViews(root, row, images) {
  const sprite = row.fields.sprite, end = path.extname(sprite), stem = sprite.slice(0, -end.length);
  for (const style of ['', '-1', '-2']) for (const part of ['', '-atras', '-florero']) {
    const name = stem + style + part + end;
    if (fs.existsSync(path.join(root, name))) loadSprite(root, {...row, fields:{sprite:name}}, [], images);
  }
}

// El paisaje, la cocina, los gatos por partes, los pisos y lo que cuelga de las paredes no salen de una planilla. Alcanza con dejar el archivo en su carpeta.
function loadFolder(root, folder, images) {
  if (!fs.existsSync(path.join(root, folder))) return;
  for (const file of fs.readdirSync(path.join(root, folder)).sort()) {
    if (!/\.(png|webp)$/i.test(file)) continue;
    const sprite = folder + '/' + file;
    loadSprite(root, {fields:{sprite}, fail(_, message) { throw Error(sprite + ' · ' + message); }}, [], images);
  }
}

function order(records, pinned, file) {
  const byId = new Map(records.map(record => [record.id, record]));
  const first = pinned.map(id => {
    if (!byId.has(id)) throw Error('data/' + file + '.csv · falta la fila original con id "' + id + '".');
    return byId.get(id);
  });
  return first.concat(records.filter(record => !pinned.includes(record.id)));
}

function buildCatalog(root = project) {
  const seen = new Map(), images = {};
  function common(row, builtins) {
    const {id, nombre:name, descripcion:description} = row.fields;
    if (!/^[a-z][a-z0-9_-]*$/.test(id) || id in Object.prototype) {
      row.fail('id', 'empezá con una letra y usá solo a-z, 0-9, guion o guion bajo.');
    }
    if (seen.has(id)) row.fail('id', 'identificador repetido, ya aparece en ' + seen.get(id) + '.');
    seen.set(id, row.where);
    const level = row.number('nivel', 1, 8);
    const sprite = loadSprite(root, row, builtins, images);
    return {id, name, level, description, sprite};
  }
  const items = readRows(root, 'muebles').map(row => {
    const {id, grupo:group} = row.fields;
    const kind = row.choice('tipo', ['furniture', 'decor', 'finish']);
    const expected = furniture.includes(id) ? 'furniture' : finishes.includes(id) ? 'finish'
      : kind === 'furniture' && !drawings.includes(id) ? 'furniture' : 'decor';
    if (kind !== expected) row.fail('tipo', 'el id "' + id + '" debe usar ' + expected + '.');
    if (kind === 'furniture') row.choice('grupo', ['Muebles']);
    if (kind === 'finish') {
      row.choice('grupo', ['Ambiente']);
      row.choice('sprite', ['builtin:' + id]);
    }
    if (kind === 'decor' && ['Muebles','Ambiente'].includes(group)) row.fail('grupo', 'elegí un grupo de decoración.');
    const initial = kind === 'finish' && id.endsWith('0');
    const price = row.number('precio', initial ? 0 : 1, initial ? 0 : undefined);
    const points = row.number('puntos', 0, initial ? 0 : undefined);
    const rug = Boolean(row.number('alfombra', 0, kind === 'decor' ? 1 : 0));
    const customFurniture = kind === 'furniture' && !furniture.includes(id);
    const item = common(row, kind === 'decor' ? drawings
      : customFurniture ? ['counter','pastry','coffee','till'] : [id]);
    if (kind === 'furniture' && !item.sprite.startsWith('builtin:')) loadViews(root, row, images);
    if (initial && item.level !== 1) row.fail('nivel', 'el acabado inicial debe estar en nivel 1.');
    return {...item, group, price, rug, points, kind};
  });
  for (const id of furniture.concat(finishes, ['helecho','flores'])) {
    if (!seen.has(id)) throw Error('data/muebles.csv · falta el elemento esencial "' + id + '".');
  }
  const dishes = order(readRows(root, 'platos').map(row => ({
    ...common(row, Object.keys(recipes)),
    base: row.number('precio_base', 1),
    cost: row.number('costo', 0),
    mini: row.choice('minijuego', recipes),
    passive: row.choice('pasiva', passives),
    value: row.number('valor', 0.01, 0.10, true)
  })), recipes, 'platos');
  if (!dishes.some(d => d.level === 1 && d.cost === 0)) {
    throw Error('data/platos.csv · al menos una receta de nivel 1 debe tener costo cero.');
  }
  const guests = order(readRows(root, 'clientes').map(row => ({
    ...common(row, Object.keys(neighbors)),
    tip: row.number('propina', 1, 5, true)
  })), neighbors, 'clientes');
  if (!guests.some(g => g.level === 1)) throw Error('data/clientes.csv · debe existir algún cliente de nivel 1.');
  for (const name of ['escenario', 'cocina', 'gatos', 'pared', 'pisos', 'adornos/partes', 'minijuegos', 'iconos', 'calle']) loadFolder(root, 'assets/sprites/' + name, images);
  return {items, dishes, guests, images};
}

function compileCatalog(root = project) {
  const catalog = buildCatalog(root);
  const target = path.join(root, 'generated', 'content.js');
  const source = '// Se genera con node tools/catalog.cjs a partir de data/*.csv.\n' +
    'globalThis.MigaContent = ' + JSON.stringify(catalog, null, 2).replaceAll('<', '\\u003c') + ';\n';
  fs.mkdirSync(path.dirname(target), {recursive:true});
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== source) fs.writeFileSync(target, source);
  return catalog;
}

module.exports = {buildCatalog, compileCatalog};
if (require.main === module) {
  try {
    const {items, dishes, guests, images} = compileCatalog();
    console.log('generated/content.js · %d objetos, %d platos, %d clientes y %d imágenes externas.',
      items.length, dishes.length, guests.length, Object.keys(images).length);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
