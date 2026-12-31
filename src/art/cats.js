// Miga · personajes. Coordenadas locales en píxeles, con el origen entre las patas.
(() => {
  'use strict';

  const INK = '#503330', NIGHT = '#38272e', MILK = '#fff6dc', WHITE = '#fffdf3';
  const SHADE = 'rgba(105,48,38,.16)', GLINT = 'rgba(255,255,239,.35)';
  const { sin, cos, PI, max } = Math;
  // Pelaje, manchas, pecho y patas, prenda, detalle, patrón, accesorio.
  const cast = [
    ['#ffb355', '#da6a30', MILK,      '#54b49a', '#ffe690', 'tiger',   'scarf'],
    ['#ffefd2', '#704e43', MILK,      '#f17977', '#f74e58', 'calico',  'ribbon'],
    ['#484151', '#302934', '#fff4df', '#599ba1', '#ffbf44', 'tux',     'bell'],
    ['#b5b6b8', '#736e75', '#fff5e6', '#ad87c5', '#f8ca66', 'tiger',   'specs'],
    ['#fbd9ac', '#77514a', '#fce8c8', '#f27d53', '#fae9ba', 'point',   'scarf'],
    ['#fff9e8', '#f3c9b6', WHITE,     '#5888b9', '#e8534d', 'plain',   'beret'],
    ['#faf0de', '#817682', '#fff8e7', '#f7ac4b', '#7ca855', 'patch',   'scarf'],
    ['#636486', '#46405b', '#bbb7d7', '#8f79cb', '#75529c', 'night',   'galera'],
    ['#a96040', '#733c2e', '#ffda9e', '#8ba957', '#ffbd56', 'tux',     'bell'],
    ['#ffce90', '#f09462', MILK,      '#fc936e', '#fff9df', 'tiger',   'flower'],
    ['#eaaa66', '#a95b36', '#fff0c7', '#36a398', '#ffbb54', 'spots',   'specs'],
    ['#fff5df', '#54495a', WHITE,     '#e35f4c', '#4d92b4', 'patch',   'scarf']
  ].map(([fur, mark, bib, coat, trim, pattern, hat]) => ({ fur, mark, bib, coat, trim, pattern, hat }));

  const paths = new Map();
  function path(d) {
    let result = paths.get(d);
    if (!result) paths.set(d, result = new Path2D(d));
    return result;
  }
  function paint(c, d, fill, stroke = INK, width = 2.3) {
    const p = path(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(p); }
  }
  function fill(c, d, color) { paint(c, d, color, null); }
  function line(c, d, color = INK, width = 1.8) { paint(c, d, null, color, width); }
  function oval(c, x, y, rx, ry, color, stroke, width = 2.1, tilt = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, tilt, 0, PI * 2);
    if (color) { c.fillStyle = color; c.fill(); }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
  }
  function sprite(c, x, y, tilt = 0, flip = false) {
    c.save();
    c.translate(x, y);
    if (flip) c.scale(-1, 1);
    if (tilt) c.rotate(tilt);
  }

  // Un personaje con ilustración usa estas mismas poses. Cada parte es una imagen
  // con el origen en su articulación. Mientras falte alguna, queda el dibujo por código.
  let skin = null;
  const armLength = 15, crew = { 1: 'olivia', 2: 'tito', 8: 'lola' };
  // Los clientes, en el orden de cast. Coco, Olivia, Tito y Lola vienen de civil en su día libre.
  const guests = ['coco', 'olivia', 'tito', 'frida', 'mochi', 'simon', 'mora', 'pepo', 'lola', 'pancho', 'nina', 'churro'];

  // Cuerpo y vestuario
  function tail(c, p, t, running, happy) {
    const tip = p.pattern === 'patch' || p.pattern === 'point' || p.pattern === 'calico' ? p.mark : p.fur;
    sprite(c, -10, -14, (running ? .18 : .1) * sin(t * (running ? 8 : 3)) + (happy ? .28 : 0));
    if (skin) { skin(c, 'cola'); c.restore(); return; }
    const curl = 'M1 0 C-10 5 -23 2 -23 -7 Q-23 -15 -28 -14';
    line(c, curl, INK, 15);
    line(c, curl, tip, 10.7);
    line(c, 'M-25 -14 Q-21 -12 -21 -7', GLINT, 2.4);
    if (p.pattern === 'tiger' || p.pattern === 'spots') {
      line(c, 'M-25 -3 L-19 -6 M-18 3 L-15 -4', p.mark, 3.2);
    } else if (p.pattern === 'tux') {
      line(c, 'M-28 -14 Q-25 -15 -24 -12', p.bib, 10.7);
    }
    c.restore();
  }
  function feet(c, p, stride, lift, seated, back) {
    for (const side of [1, -1]) {
      const step = stride * side;
      const height = max(0, lift * side);
      sprite(c, side * 9 + step * 8 + (seated ? 4 : 0), -6 - height * 5, -step * .26);
      if (skin) { skin(c, 'pata'); c.restore(); continue; }
      const color = p.pattern === 'point' ? p.mark : p.bib;
      paint(c, 'M-7 -8 L5 -8 L6 -3 Q10 -1 7 3 Q4 6 -4 5 Q-8 4 -7 -1 Z', color);
      fill(c, 'M-6 -7 L5 -7 L5 -3 Q0 0 -6 -2Z', SHADE);
      if (!back) line(c, 'M3.5 2.5 L3.2 4', '#b89180', 1.4);
      c.restore();
    }
  }
  function body(c, p, chef, waiter, back, seated) {
    if (skin) return skin(c, back ? 'espalda' : 'cuerpo');
    const cloth = chef ? WHITE : waiter ? '#288679' : p.coat;
    const shape = 'M-15 -38 Q-22 -23 -19 -12 Q-16 -7 2 -7 Q18 -7 20 -13 Q21 -24 15 -38Z';
    fill(c, shape, cloth);
    c.save();
    c.clip(path(shape));
    if (chef || waiter) {
      fill(c, 'M-23 -19 Q0 -14 23 -19 L23 -4 H-23Z', chef ? '#3a877c' : '#185b5d');
      if (back) {
        line(c, 'M-15 -36 L10 -18 M13 -36 L-11 -18', WHITE, 3);
        paint(c, 'M-3 -16 Q-13 -25 -13 -16 Q-12 -12 -4 -16 Q5 -10 5 -16 Q6 -23 -3 -16Z', WHITE, INK, 1.3);
      } else if (chef) {
        for (const x of [1, 12]) {
          oval(c, x, -21, 1.6, 1.6, INK);
          oval(c, x, -26, 1.6, 1.6, INK);
        }
      } else {
        fill(c, 'M-8 -36 L6 -18 L17 -36Z', WHITE);
        line(c, 'M-8 -36 L6 -18 L17 -36', '#174e4a');
        oval(c, 6, -14, 1.8, 1.8, '#f9c565');
      }
    } else if (p.hat === 'beret' || p.hat === 'scarf') {
      line(c, 'M-21 -16 Q0 -10 21 -16 M-22 -24 Q0 -18 22 -24', MILK, 3);
    } else {
      line(c, 'M-20 -14 Q0 -7 20 -14', GLINT, 2.5);
      if (!back) oval(c, 6, -19, 2.4, 2.4, MILK);
    }
    fill(c, 'M-23 -37 H23 V-30 Q-3 -20 -23 -29Z', SHADE);
    fill(c, 'M-22 -37 L-14 -36 Q-17 -7 20 -13 L20 -4 H-22Z', SHADE);
    c.restore();
    line(c, shape, INK, 2.4);
    if (seated && !back) {
      oval(c, -12, -11, 8, 6.2, p.fur, INK, 2.1, -.2);
      oval(c, 15, -11, 7, 5.8, p.fur, INK, 2.1, -.2);
    }
  }
  function bow(c, shade) {
    paint(c, 'M0 0 Q-11 -10 -11 -2 Q-13 8 -2 3 L1 2 Q11 8 11 2 Q12 -9 0 0Z', shade, INK, 1.9);
    line(c, 'M-3 1 L-6 0 M3 1 L6 0', SHADE, 1.8);
    oval(c, 0, 1, 3.1, 3.5, shade, INK, 1.6);
    oval(c, -1, -.4, 1, .8, GLINT);
  }
  function collar(c, p, chef, waiter, back) {
    if (skin) return;
    if (chef || (!waiter && p.hat === 'scarf')) {
      const color = chef ? '#f45140' : p.trim;
      paint(c, 'M-15 -37 Q0 -31 17 -37 L15 -31 Q5 -25 -13 -31Z', color, INK, 1.8);
      if (!back) paint(c, 'M5 -31 Q-5 -32 -7 -21 Q0 -20 5 -27 Q8 -22 14 -23 Q14 -30 5 -31Z', color, INK, 1.8);
    } else if (!back && waiter) {
      sprite(c, 6, -31, .06);
      bow(c, '#ffb932');
      c.restore();
    } else if (!waiter && p.hat === 'bell') {
      line(c, 'M-14 -35 Q1 -26 15 -34', '#ff6957', 5);
      if (back) return;
      oval(c, 5, -28, 4.6, 4.6, p.trim, INK, 1.8);
      line(c, 'M4 -26 L6 -26', INK, 1.7);
      oval(c, 4, -30, 1.3, .9, WHITE);
    }
  }

  // Cabeza. Las franjas siguen el contorno de la frente y las mejillas.
  const headShape = 'M-31 -8 Q-32 -34 -25 -32 Q-21 -32 -10 -25 Q2 -28 13 -24 Q24 -32 27 -30 Q31 -28 31 -9 C37 3 38 16 25 23 C14 30 -10 31 -24 23 Q-41 15 -31 -8Z';
  function markings(c, p, back) {
    const { pattern, mark, bib } = p;
    if (pattern === 'tiger' || pattern === 'spots') {
      if (!back) fill(c, 'M-33 24 Q-25 12 -15 12 Q-7 12 1 9 Q11 5 18 10 Q21 12 28 12 Q35 13 35 20 V33 H-34Z', bib);
      if (pattern === 'tiger') {
        fill(c, 'M-9 -27 Q-7 -15 0 -14 Q3 -15 -1 -28 M1 -29 Q5 -12 9 -11 Q13 -12 11 -29 M13 -28 Q14 -15 17 -15 Q20 -14 21 -28', mark);
        fill(c, 'M-36 -4 Q-17 0 -21 4 Q-24 6 -38 3 M-38 7 Q-20 9 -24 12 Q-26 15 -37 15 M34 -4 Q25 0 29 4 Q30 5 37 2 M37 6 Q29 9 31 12 Q33 13 37 12', mark);
      } else {
        for (const [x, y, r] of [[-27,-4,4],[-26,7,3],[-19,1,2.8],[-15,-19,4],[-6,-13,3],[12,-20,4],[21,-16,2.4],[32,-1,4]]) {
          oval(c, x, y, r, .76 * r, mark);
        }
      }
      if (back) fill(c, 'M-13 -29 Q-15 -13 -8 -3 Q-7 -2 -6 -4 L-7 -29 M-1 -27 Q1 -7 6 0 Q10 1 9 -27 M-37 6 Q-17 9 -16 3 L-35 -3 M37 4 Q16 7 17 11 Q19 15 36 12Z', mark);
    } else if (pattern === 'calico' || pattern === 'patch') {
      fill(c, 'M-38 -36 H-8 Q8 -3 -12 10 Q-27 19 -38 10Z', mark);
      if (pattern === 'calico') {
        fill(c, 'M3 -31 C-4 -20 10 -6 33 4 L39 -30Z', '#ef9547');
        fill(c, 'M-34 -30 H-20 Q-13 -8 -36 -4Z', '#ef9547');
        oval(c, 32, 13, 6, 5, mark);
      } else fill(c, 'M11 -36 Q11 -17 33 -9 L35 -32Z', mark);
      if (back) oval(c, 7, -8, 14, 11, pattern === 'calico' ? '#ef9547' : mark);
    } else if (pattern === 'point') {
      fill(c, 'M-36 -4 Q-22 -3 -12 -30 L-33 -35Z M14 -28 Q15 -14 34 -7 V-33Z', mark);
      if (!back) fill(c, 'M-18 0 C-16 -10 -6 -11 4 -8 Q11 -5 17 -9 Q30 -12 31 1 C34 17 19 25 6 22 Q-20 21 -18 0Z', mark);
    } else if (pattern === 'tux' && !back) {
      fill(c, 'M-29 23 Q-24 14 -13 13 Q0 13 3 -1 Q8 -16 13 0 Q16 11 28 13 Q34 14 35 22 L32 32 H-23Z', bib);
    }
  }
  function ears(c, p, back) {
    if (back) {
      fill(c, 'M-32 -8 L-26 -29 Q-23 -25 -16 -23 Q-28 -20 -32 -8 M30 -11 L27 -29 L17 -23 Q26 -22 30 -11Z', SHADE);
      line(c, 'M-30 -11 Q-24 -17 -17 -17 M19 -17 Q26 -16 29 -12', SHADE, 2);
      return;
    }
    paint(c, 'M-26 -12 Q-28 -30 -23 -26 L-15 -20 Q-21 -19 -26 -12Z', '#ff9c8b', '#a35450', 1.3);
    paint(c, 'M18 -21 Q25 -28 26 -25 L27 -15 Q23 -19 18 -21Z', '#ff9c8b', '#a35450', 1.3);
    fill(c, 'M-25 -12 L-21 -19 L-21 -16 L-17 -18 L-19 -14Z', GLINT);
  }
  function eye(c, x, y, state, far, dark, blue) {
    sprite(c, x, y);
    if (far) c.scale(.88, .97);
    if (state !== 'open') {
      line(c, state === 'blink' ? 'M-4 1 Q0 3 4 1' : 'M-4 1 Q0 -5 4 1', dark ? MILK : NIGHT, 2.6);
    } else {
      if (dark) oval(c, 0, 0, 5, 6.2, blue ? '#a3efef' : '#ffda80');
      oval(c, .25, .2, 3.85, 5.15, '#291d24');
      oval(c, -.8, -2.1, 1.35, 1.45, WHITE);
      oval(c, 1.5, 2.3, .78, .8, '#bd9781');
    }
    c.restore();
  }
  function face(c, p, state, open, accessory) {
    const dark = p.pattern === 'tux' || p.pattern === 'night' || p.pattern === 'point';
    const patch = p.pattern === 'calico' || p.pattern === 'patch';
    const blue = p.pattern === 'point';
    const lightLines = dark ? '#ffe4ba' : '#704338';
    oval(c, -15, 10.4, 5.4, 3.3, dark || patch ? '#ed8b86' : '#ff9d86', null, 0, .14);
    oval(c, 27.8, 9.8, 4.2, 2.9, dark ? '#ed8b86' : '#ff9d86', null, 0, -.18);
    line(c, 'M-17 10 L-16 9 M-14 11 L-13 10 M27 10 L28 9', '#ffd6bc', 1.25);
    line(c, 'M-25 8 L-38 6 M-25 13 L-36 15', dark || patch ? '#fff2d4' : lightLines, 1.7);
    line(c, 'M32 8 L39 6 M32 12 L38 14', lightLines, 1.55);
    const brow = 'M-10 -6 Q-7 -8 -4 -7 M18 -7 Q21 -8 23 -6';
    if (dark) line(c, brow, '#f3c380', 2);
    if (blue || p.pattern === 'night') oval(c, 10, 13, 11.5, 7.2, p.bib);
    eye(c, -6.6, 3.4, state, false, dark || patch, blue);
    eye(c, 21.1, 3.1, state, true, dark, blue);
    if (open) {
      paint(c, 'M4 12 Q9 14 15 12 Q14 20 10 20 Q5 20 4 12Z', '#8d4041', INK, 1.8);
      oval(c, 9.5, 17, 3.25, 1.8, '#ff9485');
    }
    line(c, 'M2.5 12 Q6 15.6 9.5 11 Q13 15 16 11.7', INK, 1.95);
    fill(c, 'M6.3 8.6 Q6 7 9.5 7 Q13 7 12.8 8.6 Q9.5 14 6.3 8.6', '#683738');
    if (accessory === 'specs') {
      line(c, 'M2 4 Q7 0 12.5 4 M-16 2 L-25 -1 M29 2 L32 1', INK, 1.85);
      for (const [x, rx] of [[-6.8,9.6],[21,8.4]]) {
        oval(c, x, 3.5, rx, 9.4, 'rgba(244,255,255,.06)', '#543332', 2);
        line(c, x < 0 ? 'M-14 0 L-11 -3' : 'M15 0 L17 -2.5', WHITE, 1.5);
      }
    }
  }
  function toque(c) {
    paint(c, 'M-20 -29 C-38 -27 -35 -49 -22 -47 C-19 -59 -2 -58 2 -51 C13 -58 24 -50 22 -43 C36 -42 31 -25 19 -28 L18 -19 Q1 -15 -19 -20Z', WHITE);
    fill(c, 'M-30 -36 Q-23 -31 -18 -36 Q-14 -31 -9 -34 Q-8 -31 -12 -29 L-19 -29 Q-29 -29 -30 -36 M12 -31 Q21 -32 21 -39 Q25 -36 29 -39 Q29 -28 18 -29Z', '#efdfc8');
    line(c, 'M-13 -30 Q-16 -34 -14 -39 M-4 -30 L-5 -37 M9 -30 Q12 -33 11 -38 M19 -29 L20 -35', '#dabba3', 1.7);
    paint(c, 'M-21 -29 Q1 -32 20 -28 L19 -18 Q-2 -21 -20 -18Z', '#fff4dc', INK, 2.2);
    line(c, 'M-17 -26 Q-5 -28 12 -26', WHITE, 2.8);
    line(c, 'M-17 -22 Q0 -24 16 -21', '#e9c6a7', 1.5);
  }
  function hat(c, p, accessory, back) {
    switch (accessory) {
      case 'chef':
        sprite(c, -2, 0, -.09); toque(c); c.restore();
        break;
      case 'ribbon':
        sprite(c, -19, -21, -.45); bow(c, p.trim); c.restore();
        break;
      case 'flower':
        sprite(c, -20, -18);
        for (let i = 0; i < 5; i++) {
          c.rotate(PI * .4);
          oval(c, 0, -5.1, 3.9, 5, WHITE, INK, 1.4);
        }
        oval(c, 0, 0, 4, 4, '#ffbf3f', INK, 1.45);
        c.restore();
        break;
      case 'beret':
        sprite(c, -4, -25, -.26);
        line(c, 'M-4 -8 Q-3 -12 -6 -14', INK, 4.5);
        paint(c, 'M-21 1 C-23 -8 -12 -11 0 -10 C21 -9 24 -1 20 4 Q13 10 -12 8 Q-21 7 -21 1Z', p.trim);
        fill(c, 'M-18 2 Q-9 7 20 0 Q21 8 -7 7 Q-17 7 -18 2Z', SHADE);
        line(c, 'M-14 -4 Q-11 -6 -6 -6', GLINT, 2.8);
        c.restore();
        break;
      case 'galera':
        sprite(c, -6, -25, -.2);
        paint(c, 'M-10 -1 L-11 -16 Q0 -19 11 -16 L10 -1Z', p.trim);
        fill(c, 'M-10 -6 Q0 -3 10 -6 L10 -1 H-10Z', '#ffd458');
        paint(c, 'M-18 0 Q0 -5 18 0 Q17 5 0 5 Q-17 5 -18 0Z', p.trim);
        line(c, 'M-6 -13 L-6 -7', GLINT, 2.2);
        c.restore();
        break;
    }
  }
  function portrait(c, p, back, accessory, state, open) {
    fill(c, headShape, p.fur);
    c.save();
    c.clip(path(headShape));
    markings(c, p, back);
    fill(c, 'M-35 -3 Q-40 25 -9 28 Q31 34 36 12 V34 H-38Z', SHADE);
    fill(c, 'M-36 6 Q-29 25 -9 24 C19 26 36 20 32 -5 Q48 32 9 32 Q-35 34 -36 6', SHADE);
    fill(c, 'M-32 8 Q-33 -7 -23 -15 Q-28 -4 -32 8 M-17 -19 Q-2 -28 13 -21 Q-2 -22 -17 -19', GLINT);
    c.restore();
    line(c, headShape, INK, 2.55);
    ears(c, p, back);
    if (!back) face(c, p, state, open, accessory);
    else line(c, 'M34 7 L40 5 M34 11 L39 13', INK, 1.55);
    hat(c, p, accessory, back);
  }

  // Una sola textura por expresión. El cuerpo, las patas y la utilería se mueven por separado.
  const portraits = new Map();
  function drawHead(c, p, back, accessory, state, open) {
    if (skin) return skin(c, back ? 'nuca' : open && skin.happy ? 'feliz' : state === 'open' ? 'cabeza' : 'guino');
    const doc = c.canvas?.ownerDocument;
    if (!doc) return portrait(c, p, back, accessory, state, open);
    const key = cast.indexOf(p) + accessory + (back ? 'back' : state + Number(open));
    let canvas = portraits.get(key);
    if (!canvas) {
      if (portraits.size >= 48) portraits.delete(portraits.keys().next().value);
      canvas = doc.createElement('canvas');
      canvas.width = 220;
      canvas.height = 230;
      const layer = canvas.getContext('2d');
      layer.lineJoin = layer.lineCap = 'round';
      layer.setTransform(2.5, 0, 0, 2.5, 110, 150);
      portrait(layer, p, back, accessory, state, open);
      portraits.set(key, canvas);
    }
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'medium';
    c.drawImage(canvas, -44, -60, 88, 92);
  }

  // Movimiento de las extremidades y utilería
  function arm(c, p, chef, waiter, x, y, side, raised) {
    const shoulderX = side * 15, shoulderY = -28;
    const dx = x - shoulderX, dy = y - shoulderY;
    const length = Math.sqrt(dx * dx + dy * dy);
    if (skin) {
      sprite(c, shoulderX, shoulderY, Math.atan2(dy, dx) - PI / 2);
      skin(c, 'brazo');
      c.restore();
      return;
    }
    const cloth = chef || waiter ? WHITE : p.coat;
    const fur = p.pattern === 'point' ? p.mark : p.bib;
    sprite(c, shoulderX, shoulderY, Math.atan2(dy, dx));
    c.beginPath(); c.moveTo(0, 0); c.lineTo(length, 0);
    c.strokeStyle = INK; c.lineWidth = 15; c.stroke();
    c.strokeStyle = cloth; c.lineWidth = 11; c.stroke();
    c.beginPath(); c.moveTo(1, 4); c.lineTo(length - 1, 4);
    c.strokeStyle = SHADE; c.lineWidth = 2.8; c.stroke();
    c.restore();
    sprite(c, x, y, side * .35);
    oval(c, 0, 0, 7.3, raised ? 8.5 : 6.6, fur, INK, 2);
    if (raised) {
      oval(c, 0, 2, 3.2, 2.6, '#ea8c80');
      for (const i of [-1, 0, 1]) oval(c, i * 3.2, i === 0 ? -4 : -2.7, 1.25, 1.52, '#ea8c80');
    } else {
      line(c, 'M-3 3 L-3 5 M1 3 L1 5', SHADE, 1.45);
    }
    c.restore();
  }
  function tray(c) {
    if (skin) return skin(c, 'bandeja');
    oval(c, 0, 0, 29, 7.5, '#a2c4ce', INK, 2.1);
    oval(c, 0, -2, 28.5, 6.4, WHITE, INK, 1.8);
    oval(c, 0, -24, 4.2, 3.7, '#ffc94c', INK, 1.9);
    paint(c, 'M-22 -3 Q-19 -22 0 -22 Q18 -22 22 -3 Q20 4 -1 3 Q-22 3 -22 -3Z', '#c8e0e4');
    fill(c, 'M6 -20 Q18 -17 20 -3 Q15 4 -19 -1 Q14 -2 6 -20Z', '#88a9bd');
    line(c, 'M-15 -7 Q-12 -15 -5 -16', WHITE, 3.6);
    line(c, 'M-18 -2 Q-8 1 10 -1', GLINT, 1.6);
  }
  function spoon(c, wood) {
    if (skin) return skin(c, wood ? 'cuchara' : 'cubierto');
    const color = wood ? '#d18a48' : '#a8cbd2';
    line(c, 'M0 5 V-20', INK, 7.2);
    line(c, 'M0 5 V-20', color, 3.3);
    oval(c, 0, -24, 6.4, 8.6, color, INK, 2);
    oval(c, 0, -24.3, 3.3, 5.8, wood ? '#995632' : WHITE);
    if (wood) line(c, 'M-3 -29 Q-1 -31 1 -30', GLINT, 1.4);
  }
  // El brazo ilustrado no se estira: la mano derecha queda a su alcance.
  function within(x, y) {
    const reach = armLength / Math.hypot(x - 15, y + 28);
    return [15 + (x - 15) * reach, -28 + (y + 28) * reach];
  }
  function cat(c, x, y, options = {}) {
    const {
      variant = 0, role = 'guest', facing = 1, back = false,
      action = 'idle', time = 0, scale = 1
    } = options;
    const p = cast[((variant | 0) % cast.length + cast.length) % cast.length];
    const chef = role === 'chef', waiter = role === 'waiter';
    const running = action === 'walk' || action === 'carry', seated = action === 'sit' || action === 'eat';
    const happy = action === 'cheer', eating = action === 'eat', cooking = action === 'cook', carry = action === 'carry';
    const actor = chef ? !back && 'coco' : waiter ? crew[variant] : 'cliente-' + guests[cast.indexOf(p)];
    skin = actor ? window.MigaSprites?.puppet?.(actor) : null;
    const t = time + variant * 1.73;
    const stride = running ? sin(t * 11) : 0;
    const lift = running ? cos(t * 11) : 0;
    const jump = happy ? max(0, sin(t * 8)) : 0;
    const bite = eating ? max(0, cos(t * 4.3)) : 0;
    const stir = cooking ? sin(t * 6.8) : 0;
    const float = -.72 * sin(t * 3.1) - lift * lift * 2.55;
    const blink = ((t + 1.4 + .13 * sin(t)) % 3.9) < .13;
    const state = happy || bite > .64 ? 'smile' : blink ? 'blink' : 'open';
    const accessory = chef ? 'chef' : waiter ? '' : p.hat;
    const offX = .9 * stride + 2 * bite + stir;
    const offY = float + 4.5 * bite + 1.3 * stir;
    const turn = .026 * sin(t * 2.05) + .055 * stride + .09 * bite + .064 * stir;
    sprite(c, x, y - 7 * jump * scale, 0, facing < 0);
    c.scale(scale, scale);
    c.lineCap = c.lineJoin = 'round';
    if (!back) tail(c, p, t, running, happy);
    feet(c, p, stride, lift, seated, back);
    c.translate(0, float * .52);
    const hands = () => {
      if (happy) {
        arm(c, p, chef, waiter, -31, -44 - jump * 5, -1, !back);
        arm(c, p, chef, waiter, 32, -45 - jump * 5, 1, !back);
        return;
      }
      arm(c, p, chef, waiter, seated ? -11 : -19 + stride * 8, seated ? -23 : -16 - stride * stride * 4, -1);
      let handX = 19 - stride * 7, handY = -17 - stride * stride * 4;
      if (carry) {
        // El brazo ilustrado no se estira: la bandeja se acerca a la mano.
        handX = skin ? 29.5 : 36;
        handY = -25 + stride;
      } else if (cooking) {
        handX = 33 + 7 * stir;
        handY = -22 - 4 * cos(t * 6.8);
        if (skin) [handX, handY] = within(handX, handY);
        sprite(c, handX, handY, .55 + .23 * stir);
        spoon(c, true);
        c.restore();
      } else if (eating) {
        handX = 27 - 4 * bite;
        handY = -18 - bite * 13;
        if (skin) [handX, handY] = within(handX, handY);
        if (!back) {
          sprite(c, handX, handY, -.2 - bite * .32);
          c.scale(.78, .78);
          spoon(c, false);
          c.restore();
        }
      } else if (seated) {
        handX = 22;
        handY = -23;
      }
      arm(c, p, chef, waiter, handX, handY, 1);
      if (carry) {
        sprite(c, skin ? 45 : 51, handY - 10);
        tray(c);
        c.restore();
      }
    };
    if (back) hands();
    body(c, p, chef, waiter, back, seated);
    collar(c, p, chef, waiter, back);
    if (back) tail(c, p, t, running, happy);
    else if (!happy && !eating) hands();
    sprite(c, offX, -64 + offY - .52 * float, turn);
    drawHead(c, p, back, accessory, state, happy || bite > .73);
    c.restore();
    if (!back && (happy || eating)) hands();
    c.restore();
  }
  window.drawCat = cat;
})();
