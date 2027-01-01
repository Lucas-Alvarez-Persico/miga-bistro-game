'use strict';
// Ejecutar con node tools/pace.cjs [--semillas] [--detalle].
// No usa tiempo real ni modifica una partida.
const assert = require('node:assert/strict');
require('../src/core/balance.js');
require('../src/core/model.js');
const { Game, fresh, parseSave } = globalThis.Miga;
const { menu, levels, dishCap, dishMultiplier, dishCost } = globalThis.MigaBalance;
const I = globalThis.MigaInventory;
const { items } = I;
const L = globalThis.MigaLayout;

// Mismas tiradas de recetas y propinas en cada ejecución.
function rng(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32);
}
function duration(seconds) {
  if (seconds === undefined) return '—';
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, Math.floor(seconds % 60)]
    .map(n => String(n).padStart(2, '0')).join(':');
}
function tap(game) {
  const bill = game.seats.find(a => a.phase === 'bill');
  if (bill) return game.tap(bill);
  const tip = game.seats.find(a => a.tip > 0);
  if (tip) return game.collect(tip);
  const waiting = game.seats.find(a => a.phase === 'ready' && !game.s.waiter) || game.seats.find(a => a.phase === 'order');
  if (waiting) return game.tap(waiting);
  const orders = game.seats.filter(a => ['cook', 'eat', 'carry'].includes(a.phase));
  orders.sort((a, b) => Number(a.helped) - Number(b.helped) || Number(a.phase === 'eat') - Number(b.phase === 'eat'));
  if (orders.length) game.tap(orders[0]);
}

// Un plano de referencia para todos los perfiles. Cada nivel suma una mesa
// con su silla hasta llegar a ocho. Reservamos pasillos antes de decorar.
const additions = [[6,4,3], [3,3,1], [7,2,3], [7,5,3], [4,6,2], [9,0,1]].map(([u,v,r], i) => {
  const table = {...L.make('table', u, v), n:i + 2};
  const chair = L.step(table, (r + 2) % 4);
  return [table, L.make('chair', chair.u, chair.v, r)];
});
const finalPlan = L.plan([...fresh().layout, ...additions.flat()]);
assert.ok(!finalPlan.error && !finalPlan.problems.length, 'Revisá el plano de referencia');
const passages = new Set([...finalPlan.solids.keys(), L.key(finalPlan.pickup)]);
for (const seat of finalPlan.live) {
  for (const [u,v] of [...seat.path, ...seat.guestPath.slice(1)]) {
    passages.add(L.key({u:Math.floor(u), v:Math.floor(v)}));
  }
}
const decor = [...items.values()].filter(i => i.kind !== 'furniture' && i.price > 0)
  .sort((a, b) => a.price - b.price);
const bounds = L.size(L.sides.join(''));
const cells = [];
for (let u = 0; u < bounds.U; u++) for (let v = 0; v < bounds.V; v++) cells.push({u,v});

function nextDecor(game) {
  const {s} = game, fame = I.fame(s), luck = I.luck(s.stock);
  // La pieza más barata que hoy suma fama o mejora la suerte.
  return decor.find(i => {
    if (i.level > game.level || s.stock[i.id]) return false;
    if (MigaBalance.luck[i.id]) return MigaBalance.luck[i.id] > luck;
    const next = i.kind === 'finish' ? {...s, [i.id.slice(0,-1)]: Number(i.id.slice(-1))}
      : {...s, layout:[...s.layout, {k:i.id}]};
    return I.fame(next) > fame;
  });
}

function place(game, item) {
  // Los gatitos de la suerte van solos a la barra.
  if (L.lucky(item.id)) return game.purchase(item.id);
  const draft = {...game.s};
  if (item.kind === 'finish') {
    draft[item.id.slice(0,-1)] = Number(item.id.slice(-1));
  } else {
    const layer = item.rug ? game.plan.mats : game.plan.solids;
    const free = cells.find(p => L.inside(p, draft.land) && !layer.has(L.key(p)) &&
      (item.rug || !passages.has(L.key(p))));
    if (!free) return false;
    draft.layout = [...draft.layout, L.make(item.id, free.u, free.v)];
  }
  assert.ok(game.purchase(item.id), 'Compra rechazada de ' + item.id);
  assert.ok(game.remodel(draft), 'No se pudo colocar ' + item.id);
  return true;
}

// En cada visita se reinvierte en las mejoras más baratas, con preferencia
// por las recetas nuevas. El presupuesto final se reserva para la estrella.
function shop(game) {
  const s = game.s;
  for (;;) {
    while (game.job()?.ready) game.claim();
    const saving = game.level === levels.length;
    const options = [];
    // Al abrirse una contratación, se ahorra para pagarla antes que nada.
    const hire = MigaBalance.hires.find(key => !s[key] && game.required(key) <= game.level);
    if (hire) {
      if (!game.buy(hire)) break;
      continue;
    }
    function offer(cost, buy, priority = 1) {
      if (cost !== null && cost <= s.cash) options.push({weight:cost * priority, buy});
    }
    menu.forEach((_, i) => {
      if ((!saving || !s.recipes[i]) && game.required('dish', i) <= game.level) {
        offer(game.cost('dish', i), () => game.buy('dish', i), s.recipes[i] ? 1 : .5);
      }
    });
    if (!saving) {
      for (const key of ['help','plots','jar','run','cook','dough','oven','coffee']) {
        if (!game.missing(key) && game.required(key) <= game.level) offer(game.cost(key), () => game.buy(key));
      }
      const pair = additions[s.stock.table - 2];
      if (pair && s.stock.table < game.level + 1) {
        offer(items.get('table').price + items.get('chair').price, () =>
          game.purchase('table') && game.purchase('chair') &&
          game.remodel({...s, layout:[...s.layout, ...(s.land.includes('n') ? L.extend(pair, 'n') : pair)]}));
      }
      const item = nextDecor(game);
      if (item) offer(item.price, () => place(game, item));
    }
    const purchases = options.sort((a,b) => a.weight - b.weight);
    if (!purchases.some(option => option.buy())) break;
    assert.equal(game.plan.problems.length, 0, 'Una compra bloqueó una mesa');
  }
  const choice = s.recipes[game.demand] ? game.demand : game.available().sort((a,b) =>
    menu[b][1] * dishMultiplier(s.recipes[b]) - menu[a][1] * dishMultiplier(s.recipes[a]))[0];
  if (s.featured !== choice) assert.ok(game.feature(choice));
}

function simulate(profile, seed) {
  Math.random = rng(seed);
  const arrivals = {}, checkpoints = [], hired = {};
  let atTen, firstStar;
  const game = new Game(fresh(), (event, payload) => {
    if (event === 'level') {
      arrivals[payload.level] = Math.round(game.t);
      const s = game.s;
      checkpoints.push({Tiempo:duration(Math.round(game.t)), Nivel:payload.level, Clientes:game.xp, Fama:game.fame, Llegadas:+game.arrivals.toFixed(2),
        Mesas:game.seats.length, Terrenos:s.plots, Objetos:s.layout.length,
        Mejoras:s.recipes.join('/'), Ventas:s.served, Ganancias:s.earned});
    }
  });
  for (let sec = 0; sec < 24 * 3600; sec++) {
    // El perfil automático atiende hasta completar el equipo y después no toca más.
    const pace = game.auto ? profile.tap : profile.tap || 2;
    if (pace && sec % pace === 0) {
      tap(game);
      game.rush();
    }
    if (sec % (game.auto ? profile.shop : Math.min(30, profile.shop)) === 0) shop(game);
    for (const key of MigaBalance.hires) if (game.s[key]) hired[key] ??= sec;
    if (sec === 600) atTen = [game.level, game.available().length, game.seats.length];
    if (game.canMove) {
      firstStar = sec;
      break;
    }
    for (let i = 0; i < 10; i++) game.tick(.1);
  }
  assert.ok(parseSave(JSON.stringify(game.s)), 'La simulación produjo una partida inválida');
  assert.ok(firstStar, 'Sin estrella en 24 h. Revisá las rutas, la economía y el espacio para decorar. Nivel ' +
    game.level + ', clientes ' + game.xp + ', monedas ' + game.s.cash);
  assert.ok(firstStar > 600 && atTen[0] < levels.length, 'Se alcanza el final en diez minutos o menos');
  const row = {
    Semilla: seed,
    Perfil: profile.name,
    'Mozo/chef/cajera': MigaBalance.hires.map(key => duration(hired[key])).join(' '),
    '10 min (nivel/platos de carta/mesas)': atTen.join('/'),
    ...Object.fromEntries(Object.entries(arrivals).map(([level, time]) => ['Nv. ' + level, duration(time)])),
    'Primera estrella': duration(firstStar)
  };
  if (process.argv.includes('--detalle')) {
    const { cash, earned, served, recipes, cook, run, stock, plots, help, jar } = game.s;
    console.log(profile.name, { cash, earned, served, recipes, cook, run, tables:stock.table, plots, help, jar });
    console.table(checkpoints);
  }
  return row;
}

for (let i = 0; i < menu.length; i++) {
  for (let n = 2; n < dishCap; n++) {
    assert.ok(dishCost(i, n) > dishCost(i, n - 1));
    assert.ok(dishMultiplier(n) > dishMultiplier(n - 1));
  }
  assert.equal(dishCost(i, dishCap), null);
}
const profiles = [
  { name: 'Activo', tap: 1, shop: 30 },
  { name: 'Casual', tap: 5, shop: 90 },
  { name: 'Automático', tap: 0, shop: 300 }
];
const random = Math.random;
const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { setItem() {} } });
try {
  console.log('Duración de juego continuo (hh:mm:ss). Los perfiles activo y casual tocan cada 1 y 5 segundos.');
  console.log('Cada 30, 90 o 300 segundos se compra, decora y ajusta la especialidad. Sin minijuegos ni ingresos por ausencia.');
  const seeds = process.argv.includes('--semillas') ? [42, 1, 99, 1000, 2026] : [42];
  console.table(seeds.flatMap(seed => profiles.map(p => simulate(p, seed))));
} finally {
  Math.random = random;
  if (storage) Object.defineProperty(globalThis, 'localStorage', storage);
  else delete globalThis.localStorage;
}
