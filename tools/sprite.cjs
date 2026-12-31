// Convierte una imagen generada sobre fondo blanco en un sprite transparente.
// Uso: node tools/sprite.cjs origen destino.png [--lienzo 240x288] [--alto 220]
//      [--base 120,240] [--pie 0.5] [--huecos] [--recorte 0,0,512,512]
//      [--sobre base.png]
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const {execFileSync} = require('node:child_process');
const signature = Buffer.from('89504e470d0a1a0a', 'hex');

function decode(bytes) {
  if (!bytes.subarray(0, 8).equals(signature)) throw Error('el archivo no es un PNG.');
  const data = [];
  let width, height, channels;
  for (let at = 8; at < bytes.length;) {
    const size = bytes.readUInt32BE(at), type = bytes.toString('latin1', at + 4, at + 8);
    const body = bytes.subarray(at + 8, at + 8 + size);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      channels = {2:3, 6:4}[body[9]];
      if (body[8] !== 8 || !channels || body[12]) throw Error('usá un PNG RGB de 8 bits sin entrelazar.');
    }
    if (type === 'IDAT') data.push(body);
    at += size + 12;
  }
  const raw = zlib.inflateSync(Buffer.concat(data)), stride = width * channels;
  const lines = Buffer.alloc(stride * height), rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const i = y * stride + x;
      const a = x < channels ? 0 : lines[i - channels], b = y ? lines[i - stride] : 0;
      const d = x < channels || !y ? 0 : lines[i - stride - channels];
      const p = a + b - d, pa = Math.abs(p - a), pb = Math.abs(p - b), pd = Math.abs(p - d);
      const guess = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pd ? a : pb <= pd ? b : d][filter];
      lines[i] = raw[y * (stride + 1) + 1 + x] + guess;
    }
  }
  for (let i = 0; i < width * height; i++) {
    for (let k = 0; k < 4; k++) rgba[i * 4 + k] = k < channels ? lines[i * channels + k] : 255;
  }
  return {width, height, rgba};
}

function encode({width, height, rgba}) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const at = y * (width * 4 + 1);
    raw[at] = y ? 2 : 0;
    for (let x = 0; x < width * 4; x++) {
      raw[at + 1 + x] = rgba[y * width * 4 + x] - (y ? rgba[(y - 1) * width * 4 + x] : 0);
    }
  }
  const chunk = (type, body) => {
    const out = Buffer.alloc(body.length + 12);
    out.writeUInt32BE(body.length, 0);
    out.write(type, 4, 'latin1');
    body.copy(out, 8);
    out.writeUInt32BE(zlib.crc32(out.subarray(4, 8 + body.length)), 8 + body.length);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([signature, chunk('IHDR', head),
    chunk('IDAT', zlib.deflateSync(raw, {level:9})), chunk('IEND', Buffer.alloc(0))]);
}

// Borra el blanco conectado con el borde. Los blancos del dibujo quedan a salvo
// si el contorno está cerrado. Con holes también borra los huecos encerrados.
function cut({width:w, height:h, rgba}, holes = false) {
  const whiteness = i => Math.min(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]);
  const seen = new Uint8Array(w * h);
  let mask = new Uint8Array(w * h);
  for (let start = 0; start < w * h; start++) {
    if (seen[start] || whiteness(start) < 238) continue;
    const region = [start];
    let edge = false;
    seen[start] = 1;
    for (let n = 0; n < region.length; n++) {
      const i = region[n], x = i % w, y = (i - x) / w;
      if (!x || !y || x === w - 1 || y === h - 1) edge = true;
      for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j >= 0 && j < w * h && !seen[j] && whiteness(j) >= 238) { seen[j] = 1; region.push(j); }
      }
    }
    // Un hueco es blanco puro, como el fondo. Un pétalo o una taza crema no lo son.
    const pure = () => region.reduce((sum, i) => sum + whiteness(i), 0) / region.length >= 248;
    if (edge || holes && region.length > w * h * .00005 && pure()) for (const i of region) mask[i] = 1;
  }
  const outside = mask;
  // Quita el blanco mezclado en el borde para que no quede un halo.
  for (let pass = 0; pass < Math.max(2, Math.round(w / 400)); pass++) {
    const next = mask.slice();
    for (let i = 0; i < w * h; i++) {
      if (!mask[i] && (i % w && mask[i - 1] || i % w < w - 1 && mask[i + 1] || mask[i - w] || mask[i + w])) next[i] = 1;
    }
    mask = next;
  }
  for (let i = 0; i < w * h; i++) {
    if (outside[i]) rgba[i * 4 + 3] = 0;
    else if (mask[i]) {
      const alpha = Math.min(1, (255 - whiteness(i)) / 180);
      for (let k = 0; k < 3; k++) rgba[i * 4 + k] = (rgba[i * 4 + k] - 255 * (1 - alpha)) / Math.max(alpha, .05);
      rgba[i * 4 + 3] = alpha * 255;
    }
  }
}

function bounds({width, height, rgba}) {
  let left = width, right = -1, top = height, bottom = -1;
  for (let i = 0; i < width * height; i++) {
    if (rgba[i * 4 + 3] < 40) continue;
    const x = i % width, y = (i - x) / width;
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (right < 0) throw Error('no quedó ningún dibujo. Revisá que el fondo sea blanco.');
  return {left, right:right + 1, top, bottom:bottom + 1};
}

// Reduce con promedio de área y apoya el dibujo en el punto de base.
function place(image, {canvas:[width, height], tall, base:[u, v], foot}) {
  const box = bounds(image), scale = (box.bottom - box.top) / tall;
  if (scale < 1) throw Error('el dibujo mide ' + (box.bottom - box.top) + ' px de alto. Pedí una imagen más grande.');
  const center = box.left + (box.right - box.left) * foot;
  const left = u - (center - box.left) / scale, right = u + (box.right - center) / scale;
  if (left < 0 || right > width || v - tall < 0 || v > height) {
    throw Error('el dibujo no entra en el lienzo. Bajá --alto o agrandá --lienzo.');
  }
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const x0 = center + (x - u) * scale, y0 = box.bottom + (y - v) * scale;
    const sum = [0, 0, 0, 0];
    let area = 0;
    for (let b = Math.floor(y0); b < y0 + scale; b++) for (let a = Math.floor(x0); a < x0 + scale; a++) {
      const part = (Math.min(a + 1, x0 + scale) - Math.max(a, x0)) * (Math.min(b + 1, y0 + scale) - Math.max(b, y0));
      area += part;
      if (a < 0 || b < 0 || a >= image.width || b >= image.height) continue;
      const i = (b * image.width + a) * 4, alpha = image.rgba[i + 3] * part;
      sum[3] += alpha;
      for (let k = 0; k < 3; k++) sum[k] += image.rgba[i + k] * alpha;
    }
    const at = (y * width + x) * 4;
    for (let k = 0; k < 3; k++) rgba[at + k] = sum[3] ? sum[k] / sum[3] : 0;
    rgba[at + 3] = sum[3] / area;
  }
  // Junta tonos casi iguales. No se nota y el archivo pesa mucho menos.
  for (let i = 0; i < rgba.length; i++) if (i % 4 < 3) rgba[i] = Math.round(rgba[i] / 6) * 6;
  return {width, height, rgba};
}

// Separa un objeto de una lámina con varios.
function crop(image, [left, top, width, height]) {
  if (!width || !height || left + width > image.width || top + height > image.height) throw Error('el recorte se sale de la imagen.');
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    const at = ((top + y) * image.width + left) * 4;
    rgba.set(image.rgba.subarray(at, at + width * 4), y * width * 4);
  }
  return {width, height, rgba};
}

// Apoya un sprite sobre otro del mismo lienzo, como la caja sobre el mostrador.
function stack(under, over) {
  if (under.width !== over.width || under.height !== over.height) throw Error('el sprite de --sobre tiene otro lienzo.');
  const rgba = new Uint8ClampedArray(under.rgba);
  for (let i = 0; i < rgba.length; i += 4) {
    const a = over.rgba[i + 3] / 255, b = under.rgba[i + 3] / 255 * (1 - a), sum = a + b;
    if (!a) continue;
    for (let k = 0; k < 3; k++) rgba[i + k] = Math.round((over.rgba[i + k] * a + under.rgba[i + k] * b) / sum / 6) * 6;
    rgba[i + 3] = sum * 255;
  }
  return {width:under.width, height:under.height, rgba};
}

function load(file) {
  const bytes = fs.readFileSync(file);
  if (bytes.subarray(0, 8).equals(signature)) return decode(bytes);
  if (process.platform !== 'darwin') throw Error('exportá la imagen como PNG antes de convertirla.');
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'miga-sprite-'));
  try {
    const copy = path.join(folder, 'copia.png');
    execFileSync('sips', ['-s', 'format', 'png', path.resolve(file), '--out', copy], {stdio:'ignore'});
    return decode(fs.readFileSync(copy));
  } finally { fs.rmSync(folder, {recursive:true, force:true}); }
}

function convert(image, options = {}) {
  const {holes = false, canvas = [240, 288], tall = 220, base = [120, 240], foot = .5} = options;
  cut(image, holes);
  return place(image, {canvas, tall, base, foot});
}

module.exports = {decode, encode, crop, convert, stack};
if (require.main === module) {
  try {
    const [source, target, ...flags] = process.argv.slice(2);
    if (!source || !/\.png$/i.test(target || '')) throw Error('uso: node tools/sprite.cjs origen destino.png [opciones]');
    const value = name => flags.includes(name) ? flags[flags.indexOf(name) + 1] : undefined;
    const numbers = (name, count) => {
      if (!flags.includes(name)) return undefined;
      const list = String(value(name)).split(/[x,]/).map(Number);
      if (list.length !== count || list.some(n => !Number.isFinite(n) || n < 0)) throw Error('revisá ' + name + '.');
      return list;
    };
    const area = numbers('--recorte', 4), image = load(source);
    const drawn = convert(area ? crop(image, area) : image, {
      holes:flags.includes('--huecos'), canvas:numbers('--lienzo', 2), base:numbers('--base', 2),
      tall:numbers('--alto', 1)?.[0], foot:numbers('--pie', 1)?.[0]
    });
    const sprite = encode(flags.includes('--sobre') ? stack(load(value('--sobre')), drawn) : drawn);
    fs.mkdirSync(path.dirname(target), {recursive:true});
    fs.writeFileSync(target, sprite);
    console.log(target + ' · ' + Math.round(sprite.length / 1024) + ' KB');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
