'use strict';

const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
require('../src/core/model.js');

const { Game, menu, levels, upgrades, themes, errands } = globalThis.Miga;
// Partida nueva con el equipo ya contratado. La etapa manual tiene sus propias pruebas.
const fresh = () => ({ ...Miga.fresh(), waiter: 1, chef: 1, cashier: 1 });
const sum = values => values.reduce((total, value) => total + value, 0);

// Cada partida usa un almacenamiento nuevo, incluso si Node trae localStorage.
beforeEach(t => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, String(value)),
    },
  });
  localStorage.setItem(Miga.key, JSON.stringify(fresh()));
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
});

// Simula el paso del tiempo sin esperar en tiempo real ni fijar la duración
// exacta de las animaciones. El límite detecta un servicio que dejó de avanzar.
function until(game, condition, seconds = 120, act) {
  for (let i = 0; i < seconds * 10; i++) {
    if (condition()) return;
    act?.();
    game.tick(0.1);
  }
  assert.ok(condition(), 'Se agotó el tiempo de simulación');
}

test('Tocar un pedido acelera la cocina y evita contar dos veces el mismo toque', () => {
  const game = new Game();
  const cooking = () => game.seats.find(a => a.phase === 'cook');
  until(game, cooking);
  const seat = cooking();
  const { timer } = seat;
  const { touch } = game.s;
  assert.ok(game.tap(seat));
  assert.ok(seat.timer < timer);
  assert.equal(game.tap(seat), false);
  assert.equal(game.s.touch, touch + 1);
});

test('Al adelantar una entrega, el mozo termina el viaje y la mesa paga una sola vez', () => {
  const payments = [];
  const game = new Game(fresh(), (event, data) => {
    if (event === 'pay') payments.push(data.a.ticket);
  });
  const carrying = () => game.staff.find(w => w.job);
  until(game, carrying);
  const waiter = carrying();
  const seat = waiter.job;
  const { ticket } = seat;
  assert.ok(game.tap(seat));
  assert.equal(waiter.job, seat);
  assert.equal(seat.phase, 'carry');
  assert.equal(seat.express, true);
  until(game, () => seat.phase === 'eat');
  assert.equal(waiter.job, null);
  until(game, () => seat.ticket !== ticket);
  assert.equal(payments.filter(p => p === ticket).length, 1);
  assert.ok(seat.tip > 0);
});

test('La primera misión entrega su recompensa al completarla', () => {
  const job = errands.findIndex(([, key]) => key === 'served');
  const game = new Game({ ...fresh(), job });
  const initial = game.s.cash;
  game.claim();
  assert.equal(game.s.cash, initial);
  assert.equal(game.s.job, job);

  until(game, () => game.job().ready, 120, () => {
    for (const seat of game.seats) game.tap(seat);
  });
  const { prize, count, need } = game.job();
  assert.equal(count, need);
  const cash = game.s.cash;
  game.claim();
  assert.equal(game.s.cash, cash + prize);
  assert.equal(game.s.job, job + 1);
  assert.equal(new Game().s.job, game.s.job);
});

test('Se puede ahorrar con el servicio automático y comprar una mejora al reunir el precio', () => {
  const game = new Game({ ...fresh(), cash: 0 });
  const dish = game.available()[0];
  const price = game.price(dish);
  const cost = game.cost('dish', dish);
  const level = game.s.recipes[dish];
  assert.equal(game.buy('dish', dish), false);
  assert.equal(game.s.cash, 0);
  assert.equal(game.s.recipes[dish], level);

  until(game, () => game.s.cash >= cost, 300);
  const saved = game.s.cash;
  assert.ok(game.buy('dish', dish));
  assert.equal(game.s.cash, saved - cost);
  assert.equal(game.s.recipes[dish], level + 1);
  assert.ok(game.price(dish) > price);
  assert.equal(new Game().s.cash, game.s.cash);
});

test('El dinero no saltea los niveles ni permite comprar más allá del máximo', () => {
  const cash = 1_000_000_000;
  const start = new Game({ ...fresh(), cash });
  const locked = menu.findIndex((_, i) => start.required('dish', i) > start.level);
  assert.ok(locked >= 0);
  assert.equal(start.buy('dish', locked), false);
  assert.equal(start.s.cash, cash);

  const game = new Game({ ...fresh(), cash, xp: levels.at(-1) });
  const seats = game.seats.length;
  const staff = game.staff.length;
  for (const key of [...Object.keys(upgrades), 'dish']) {
    let purchases = 0;
    while (game.cost(key, 0) !== null) {
      assert.ok(++purchases < 100, 'Falta un límite de compra para ' + key);
      assert.ok(game.buy(key, 0));
    }
    const balance = game.s.cash;
    assert.equal(game.buy(key, 0), false);
    assert.equal(game.s.cash, balance);
  }
  assert.equal(game.seats.length, seats);
  assert.equal(game.staff.length, staff + game.s.help);
});

test('Al recargar, las propinas pendientes se conservan y las cobradas no reaparecen', () => {
  const game = new Game();
  for (const seat of game.seats) game.collect(seat);
  assert.ok(game.save());
  const resumed = new Game();
  assert.ok(resumed.seats.every(a => a.tip === 0));

  const seat = resumed.seats.find(a => a.phase === 'eat' || a.phase === 'cook');
  assert.ok(resumed.tap(seat));
  until(resumed, () => seat.tip > 0);
  const pending = resumed.seats.map(a => a.tip);
  assert.ok(resumed.save());
  const loaded = new Game();
  assert.deepEqual(loaded.seats.map(a => a.tip), pending);
  const target = loaded.seats[seat.i];
  const cash = loaded.s.cash;
  assert.ok(loaded.collect(target));
  assert.equal(loaded.s.cash, cash + pending[seat.i]);
  assert.equal(loaded.collect(target), false);
  assert.ok(loaded.save());
  const final = new Game();
  assert.equal(final.seats[seat.i].tip, 0);
  assert.equal(final.s.cash, loaded.s.cash);
});

test('La hora pico requiere carga y su bonificación expira', () => {
  const game = new Game();
  const dish = game.available()[0];
  const price = game.price(dish);
  assert.equal(game.rush(), false);
  game.charge(100);
  assert.ok(game.rush());
  assert.ok(game.price(dish) > price);
  assert.equal(game.rush(), false);
  until(game, () => game.s.fever === 0);
  assert.equal(game.price(dish), price);
});

test('Una práctica perfecta mejora el plato destacado y solo paga una vez por ronda', () => {
  const game = new Game({ ...fresh(), served: levels.at(-1) });
  const { featured, cash } = game.s;
  const price = game.price(featured);
  const reward = game.finishPractice(3);
  assert.ok(reward > 0);
  assert.equal(game.s.cash, cash + reward);
  assert.ok(game.price(featured) > price);
  const resumed = new Game();
  assert.equal(resumed.price(featured), game.price(featured));
  resumed.finishPractice(3);
  assert.equal(resumed.s.cash, cash + reward);
  until(resumed, () => resumed.s.practice[featured] === 0);
  assert.ok(resumed.finishPractice(1) > 0);
});

test('Al volver tras cuatro horas se aplica el tope sin extender la hora pico ni duplicar el pago', () => {
  const game = new Game();
  until(game, () => game.s.served > 0);
  game.charge(100);
  assert.ok(game.rush());
  const saved = { ...game.s };
  const hour = 60 * 60 * 1000;
  const normal = new Game({ ...saved, fever: 0, savedAt: Date.now() - 4 * hour });
  const overnight = new Game({ ...saved, savedAt: Date.now() - 12 * hour });
  const returned = new Game({ ...saved, savedAt: Date.now() - 4 * hour });
  assert.ok(returned.offline > 0);
  assert.equal(returned.s.fever, 0);
  assert.equal(returned.offline, normal.offline);
  assert.equal(returned.offline, overnight.offline);
  assert.equal(returned.s.cash, saved.cash + returned.offline);
  assert.equal(returned.s.earned, saved.earned + returned.offline);
  const reloaded = new Game();
  assert.equal(reloaded.offline, 0);
  assert.equal(reloaded.s.cash, returned.s.cash);
});

test('Cada cliente atendido suma experiencia, sube de nivel y no depende de la decoración', () => {
  const reached = [];
  const game = new Game(fresh(), (event, data) => {
    if (event === 'level') reached.push(data.level);
  });
  assert.equal(game.level, 1);
  until(game, () => game.s.served >= levels[2], 2400);
  assert.equal(game.xp, game.s.served);
  assert.equal(game.level, 3);
  assert.deepEqual(reached, [2, 3]);
  assert.equal(sum(game.s.sold), game.s.served);
  assert.equal(sum(game.s.known), game.s.served);
  assert.ok(game.s.earned > 0);
});

test('Abrir otro local requiere completar la carta y ahorrar, y conserva el progreso permanente', () => {
  const { openingCost, openingPlates } = globalThis.MigaBalance;
  const state = { ...fresh(), xp: levels.at(-1), served: openingPlates, cash: openingCost * 3, name: 'La Esquina' };
  const game = new Game(state);
  assert.equal(game.move(), false);
  for (let i = 0; i < menu.length; i++) {
    if (!game.s.recipes[i]) assert.ok(game.buy('dish', i));
  }
  assert.ok(game.purchase('theme1'));
  assert.ok(game.remodel({...game.s, theme: 1}));
  assert.ok(game.buy('plots'));
  assert.ok(game.finishPractice(3) > 0);
  until(game, () => sum(game.s.known) > 0);
  const { stars, theme, name } = game.s;
  const mastery = [...game.s.mastery];
  const known = [...game.s.known];
  const stock = {...game.s.stock};
  game.s.cash = openingCost - 1;
  assert.equal(game.move(), false);
  game.s.cash = openingCost;
  game.s.served = openingPlates - 1;
  assert.equal(game.canMove, false);
  game.s.served++;
  assert.ok(game.canMove);
  assert.ok(game.move());
  const next = new Game();
  assert.equal(next.s.stars, stars + 1);
  assert.equal(next.s.name, name);
  assert.deepEqual(next.s.mastery, mastery);
  assert.deepEqual(next.s.known, known);
  assert.deepEqual(next.s.stock, stock);
  assert.equal(next.s.plots, 1);
  assert.equal(next.level, levels.length);
  assert.equal(next.s.theme, theme);
  assert.equal(next.purchase('theme1'), false);
  assert.equal(next.s.served, 0);
  assert.deepEqual(next.s.recipes, fresh().recipes);
  assert.ok(next.auto);
  assert.equal(next.staff.length, 1);
  assert.equal(next.canMove, false);
});

test('Una copia JSON conserva el nombre, los ajustes, los ingresos y las propinas', () => {
  const state = fresh();
  const game = new Game({ ...state, name: 'Canela', cloth: 1, lamps: 2, music: false, stock: {...state.stock,cloth1:1,lamps2:1} });
  assert.ok(game.remodel(game.s));
  until(game, () => game.s.served > 0);
  game.save();
  const copy = Miga.parseSave(JSON.stringify(game.s));
  assert.deepEqual(copy, game.s);
  const restored = new Game(copy);
  assert.deepEqual(restored.seats.map(a => a.tip), game.s.pendingTips);
});

test('Importar rechaza campos fuera de rango y copias incompletas o mal formadas', () => {
  const state = fresh();
  for (const fields of [{ plots: upgrades.plots[1].length + 1 }, { cash: -1 }, { recipes: [] }, { featured: 7 },
    { version: 6 }, { chef: 2 }, { waiter: -1 }, { xp: -1 }, { name: {} }, { known: ['invalido'] }, { theme: 7 }, { sold: null }, { stock: {} }, { stock:{...state.stock,chair:1} }, { floor: 1 }, { layout: null }]) {
    assert.equal(Miga.parseSave(JSON.stringify({ ...state, ...fields })), null);
  }
  for (const raw of ['', '{', 'null', '{}', '[]']) assert.equal(Miga.parseSave(raw), null);
});

// La etapa manual: sin contrataciones, cada paso espera al jugador.
function manual(extra = {}) {
  const events = [];
  const game = new Game({ ...Miga.fresh(), ...extra }, event => events.push(event));
  return { game, events, seat: game.seats[0] };
}
const wait = (game, seconds) => { for (let i = 0; i < seconds * 10; i++) game.tick(.1); };

test('Una partida nueva no atiende sola ni genera ingresos por ausencia', () => {
  const { game } = manual();
  const { cash } = game.s;
  assert.equal(game.auto, false);
  assert.equal(game.staff.length, 0);
  wait(game, 600);
  assert.equal(game.s.served, 0);
  assert.equal(game.s.cash, cash);
  assert.equal(game.xp, 0);
  assert.ok(game.seats.every(a => ['order', 'bill'].includes(a.phase)));
  assert.equal(game.rate(), 0);
  game.s.served = 5;
  game.resume(3600);
  assert.equal(game.offline, 0);
  assert.equal(game.s.cash, cash);
});

test('Cocinar, servir y cobrar a mano completa un pedido y paga una sola vez', () => {
  const { game, events, seat } = manual();
  assert.equal(seat.phase, 'order');
  assert.ok(game.tap(seat));
  assert.equal(seat.phase, 'cook');
  until(game, () => seat.phase === 'ready');
  wait(game, 30);
  assert.equal(seat.phase, 'ready');
  assert.ok(game.tap(seat));
  assert.equal(seat.phase, 'eat');
  until(game, () => seat.phase === 'bill');
  wait(game, 30);
  assert.equal(seat.phase, 'bill');
  assert.equal(game.s.served, 0);
  const { cash } = game.s;
  assert.ok(game.tap(seat));
  assert.equal(seat.phase, 'leave');
  assert.equal(game.s.served, 1);
  assert.equal(game.xp, 1);
  assert.equal(seat.tip, 0);
  assert.equal(game.s.tips, 1);
  assert.ok(game.s.cash > cash + game.price(seat.dish));
  assert.equal(game.tap(seat), false);
  assert.equal(events.filter(e => e === 'pay').length, 1);
});

test('Cada contratación automatiza su paso, también en los pedidos en curso', () => {
  const { game, seat } = manual({ cash: 10_000, xp: levels[3] });
  assert.equal(game.buy('cook'), false);
  assert.equal(game.buy('run'), false);
  assert.equal(game.buy('help'), false);
  assert.equal(seat.phase, 'order');
  assert.ok(game.buy('chef'));
  assert.equal(seat.phase, 'cook');
  until(game, () => seat.phase === 'ready');
  wait(game, 5);
  assert.equal(seat.phase, 'ready');
  assert.ok(game.buy('waiter'));
  assert.equal(game.staff.length, 1);
  until(game, () => seat.phase === 'bill');
  assert.equal(game.auto, false);
  assert.ok(game.buy('cashier'));
  assert.equal(seat.phase, 'leave');
  assert.ok(game.auto);
  const { served } = game.s;
  wait(game, 120);
  assert.ok(game.s.served > served);
  assert.ok(game.rate() > 0);
  for (const key of ['waiter', 'chef', 'cashier']) assert.equal(game.buy(key), false);
  for (const key of ['cook', 'run', 'help']) assert.ok(game.buy(key), key);
});

test('Las contrataciones se abren en los niveles 2, 3 y 4', () => {
  for (const [key, level] of [['waiter', 2], ['chef', 3], ['cashier', 4]]) {
    const { game } = manual({ cash: 10_000, xp: levels[level - 1] - 1 });
    assert.equal(game.buy(key), false);
    game.s.xp++;
    assert.ok(game.buy(key));
    assert.equal(new Game().s[key], 1);
  }
});

test('Las partidas anteriores conservan al equipo y el encargo en curso', () => {
  const before = ['touch', 'recipes', 'tips', 'rush', 'tables', 'flan', 'help', 'decor', 'served', 'known', 'recipes', 'rush', 'mila', 'cake', 'plots', 'stars'];
  for (let job = 0; job <= before.length; job++) {
    const { waiter, chef, cashier, ...old } = Miga.fresh();
    const state = Miga.parseSave(JSON.stringify({ ...old, version: 3, job }));
    assert.ok(new Game(state).auto);
    if (job) assert.equal(errands[state.job]?.[1], before[job]);
  }
});
