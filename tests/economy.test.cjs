'use strict';

const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
require('../src/core/model.js');

const { Game, parseSave, dayLength, levels } = globalThis.Miga;
// Partida nueva con el equipo ya contratado. La etapa manual tiene sus propias pruebas.
const fresh = () => ({ ...Miga.fresh(), waiter: 1, chef: 1, cashier: 1 });
const { dishes, guests } = globalThis.MigaContent;
const { openingCost, openingPlates } = globalThis.MigaBalance;
const dish = id => dishes.findIndex(d => d.id === id);
const closeTo = (value, expected) =>
  assert.ok(Math.abs(value - expected) < 1e-9, `${value} debería ser ${expected}`);

// Ninguna prueba lee la partida del usuario ni escribe en ella.
beforeEach(t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, value: { getItem: () => null, setItem() {} }
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
});

function kitchen() {
  const game = new Game({ ...fresh(), xp: levels.at(-1), cash: 1_000_000_000 });
  for (const i of dishes.keys()) {
    if (!game.s.recipes[i]) assert.ok(game.buy('dish', i), dishes[i].id);
  }
  return game;
}

test('La decoración da fama según el salón actual y no cambia el nivel', () => {
  const changes = [];
  const game = new Game({ ...fresh(), cash: 10_000 }, (event, data) => {
    if (['fame', 'level'].includes(event)) changes.push([event, data.fame ?? data.level]);
  });
  const { s } = game;
  const layout = s.layout;
  assert.equal(game.fame, 1);
  assert.equal(game.arrivals, 1);
  for (const id of ['vela', 'hongo', 'pie']) assert.ok(game.purchase(id));
  assert.equal(game.fame, 1);
  assert.equal(game.purchase('limon'), false);

  const lights = [MigaLayout.make('vela', 0, 6), MigaLayout.make('pie', 0, 7), MigaLayout.make('hongo', 0, 8)];
  assert.ok(game.remodel({ ...s, layout: layout.concat(lights.slice(1)) }));
  const points = MigaInventory.fame(s);
  assert.ok(game.remodel({ ...s, layout: layout.concat(lights) }));
  assert.equal(MigaInventory.fame(s), points); // La tercera luz, más barata, no suma.
  s.xp = levels[1];
  assert.ok(game.purchase('lamps1'));
  assert.ok(game.remodel({ ...s, lamps: 1 }));
  assert.equal(game.fame, 2);
  closeTo(game.arrivals, 1.15);
  assert.ok(game.remodel({ ...s, layout, lamps: 0 }));
  assert.equal(game.fame, 1);
  assert.equal(game.level, 2);
  assert.deepEqual(changes, [['fame', 2]]);
});

test('Llenar el salón con copias da la misma fama que una sola unidad', () => {
  const s = fresh();
  const lamps = n => ({ ...s, layout: s.layout.concat(Array.from({ length: n }, (_, i) =>
    MigaLayout.make('farol', i % 10, Math.floor(i / 10)))) });
  const one = MigaInventory.fame(lamps(1));
  assert.ok(one > MigaInventory.fame(s));
  assert.equal(MigaInventory.fame(lamps(60)), one);
});

test('Cada gatito de la suerte se compra en orden y reemplaza al anterior', () => {
  const cats = [['gato-cobre', 2], ['suerte', 4], ['gato-oro', 6], ['gato-diamante', 8]];
  const { luck } = globalThis.MigaBalance;
  const game = new Game({ ...fresh(), cash: 1_000_000_000 });
  const layout = structuredClone(game.s.layout);
  let previous = 1;
  for (const [id, level] of cats) {
    game.s.xp = levels[level - 1] - 1;
    assert.equal(game.purchase(id), false);
    game.s.xp++;
    assert.ok(game.purchase(id));
    assert.equal(game.purchase(id), false);
    // Va solo a la barra: no ocupa una baldosa ni se puede colocar en el salón.
    assert.deepEqual(game.s.layout, layout);
    assert.equal(game.remodel({ ...game.s, layout: [...layout, MigaLayout.make(id, 0, 1)] }), false);
    assert.equal(game.fame, 1);
    assert.equal(game.arrivals, luck[id]);
    assert.ok(luck[id] > previous);
    assert.equal(MigaInventory.lucky(game.s.stock), id);
    previous = luck[id];
  }
  const skip = new Game({ ...fresh(), xp: levels.at(-1), cash: 1_000_000_000 });
  for (const [id] of cats.slice(1)) assert.equal(skip.purchase(id), false);
  // Una partida anterior puede tener el de plata sin el de cobre.
  skip.s.stock.suerte = 1;
  assert.equal(skip.purchase('gato-cobre'), false);
  assert.equal(skip.purchase('gato-diamante'), false);
  assert.ok(skip.purchase('gato-oro'));
});

test('Un mejor ritmo de llegada atiende más clientes en el mismo tiempo', t => {
  t.mock.method(Math, 'random', () => .5);
  const served = cats => {
    const s = fresh();
    Object.assign(s.stock, cats);
    const game = new Game(s);
    const rate = game.rate();
    for (let i = 0; i < 18000; i++) game.tick(.1);
    return [game.s.served, rate];
  };
  const [base, rate] = served({});
  const [lucky, better] = served({ 'gato-diamante': 1 });
  assert.ok(lucky > base * 1.1, `${lucky} contra ${base}`);
  assert.ok(better > rate);
});

test('Las partidas anteriores conservan el nivel, el avance y todos sus gatos de la suerte', () => {
  const old = [0, 25, 70, 145, 250, 380, 535, 720];
  const save = best => {
    const { xp, waiter, chef, cashier, ...s } = fresh();
    const extra = [MigaLayout.make('suerte', 0, 1), MigaLayout.make('suerte', 0, 2)];
    return JSON.stringify({ ...s, version: 2, best, layout: s.layout.concat(extra), stock: { ...s.stock, suerte: 3 } });
  };
  for (const [i, best] of old.entries()) {
    const s = parseSave(save(best));
    assert.equal(s.xp, levels[i]);
    assert.equal(s.version, 5);
    assert.ok(new Game(s).auto);
    assert.equal(s.stock.suerte, 3);
    assert.ok(!s.layout.some(p => p.k === 'suerte'));
    assert.equal(s.layout.length, fresh().layout.length);
    assert.equal(new Game(s).arrivals, globalThis.MigaBalance.luck.suerte);
    if (i) assert.equal(new Game(parseSave(save(best - 1))).level, i);
  }
  const half = parseSave(save(485)).xp;
  assert.ok(half > levels[5] && half < levels[6]);
  assert.equal(parseSave(save(-1)), null);
  assert.equal(parseSave(save('720')), null);
});

test('Cada nivel amplía el grupo de vecinos y los recién llegados dejan más propina', t => {
  const game = new Game(fresh());
  const seat = game.seats[0];
  let previous = [], bestTip = 0;
  for (const [index, score] of levels.entries()) {
    game.s.xp = score;
    assert.equal(game.level, index + 1);
    const pool = game.clientele();
    assert.deepEqual(pool, guests.flatMap((g, i) => g.level <= index + 1 ? [i] : []));
    const arrivals = pool.filter(i => !previous.includes(i));
    assert.ok(arrivals.length > 0);
    for (const id of arrivals) {
      assert.ok(game.tipFor(100, id) > bestTip);
    }
    bestTip = Math.max(...pool.map(i => game.tipFor(100, i)));
    previous = pool;
  }

  // El sorteo real de una mesa también respeta el umbral del catálogo.
  let roll;
  t.mock.method(Math, 'random', () => roll);
  for (const score of [0, levels.at(-1)]) {
    game.s.xp = score;
    const others = game.seats.slice(1).map(a => a.cat.variant);
    const candidates = game.clientele().filter(id => !others.includes(id));
    const index = candidates.findIndex(id => guests[id].level === game.level);
    assert.ok(index >= 0);
    roll = (index + .5) / candidates.length;
    game.spawn(seat);
    const id = seat.cat.variant;
    assert.equal(id, candidates[index]);
    assert.equal(guests[id].level, game.level);
    const before = game.s.known[id];
    seat.helped = true;
    const ticket = game.price(seat.dish);
    const expected = Math.ceil(ticket * .4 * guests[id].tip);
    game.pay(seat);
    assert.equal(game.s.known[id], before + 1);
    assert.equal(seat.tip, expected);
    const cash = game.s.cash;
    game.combo = 0;
    assert.ok(game.collect(seat));
    assert.equal(game.s.cash - cash, expected);
    assert.equal(game.collect(seat), false);
  }
});

test('Las pasivas se acumulan al aprender platos y se combinan con las mejoras de equipo', () => {
  const game = new Game({ ...fresh(), xp: levels.at(-1), cash: 1_000_000 });
  const { s } = game;
  const baseSpeed = game.speed, baseDuration = game.duration, basePower = game.power;
  const value = id => dishes[dish(id)].value;
  const learn = id => assert.ok(game.buy('dish', dish(id)), id);

  closeTo(basePower, 1 + value('medialunas'));
  closeTo(baseSpeed, 2.1 * (1 + value('tostado')));
  assert.equal(game.passive('charge'), 0);
  learn('cafe');
  const charge = s.charge;
  game.charge(10);
  closeTo(s.charge - charge, 10 * (1 + value('cafe')));
  learn('flan');
  assert.ok(game.buy('jar'));
  assert.equal(game.tipFor(1000, 0), Math.ceil(1000 * (.4 + .08) * guests[0].tip * (1 + value('flan'))));
  learn('empanadas');
  closeTo(game.duration, baseDuration / (1 + value('empanadas')));
  assert.ok(game.buy('cook'));
  closeTo(game.duration, baseDuration / (1.11 * (1 + value('empanadas'))));
  learn('milanesa');
  assert.ok(game.buy('run'));
  closeTo(game.speed, 2.1 * 1.09 * (1 + value('tostado') + value('milanesa')));
  learn('torta');
  closeTo(game.power, basePower + value('torta'));
  const total = game.power;
  learn('torta');
  closeTo(game.power, total); // Subir la receta no vuelve a conceder la misma pasiva.
  assert.equal(s.featured, dish('medialunas'));
});

test('El bono de ñoquis solo multiplica las ventas durante la hora pico', () => {
  const game = new Game({ ...fresh(), xp: levels.at(-1), cash: 1_000_000 });
  const { s } = game;
  const normal = game.power;
  const plate = dish('noquis');
  const initial = game.passive('rush');
  assert.ok(game.buy('dish', plate));
  closeTo(game.power, normal);
  const price = game.price(plate);
  game.charge(100);
  assert.ok(game.rush());
  closeTo(game.power, normal * (2 + initial + dishes[plate].value));
  assert.ok(game.price(plate) > 2 * price);
  game.charge(30);
  assert.equal(s.charge, 0);
  game.tick(19);
  assert.ok(game.power > normal);
  game.tick(1);
  closeTo(game.power, normal);
  assert.equal(game.price(plate), price);
});

test('El especial del día favorece el pedido, el precio y la velocidad del servicio', () => {
  const game = new Game(fresh());
  const { s } = game;
  const target = game.demand;
  const before = s.featured;
  const occurrences = () => game.orders().filter(i => i === target).length;
  assert.notEqual(target, before);
  assert.equal(game.trending, false);
  assert.equal(occurrences(), 1);
  const rate = game.rate();
  const first = game.seats.find(a => a.phase === 'cook');
  const timer = first.timer;
  game.tick(.25);
  closeTo(timer - first.timer, .25);

  assert.equal(game.feature(dish('torta')), false);
  assert.equal(s.featured, before);
  assert.ok(game.feature(target));
  assert.ok(game.trending);
  assert.equal(occurrences(), 5);
  assert.equal(game.price(target), Math.round(dishes[target].base * game.power * 2));
  assert.ok(game.rate() > rate);
  const boosted = first.timer;
  game.tick(.25);
  closeTo(boosted - first.timer, .25 * 1.12);
  assert.ok(game.feature(before));
  assert.equal(occurrences(), 1);
  assert.equal(game.rate(), rate);
});

test('La demanda rota al cambiar de día, solo pide recetas aprendidas y cada tercer día es normal', () => {
  const days = [];
  const game = new Game(fresh(), (event, data) => {
    if (event === 'day') days.push(data.dish);
  });
  const { s } = game;
  const featured = s.featured;
  for (let day = 2; day <= 10; day++) {
    const old = game.demand;
    s.clock = (day - 1) * dayLength - .25;
    game.tick(.125);
    assert.equal(game.demand, old);
    game.tick(.125);
    assert.equal(game.day, day);
    assert.equal(days.length, day - 1);
    assert.equal(days.at(-1), game.demand);
    assert.equal(s.featured, featured);
    if (day % 3 === 0) {
      assert.equal(game.demand, -1);
      assert.equal(game.trending, false);
      assert.equal(game.orders().filter(i => i === featured).length, 2);
      assert.equal(game.price(featured), Math.round(dishes[featured].base * game.power * 1.25));
    } else {
      assert.notEqual(game.demand, old);
      assert.ok(game.available().includes(game.demand));
    }
  }
});

test('Cada plato tiene su premio, maestría y espera de práctica independientes', () => {
  const game = kitchen();
  const { s } = game;
  const featured = s.featured;
  for (const i of game.available()) {
    const cash = s.cash, earned = s.earned;
    const reward = 9 * game.price(i);
    assert.equal(s.practice[i], 0);
    assert.equal(s.mastery[i], 0);
    assert.equal(game.finishPractice(3, i), reward);
    assert.equal(s.practice[i], 55);
    assert.equal(s.mastery[i], 1);
    assert.equal(game.finishPractice(3, i), undefined);
    assert.equal(s.cash - cash, reward);
    assert.equal(s.earned - earned, reward);
    assert.equal(s.featured, featured);
  }
  const saved = parseSave(JSON.stringify(s));
  assert.deepEqual(saved.practice, s.practice);
  assert.deepEqual(saved.mastery, s.mastery);
});

test('Una práctica imperfecta cobra solo por aciertos y no da maestría', () => {
  const game = new Game(fresh());
  const { s } = game;
  const a = dish('medialunas'), b = dish('tostado');
  const before = structuredClone(s);
  for (const hits of [-1, 1.5, 4, NaN]) assert.equal(game.finishPractice(hits, a), undefined);
  assert.equal(game.finishPractice(3, dish('flan')), undefined);
  assert.deepEqual(s, before);
  assert.equal(game.finishPractice(0, a), 0);
  game.tick(1);
  const amount = 4 * game.price(b);
  assert.equal(game.finishPractice(2, b), amount);
  assert.equal(s.cash - before.cash, amount);
  assert.equal(s.earned - before.earned, amount);
  assert.equal(s.mastery[a] + s.mastery[b], 0);
  game.resume(54);
  assert.equal(s.practice[a], 0);
  assert.equal(s.practice[b], 1);
  // Una copia puede proceder de otro orden de filas en platos.csv.
  const reordered = structuredClone(s);
  const selected = reordered.dishIds[reordered.featured];
  for (const key of ['dishIds', 'recipes', 'sold', 'practice', 'mastery']) reordered[key].reverse();
  reordered.featured = reordered.dishIds.indexOf(selected);
  const loaded = parseSave(JSON.stringify(reordered));
  assert.equal(loaded.featured, s.featured);
  assert.deepEqual(loaded.practice, s.practice);
  assert.ok(game.finishPractice(1, a));
  assert.equal(game.finishPractice(3, b), undefined);
  game.tick(1);
  assert.equal(s.practice[b], 0);
  assert.equal(s.practice[a], 54);
});

test('La maestría aumenta el precio y la pasiva hasta cinco rangos y sobrevive a la mudanza', () => {
  const game = kitchen();
  const i = dish('empanadas');
  const { base, value } = dishes[i];
  const power = game.power;
  const others = game.passive('cooking') - value;
  assert.notEqual(i, game.s.featured);
  for (let n = 1; n <= 6; n++) {
    game.resume(55);
    assert.ok(game.finishPractice(3, i));
    const rank = Math.min(n, 5);
    assert.equal(game.s.mastery[i], rank);
    closeTo(game.passive('cooking'), others + value * (1 + .2 * rank));
    assert.equal(game.price(i), Math.round(base * power * (1 + .1 * rank)));
  }
  game.s.cash = openingCost;
  game.s.served = openingPlates;
  assert.ok(game.move());
  assert.equal(game.s.mastery[i], 5);
  assert.equal(game.s.practice[i], 55);
  assert.equal(game.passive('cooking'), 0);
  game.s.cash = dishes[i].cost;
  assert.ok(game.buy('dish', i));
  closeTo(game.passive('cooking'), value * 2);
});
