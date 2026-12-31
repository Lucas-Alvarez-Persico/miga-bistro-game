// node tools/export-art.cjs · Requiere playwright-core y Chrome, Edge o MIGA_CHROME.
// Los dibujos salen del mismo motor del juego, con un perfil temporal sin conexión.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist', 'Referencias');
const {chromium} = require(require.resolve('playwright-core', {paths:[root, path.join(root, '.work')]}));

async function launch() {
  if (process.env.MIGA_CHROME) return chromium.launch({executablePath:process.env.MIGA_CHROME});
  for (const channel of ['chrome','msedge']) {
    try { return await chromium.launch({channel}); } catch { /* Probar otra instalación. */ }
  }
  return chromium.launch();
}

async function render() {
  const {items, dishes, guests, images} = window.MigaContent;
  await Promise.all(Object.values(images).map(src => {
    const img = new Image();
    img.src = src;
    return img.decode();
  }));
  await Promise.all(['700 42px Fredoka','800 20px Nunito'].map(font => document.fonts.load(font)));
  await document.fonts.ready;
  const files = [];
  function canvas(width, height) {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    return c;
  }
  function save(name, source) {
    const png = source.toDataURL('image/png').split(',')[1];
    if (!png) throw Error('No se pudo generar ' + name);
    files.push({name, png});
  }

  // Medir sobre un lienzo holgado evita cortar sombras, patas o destellos.
  // Conservar el anclaje al ajustar la escala de piezas que sobresalen.
  function ink(c) {
    const {width, height} = c.canvas;
    const {data} = c.getImageData(0, 0, width, height);
    let left = width, top = height, right = 0, bottom = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (!data[(y * width + x) * 4 + 3]) continue;
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x + 1);
        bottom = Math.max(bottom, y + 1);
      }
    }
    return {left, top, right, bottom};
  }
  const scratch = canvas(640, 640).getContext('2d', {willReadFrequently:true});
  function sprite(folder, item, index) {
    const cat = folder === 'clientes', dish = folder === 'platos';
    const [w,h] = cat ? [180,180] : dish ? [192,192] : item.rug ? [252,120] : [240,288];
    const base = cat ? h : dish || item.rug ? h / 2 : 240;
    const builtin = item.sprite.startsWith('builtin:');
    function draw(c, x, y, scale) {
      c.save();
      c.translate(x, y);
      c.scale(scale, scale);
      if (cat) {
        const variant = Number(item.sprite.slice(8)) || 0;
        window.drawCat(c, 0, 0, {role:'guest', variant:index, action:'idle', facing:1, time:.7 - 1.73 * variant});
      } else if (dish) {
        window.drawDish(c, index, 0, 0, 96);
      } else {
        MigaSprites.piece(c, {k:item.id,r:0,s:0}, 0, 0, {theme:0, cloth:0, style:0, time:1});
      }
      c.restore();
    }
    scratch.clearRect(0, 0, 640, 640);
    draw(scratch, 320, 320, 2);
    const {left, top, right, bottom} = ink(scratch);
    if (left >= right || top >= bottom) throw Error('Dibujo vacío en ' + item.id);
    const dx = Math.max(320 - left, right - 320), up = 320 - top, down = bottom - 320;
    // Las patas del gato sobresalen unos píxeles por debajo de su origen.
    // Las baldosas tocan las cuatro puntas del lienzo para encastrar entre sí.
    const fit = builtin && !item.rug;
    let scale = !fit ? 1 : cat
      ? Math.min(1, (w / 2 - 2) / dx, (h - 4) / (up + down))
      : Math.min(1, (w / 2 - 2) / dx, (base - 2) / up, (h - base - 2) / Math.max(1, down));
    const image = canvas(w, h);
    const ctx = image.getContext('2d', {willReadFrequently:true});
    for (let retry = 0; ; retry++) {
      ctx.clearRect(0, 0, w, h);
      draw(ctx, w / 2, base - (cat && builtin ? down * scale + 2 : 0), 2 * scale);
      const bounds = ink(ctx);
      if (!fit || (bounds.left && bounds.top && bounds.right < w && bounds.bottom < h)) break;
      if (retry >= 3) throw Error('Revisá los bordes de ' + item.id);
      scale *= .98;
    }
    save(folder + '/' + item.id + '.png', image);
    return {...item, image, bounds:ink(ctx)};
  }

  // Las láminas agrupan los PNG por el filtro que aparece en la tienda.
  function sheet(folder, title, number, records, hint) {
    const room = folder === 'muebles';
    const entries = records.map((item, i) => sprite(folder, item, i));
    const groups = new Map();
    for (const item of entries) {
      const group = item.group || '';
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(item);
    }
    const columns = room ? 8 : 4;
    const width = room ? 2048 : 1328;
    const rowHeight = room ? 260 : 304;
    const groupHeight = room ? 52 : 0;
    const margin = 56;
    let y = 180;
    const rows = [...groups.values()].reduce((n, group) => n + Math.ceil(group.length / columns), 0);
    const height = y + rows * rowHeight + groups.size * groupHeight + 78;
    const page = canvas(width, height);
    const c = page.getContext('2d');
    c.imageSmoothingQuality = 'high';
    const ink = '#533428', mint = '#276d5e', paper = '#fff9ed';
    function text(label, x, y, font, color = ink, align = 'left', maxWidth = width) {
      c.fillStyle = color;
      c.font = font;
      c.textAlign = align;
      c.fillText(label, x, y, maxWidth);
    }
    function line(x, y) {
      c.fillStyle = '#e7d3af';
      c.fillRect(x, y, width - margin - x, 2);
    }
    c.fillStyle = paper;
    c.fillRect(0, 0, width, height);
    c.fillStyle = mint;
    c.fillRect(0, 0, width, 12);
    c.fillStyle = '#ffda8d';
    c.beginPath();
    c.arc(margin + 56, 88, 56, 0, 2 * Math.PI);
    c.fill();
    window.drawCat(c, margin + 56, 135, {role:'chef',scale:.84,variant:0,time:.7});
    text('MIGA BISTRÓ   /   REFERENCIAS DE ARTE', margin + 140, 66, '800 21px Nunito', mint);
    text(title, margin + 138, 126, '700 56px Fredoka');
    text(entries.length + ' dibujos', width - margin, 92, '700 30px Fredoka', mint, 'right');
    text('PNG · fondo transparente', width - margin, 123, '800 20px Nunito', ink, 'right');
    line(margin, y - 16);
    for (const [group, pieces] of groups) {
      if (group) {
        text(group, margin, y + 32, '700 32px Fredoka', mint);
        line(margin + c.measureText(group).width + 20, y + 22);
      }
      y += groupHeight;
      const count = Math.ceil(pieces.length / Math.ceil(pieces.length / columns));
      const span = (width - 2 * margin) / count;
      const top = Math.min(...pieces.map(i => i.bounds.top));
      const bottom = Math.max(...pieces.map(i => i.bounds.bottom));
      const scale = !room ? 1.05 : pieces.every(i => i.rug) ? Math.min(.94, (span - 36) / 252) : .66;
      pieces.forEach(({image, name, id}, i) => {
        const x = margin + (i % count + .5) * span;
        const base = y + Math.floor(i / count) * rowHeight;
        const w = image.width * scale, h = image.height * scale;
        c.drawImage(image, x - w / 2, base + (rowHeight - 72 - (top + bottom) * scale) / 2, w, h);
        text(name, x, base + rowHeight - 52, '700 23px Fredoka', ink, 'center', span - 26);
        text(id, x, base + rowHeight - 25, '800 18px Nunito', mint, 'center', span - 12);
      });
      y += Math.ceil(pieces.length / columns) * rowHeight;
    }
    line(margin, y);
    text(hint, margin, y + 46, '800 21px Nunito');
    text('0' + number + '  /  03', width - margin, y + 46, '700 22px Fredoka', mint, 'right');
    save(title + '.png', page);
  }
  sheet('muebles', 'Muebles y decoración', 1, items.filter(i => i.kind !== 'finish'),
    'Muebles y adornos  240 × 288 px   ·   Base (120, 240)        /        Pisos  252 × 120 px   ·   Centro (126, 60)');
  sheet('platos', 'Platos', 2, dishes, '192 × 192 px   ·   Centro (96, 96)');
  sheet('clientes', 'Clientes', 3, guests, '180 × 180 px   ·   Patas (90, 180)');
  return files;
}

(async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage({offline:true});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(path.join(root, 'index.html')).href, {waitUntil:'load'});
    const files = await page.evaluate(render);
    if (errors.length) throw Error(errors.join('\n'));
    for (const {name, png} of files) {
      const target = path.join(output, name);
      fs.mkdirSync(path.dirname(target), {recursive:true});
      fs.writeFileSync(target, Buffer.from(png, 'base64'));
    }
    console.log('%d dibujos y 3 láminas en %s', files.length - 3, output);
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
