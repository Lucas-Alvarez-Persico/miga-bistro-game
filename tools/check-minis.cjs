// node tools/check-minis.cjs
// Prueba en un navegador real, sin cargar ni alterar partidas del juego.
// Requiere playwright-core y Chrome, Edge o un ejecutable en MIGA_CHROME.
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const { chromium } = require(require.resolve('playwright-core', {
  paths: [root, path.join(root, '.work')]
}));

async function openBrowser() {
  if (process.env.MIGA_CHROME) return chromium.launch({ executablePath: process.env.MIGA_CHROME });
  for (const channel of ['chrome', 'msedge']) {
    try { return await chromium.launch({ channel }); } catch { /* Probar el siguiente navegador. */ }
  }
  return chromium.launch();
}

async function run(page) {
  const keys = ['medialunas', 'tostado', 'cafe', 'flan', 'empanadas', 'noquis', 'milanesa', 'torta'];
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.setContent('<meta name="viewport" content="width=device-width"><div id="pages"></div>');
  await page.addStyleTag({ path: path.join(root, 'src/kitchen/minigames.css') });
  for (const script of ['generated/content.js', 'src/art/dishes.js', 'src/art/sprites.js', 'src/kitchen/minigames.js']) {
    await page.addScriptTag({ path: path.join(root, script) });
  }
  // Avance determinista del reloj de los retos. Los eventos de mouse, teclado
  // y pantalla táctil siguen pasando por el motor real del navegador.
  await page.evaluate(keys => {
    window.Miga = { menu: keys.map(k => [k]) };
    window.sounds = [];
    window.MigaAudio = { play: sound => window.sounds.push(sound) };
    window.openGame = i => {
      window.results = [];
      const panel = document.getElementById('pages');
      MigaMinis.start(panel, keys[i], i, r => window.results.push(r));
    };
    Math.random = () => .5;
    const queue = new Map();
    let tick = 0, id = 0;
    performance.now = () => tick;
    window.requestAnimationFrame = cb => { queue.set(++id, cb); return id; };
    window.cancelAnimationFrame = n => queue.delete(n);
    window.advance = t => {
      while (t > 0) {
        const ms = Math.min(t, 60);
        tick += ms;
        t -= ms;
        for (const [i, cb] of [...queue]) { queue.delete(i); cb(tick); }
      }
    };
    window.queueSize = () => queue.size;
  }, keys);

  const step = ms => page.evaluate(t => advance(t), ms);
  const go = i => page.evaluate(i => openGame(i), i);
  const results = () => page.evaluate(() => [window.results, queueSize()]);
  const press = k => page.keyboard.press(k);
  const button = async i => {
    const r = await page.locator('.mg-controls button').nth(i).boundingBox();
    return [r.x + r.width * .5, r.y + r.height * .5];
  };
  const point = async (x, y) => {
    const r = await page.locator('.mg-board').boundingBox();
    return [r.x + x * r.width / 400, r.y + y * r.height / 236];
  };

  const controls = {
    async medialunas(n, good) {
      await page.mouse.move(...await point(64, 115));
      await page.mouse.down();
      await page.mouse.move(...await point(good ? [175, 305, 240][n] : 130, 115));
      await page.mouse.up();
    },
    async tostado(n, good) {
      const choices = good ? [0, 1, 2, 1].slice(0, 2 + n) : [2];
      for (const j of choices) await page.touchscreen.tap(...await button(j));
    },
    async cafe(n, good) {
      await page.mouse.move(...await button(0));
      await page.mouse.down();
      await step(good ? [1300, 1800, 1280][n] : 130);
      await page.mouse.up();
    },
    async flan(n, good) {
      for (let k = 0; k < 2 + n; k++) await press(good ? '2' : '1');
    },
    async empanadas(n, good) {
      await step(4000);
      const taps = good ? [[66,137], [334,137], [143,76], [257,76]].slice(0, n + 2) : [[143,76]];
      for (const [x, y] of taps) await page.touchscreen.tap(...await point(x, y));
    },
    async noquis(n, good) {
      await page.touchscreen.tap(...await button(0));
      if (!good) return step([3400, 4120, 4900][n]);
      for (let k = 0; k <= n; k++) {
        const a = Math.PI + k * Math.PI * 2 / (n + 1);
        await page.touchscreen.tap(...await point(200 + 107 * Math.sin(a), 102 + 49 * Math.cos(a)));
      }
    },
    async milanesa(n, good) {
      await page.mouse.move(...await point(110, 80));
      await page.mouse.down();
      if (good) {
        for (const [x, y] of [[275,60], [323,95], [280,124], [114,142], [66,116]]) {
          await page.mouse.move(...await point(x, y));
        }
      } else await step([5600, 4950, 4300][n]);
      await page.mouse.up();
    },
    async torta(n, good) {
      if (good) await step([970, 480, 950][n]);
      await press('Space');
      await step(300);
    }
  };

  for (const [i, key] of keys.entries()) {
    for (const hits of [0, 1, 2, 3]) {
      await go(i);
      for (let n = 0; n < 3; n++) {
        const good = n < hits;
        await controls[key](n, good);
        const status = await page.locator('.mg-status').evaluate(el => [el.dataset.result, el.textContent]);
        assert.equal(status[0], good ? 'ok' : 'miss', JSON.stringify({ key, n, good, status, errors }));
        await step(900);
      }
      await step(1500);
      assert.deepEqual(await results(), [[hits], 0], 'Un único resultado y ningún cuadro pendiente');
    }
    console.log(key, 'OK');
  }

  // Cambiar de minijuego y cerrar en medio de la devolución final.
  await go(1);
  await go(3);
  for (let n = 0; n < 3; n++) {
    await controls.flan(n, true);
    if (n < 2) await step(900);
  }
  await page.evaluate(() => MigaMinis.stop());
  await step(5000);
  assert.deepEqual(await results(), [[], 0]);
  assert.deepEqual(errors, []);
  const sounds = await page.evaluate(() => window.sounds);
  for (const cue of ['combo', 'error', 'tap', 'pop']) assert.ok(sounds.includes(cue));
  console.log('96 rondas, sonidos y cancelación OK');
}

(async () => {
  const browser = await openBrowser();
  try {
    const page = await browser.newPage({ viewport: { width: 355, height: 719 }, hasTouch: true, offline: true });
    await run(page);
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });

