'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
require('../src/core/model.js');

const { Game, menu, levels, upgrades, parseSave } = globalThis.Miga;
const { stations, equipment, stationOf } = globalThis.MigaBalance;
const keys = Object.keys(stations);
const game = extra => {
  const g = new Game({ ...Miga.fresh(), waiter: 1, chef: 1, cashier: 1, xp: levels.at(-1), cash: 1e9, ...extra });
  g.save = () => true;
  return g;
};

test('Una partida nueva empieza con el equipo más simple de cada sección', () => {
  const s = Miga.fresh();
  for (const k of keys) {
    assert.equal(s[k], 0);
    assert.equal(stations[k].tiers.length, upgrades[k][1].length + 1);
  }
  assert.equal(stations.dough.tiers[0], 'Palo de amasar');
  assert.equal(stations.oven.tiers[0], 'Horno sencillo');
  assert.equal(stations.coffee.tiers[0], 'Cafetera sencilla');
});

test('Cada plato pertenece a una sección y todas tienen platos', () => {
  const used = new Set(MigaContent.dishes.map(d => stationOf(d.mini)));
  assert.deepEqual([...used].sort(), [...keys].sort());
  for (const d of MigaContent.dishes) assert.ok(stations[stationOf(d.mini)].minis.includes(d.mini), d.name);
});

test('Un equipo mejora la velocidad y el valor solo de los platos de su sección', () => {
  for (const k of keys) {
    const g = game({ recipes: menu.map(() => 1), mastery: menu.map(() => 0) });
    const before = menu.map((_, i) => [g.cookTime(i), menu[i][1]]);
    const prices = menu.map((_, i) => g.price(i)), cash = g.s.cash, cost = g.cost(k);
    assert.ok(g.buy(k));
    assert.equal(g.s.cash, cash - cost);
    menu.forEach((_, i) => {
      const own = g.station(i) === k;
      assert.ok(Math.abs(g.cookTime(i) - before[i][0] / (own ? 1 + equipment.speed : 1)) < 1e-9);
      if (own) assert.ok(g.price(i) > prices[i]);
      else assert.equal(g.price(i), prices[i]);
    });
  }
});

test('La compra acorta los pedidos que ya están en esa sección', () => {
  const g = game();
  const seat = g.seats.find(a => a.phase === 'cook');
  const other = { ...seat, dish: menu.findIndex((_, i) => g.station(i) !== g.station(seat.dish)), timer: 5 };
  g.seats.push(other);
  seat.timer = 5;
  assert.ok(g.buy(g.station(seat.dish)));
  assert.ok(Math.abs(seat.timer - 5 / (1 + equipment.speed)) < 1e-9);
  assert.equal(other.timer, 5);
});

test('Los equipos respetan el nivel y se conservan al guardar y al mudarse', () => {
  const novato = new Game({ ...Miga.fresh(), cash: 1e6 });
  for (const k of keys) assert.equal(novato.buy(k), false);

  const g = game({ recipes: menu.map(() => 1), served: globalThis.MigaBalance.openingPlates });
  for (const k of keys) while (g.cost(k) !== null) assert.ok(g.buy(k));
  const saved = parseSave(JSON.stringify(g.s));
  for (const k of keys) assert.equal(saved[k], 3);
  assert.ok(g.move());
  for (const k of keys) assert.equal(g.s[k], 3);
});

test('Una partida guardada antes de la cocina se abre con el equipo inicial', () => {
  const old = { ...Miga.fresh() };
  for (const k of keys) delete old[k];
  const s = parseSave(JSON.stringify(old));
  assert.ok(s);
  for (const k of keys) assert.equal(s[k], 0);
  assert.equal(parseSave(JSON.stringify({ ...old, oven: 4 })), null);
});
