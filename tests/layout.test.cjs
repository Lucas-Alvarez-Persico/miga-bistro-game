'use strict';

const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
require('../src/core/model.js');

const { Game, parseSave, levels, upgrades } = globalThis.Miga;
// Partida nueva con el equipo ya contratado. La etapa manual tiene sus propias pruebas.
const fresh = () => ({ ...Miga.fresh(), waiter: 1, chef: 1, cashier: 1 });
const L = globalThis.MigaLayout;
const I = globalThis.MigaInventory;
const { make, center } = L;
const table = (u, v, n = 0) => ({ ...make('table', u, v), n });
const cell = ({ u, v }) => [Math.floor(u), Math.floor(v)];
const single = () => [table(5, 7), make('chair', 5, 8, 2)];
// El salón inicial de las versiones con isla de despacho.
const island = () => [make('hob', 5, 2), make('counter', 4, 2), make('counter', 6, 2, 0, 2), ...L.initial()];
const draft = (game, layout) => ({ ...game.s, layout });

beforeEach(t => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const store = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, String(value))
    }
  });
  localStorage.setItem(Miga.key, JSON.stringify(fresh()));
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
});

// Avanza en pasos menores que el tiempo de cruzar una baldosa.
function until(game, ready, sample = () => {}) {
  for (let n = 0; n < 2_400 && !ready(); n++) {
    game.tick(.05);
    sample();
  }
  assert.ok(ready(), 'La simulación no completó el recorrido en dos minutos');
}

test('El local inicial tiene dos mesas listas y todos sus objetos forman parte del inventario', () => {
  const s = fresh();
  assert.deepEqual(s.layout, L.initial());
  assert.deepEqual({ ...s.stock }, { ...I.placed(s) });
  assert.equal(s.stock.table, 2);
  assert.equal(s.stock.chair, 2);
  assert.equal(s.plots, 0);
  assert.ok(I.canPlace(s, s.stock, s.land));
  assert.equal(L.plan(s.layout).live.length, 2);
});

test('Los planos antiguos de cuatro a diez mesas conservan sus accesos y lugares disponibles', () => {
  for (let count = 4; count <= 10; count++) {
    const layout = L.legacy(count);
    const plan = L.plan(layout);
    assert.ok(L.validate(layout, count, [...L.catalog.keys()]));
    assert.equal(plan.live.length, count);
    assert.equal(plan.problems.length, 0);
    for (const seat of plan.live) {
      assert.deepEqual(seat.path[0], center(plan.pickup));
      assert.deepEqual(seat.guestPath[1], center(L.door));
      assert.deepEqual(seat.guestPath.at(-1), center(seat.chair));
      assert.equal(seat.chair.r, L.rotation(seat.chair, seat.p));
    }
  }
});

test('Los terrenos se compran en cualquier orden, agrandan el local y conservan muebles, rutas y partida', () => {
  const [, costs, required] = upgrades.plots;
  const added = { s: [0, 4], n: [4, 0], o: [0, 4] };
  for (const order of ['sno', 'son', 'nso', 'nos', 'osn', 'ons']) {
    const game = new Game({ ...fresh(), cash: 1_000_000 });
    const stock = structuredClone(game.s.stock);
    for (const [i, side] of [...order].entries()) {
      const before = structuredClone(game.s), { U, V } = L.size(before.land);
      const walk = game.plan.walk, distance = game.plan.distance;
      game.s.xp = levels[required[i] - 2];
      assert.equal(game.buy('plots', side), false);
      assert.equal(game.s.cash, before.cash);
      game.s.xp = levels[required[i] - 1];
      assert.ok(game.buy('plots', side));
      assert.equal(game.buy('plots', side), false);
      assert.equal(game.s.cash, before.cash - costs[i]);
      assert.equal(game.s.plots, i + 1);
      assert.equal(game.s.land, order.slice(0, i + 1));
      const now = L.size(game.s.land);
      assert.deepEqual(now, { U: U + added[side][0], V: V + added[side][1] });
      assert.ok(L.inside({ u: now.U - 1, v: now.V - 1 }, game.s.land));
      assert.equal(L.inside({ u: now.U, v: 0 }, game.s.land), false);
      assert.equal(L.inside({ u: 0, v: now.V }, game.s.land), false);
      // Las mesas siguen igual de cerca de la entrada y de la barra.
      assert.equal(game.s.layout.length, before.layout.length);
      assert.equal(game.plan.walk, walk);
      assert.equal(game.plan.distance, distance);
      const restored = new Game();
      assert.equal(restored.s.land, game.s.land);
      assert.deepEqual(restored.s.layout, game.s.layout);
      assert.deepEqual(restored.s.stock, stock);
      until(restored, () => restored.s.served > 0);
    }
    assert.equal(game.cost('plots'), null);
    // La casilla del fondo sirve para una mesa con su silla.
    const { U, V } = L.size(game.s.land);
    assert.ok(game.remodel(draft(game, [table(U - 1, V - 2), make('chair', U - 1, V - 1, 2)])));
    for (const patch of [{ plots: 4 }, { plots: 2 }, { land: 'sn' }, { land: 'snn' }, { land: 'snx' }, { land: 3 }]) {
      assert.equal(parseSave(JSON.stringify({ ...game.s, ...patch })), null);
    }
  }
});

test('Las partidas con patios de 4 × 4 pasan a terrenos sin perder ningún mueble', () => {
  const corners = [[2, 10], [9, 13], [13, 9]];
  for (let plots = 0; plots <= 3; plots++) {
    const s = fresh(), old = { ...s, version: 5, plots, layout: [...s.layout, ...corners.slice(0, plots).map(([u, v]) => make('cactus', u, v))] };
    delete old.land;
    old.stock = { ...I.placed(old) };
    const next = parseSave(JSON.stringify(old));
    assert.ok(next, 'con ' + plots + ' patios');
    assert.equal(next.version, 6);
    assert.equal(next.land, 'sno'.slice(0, plots));
    assert.equal(next.layout.length, old.layout.length);
    assert.equal(L.plan(next.layout, next.land).live.length, 2);
    assert.deepEqual(next.stock, old.stock);
  }
});

test('El mozo retira contra la cocina y usa el lugar libre más cercano que llega a las mesas', () => {
  const at = extra => L.plan([...single(), ...extra]);
  const wall = cells => cells.map(u => make('counter', u, 0));
  assert.deepEqual(at([]).pickup, { u: 5, v: 0 });
  assert.deepEqual(at(wall([5])).pickup, { u: 4, v: 0 });
  assert.deepEqual(at(wall([4, 5, 6])).pickup, { u: 3, v: 0 });
  // El lugar central está libre, pero encerrado.
  assert.deepEqual(at([...wall([4, 6]), make('counter', 5, 1)]).pickup, { u: 3, v: 0 });
  const full = at(wall([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]));
  assert.equal(full.pickup, null);
  assert.match(full.error, /cocina/);
  const game = new Game();
  assert.ok(game.remodel(draft(game, single())));
  assert.deepEqual(cell(game.staff[0]), [5, 0]);
});

test('Las partidas con isla la guardan en el inventario y conservan mesas, caja y respaldo', () => {
  const { key: slot } = Miga;
  const raw = (layout, extra = {}) => {
    const s = { ...fresh(), version: 4, cash: 777, layout, ...extra };
    return JSON.stringify({ ...s, stock: { ...I.placed(s) } });
  };
  const old = raw(island());
  localStorage.setItem(slot, old);
  const game = new Game();
  assert.equal(game.s.version, 6);
  assert.equal(game.s.cash, 777);
  assert.deepEqual(game.s.layout, L.initial());
  assert.equal(game.s.stock.hob, undefined);
  assert.equal(game.s.stock.counter, 2);
  assert.equal(game.seats.length, 2);
  assert.equal(localStorage.getItem(slot + '-respaldo'), old);
  until(game, () => game.s.served > 0);
  assert.ok(game.save());
  assert.deepEqual(new Game().s.layout, game.s.layout);
  // Con toda la pared ocupada se guarda un solo mueble y el resto queda en su lugar.
  const wall = Array.from({ length: 10 }, (_, u) => make('counter', u, 0));
  const full = parseSave(raw([...island(), ...wall]));
  assert.equal(full.layout.length, L.initial().length + 9);
  assert.equal(full.stock.counter, 12);
  assert.deepEqual(L.plan(full.layout).pickup, { u: 5, v: 0 });
  assert.equal(parseSave(raw([...island(), make('hob', 8, 8)])), null);
  assert.equal(parseSave(raw(island(), { version: 5 })), null);
});

test('Un obstáculo obliga a dar un rodeo y una alfombra admite tránsito y muebles encima', () => {
  const direct = L.plan(single());
  const detour = L.plan([...single(), make('helecho', 5, 4)]);
  assert.equal(direct.distance, 6);
  assert.equal(detour.distance, direct.distance + 2);
  const rug = [...L.catalog.values()].find(item => item.rug);
  const decorated = [...single(), make(rug.id, 5, 4), make(rug.id, 5, 7)];
  const s = { ...fresh(), layout: decorated };
  assert.equal(I.canPlace(s, { ...s.stock, [rug.id]: 1 }, 0), false);
  assert.ok(I.canPlace(s, { ...s.stock, [rug.id]: 2 }, 0));
  assert.deepEqual(L.plan(decorated).live[0].path, direct.live[0].path);
  assert.equal(L.validate([...decorated, make(rug.id, 5, 4)], 4, [rug.id]), false);
});

test('El mozo sigue el desvío de ida, entrega junto a la mesa y vuelve sin pisar muebles', () => {
  const layout = [...single(), make('helecho', 5, 4), make('counter', 5, 5)];
  const game = new Game({ ...fresh(), layout });
  const waiter = game.staff[0];
  const seat = game.seats[0];
  const path = seat.data.path.map(([u, v]) => [Math.floor(u), Math.floor(v)]);
  const visited = [cell(waiter)];
  const sample = () => {
    const [u, v] = cell(waiter);
    const previous = visited.at(-1);
    if (previous[0] === u && previous[1] === v) return;
    assert.equal(Math.abs(previous[0] - u) + Math.abs(previous[1] - v), 1);
    assert.ok(!game.plan.solids.has(L.key({ u, v })));
    visited.push([u, v]);
  };
  until(game, () => seat.phase === 'eat', sample);
  assert.deepEqual(visited, path);
  const [u, v] = cell(waiter);
  assert.equal(Math.abs(u - seat.data.p.u) + Math.abs(v - seat.data.p.v), 1);
  until(game, () => !waiter.route.length, sample);
  assert.deepEqual(visited, path.concat(path.slice(0, -1).reverse()));
  assert.deepEqual([waiter.u, waiter.v], center(game.plan.pickup));
});

test('Los comensales salen por la puerta y el siguiente ocupa la silla tras recorrer el salón', () => {
  const layout = [...single(), make('counter', 9, 5), make('flores', 7, 7)];
  const game = new Game({ ...fresh(), layout });
  const seat = game.seats[0];
  const path = seat.data.guestPath.map(([u, v]) => [Math.floor(u), Math.floor(v)]);
  const visited = [cell(seat.cat)];
  const record = () => {
    const [u, v] = cell(seat.cat);
    const [oldU, oldV] = visited.at(-1);
    if (u === oldU && v === oldV) return;
    if (u < 10 && (u !== seat.data.chair.u || v !== seat.data.chair.v)) {
      assert.ok(!game.plan.solids.has(L.key({ u, v })));
    }
    visited.push([u, v]);
  };
  until(game, () => seat.phase === 'free', record);
  assert.deepEqual(visited, [...path].reverse());
  visited.splice(0, visited.length, cell(seat.cat));
  until(game, () => seat.phase === 'cook', record);
  assert.deepEqual(visited, path);
  assert.deepEqual([seat.cat.u, seat.cat.v], center(seat.data.chair));
});

test('Una mesa sin silla, mal orientada o aislada no recibe pedidos y las demás siguen funcionando', () => {
  const base = single();
  for (const layout of [
    base.slice(0, 1),
    [...base.slice(0, 1), make('chair', 5, 8, 0)],
    [...base, make('counter', 5, 9), make('counter', 4, 8), make('counter', 6, 8)],
    [...base, make('counter', 5, 6), make('counter', 4, 7), make('counter', 6, 7)]
  ]) {
    assert.ok(L.plan(layout).problems[0].issue);
    assert.equal(L.validate(layout, 4, []), false);
    const other = [...layout, table(8, 2, 1), make('chair', 8, 3, 2)];
    assert.ok(L.validate(other, 4, []));
    const game = new Game({ ...fresh(), layout: other });
    assert.deepEqual(game.seats.map(a => a.i), [1]);
    until(game, () => game.s.served > 0);
  }
});

test('Acercar la mesa a la cocina mejora el tiempo real, la estimación y el ingreso por ausencia', t => {
  t.mock.method(Math, 'random', () => .5);
  function measure(layout, express = false) {
    const game = new Game({ ...fresh(), layout });
    const seat = game.seats[0];
    const metrics = L.metrics(game.plan, game.speed, game.duration, game.s.help);
    until(game, () => seat.phase === 'carry');
    const t0 = game.t;
    if (express) assert.ok(game.tap(seat));
    until(game, () => seat.phase === 'eat');
    const delivery = game.t - t0;
    while (game.t < 600) game.tick(.1);
    game.resume(3_600);
    return { delivery, served: game.s.served, metrics, rate: game.rate(), offline: game.offline };
  }
  const far = single();
  const long = measure(far);
  const close = measure([table(5, 2), make('chair', 5, 3, 2)]);
  assert.ok(close.delivery < long.delivery);
  assert.ok(close.served > long.served);
  assert.ok(close.metrics.roundTrip < long.metrics.roundTrip);
  assert.ok(close.metrics.plates > long.metrics.plates);
  assert.ok(close.rate > long.rate);
  assert.ok(close.offline > long.offline);
  const quick = measure(far, true);
  assert.ok(quick.delivery < long.delivery && quick.delivery > close.delivery);
});

test('Una edición durante una entrega conserva el pedido de la mesa y su propina sin duplicar pagos', () => {
  const payments = [];
  const game = new Game({ ...fresh(), layout: single(), pendingTips: [29] }, (event, data) => {
    if (event === 'pay') payments.push(data.a.ticket);
  });
  until(game, () => game.seats[0].phase === 'carry');
  const { ticket, dish } = game.seats[0];
  const moved = [table(6, 6), make('chair', 6, 5)];
  assert.ok(game.remodel(draft(game, moved)));
  const seat = game.seats[0];
  assert.equal(seat.ticket, ticket);
  assert.equal(seat.dish, dish);
  assert.equal(seat.tip, 29);
  assert.deepEqual([seat.cat.u, seat.cat.v], center(moved[1]));
  const restored = new Game();
  assert.deepEqual(restored.s.layout, moved);
  assert.equal(restored.seats[0].tip, 29);
  until(game, () => seat.ticket !== ticket);
  assert.deepEqual(payments, [ticket]);
});

test('Al quitar una mesa con propinas, su importe vuelve una sola vez a la caja', () => {
  const layout = [...single(), table(8, 2, 2), make('chair', 8, 3, 2)];
  const s = { ...fresh(), pendingTips: [0, 20, 7], layout: [...layout, table(2, 5, 1), make('chair', 2, 4)] };
  s.stock = I.placed(s);
  const game = new Game(s);
  const initial = game.s.cash;
  assert.ok(game.remodel(draft(game, layout)));
  assert.equal(game.s.cash, initial + 20);
  assert.equal(game.seats.find(s => s.i === 2).tip, 7);
  const restored = new Game();
  assert.ok(restored.remodel(draft(restored, layout)));
  assert.equal(restored.s.cash, initial + 20);
  assert.equal(restored.seats.find(s => s.i === 2).tip, 7);
});

test('Los planos inválidos no reemplazan el local, no cobran ni se pueden importar', () => {
  const game = new Game();
  const previous = JSON.stringify(game.s);
  const base = single();
  for (const bad of [
    ...[make('hob', 1, 1), make('counter', 5, 7),
      make('counter', 10, 7), make('counter', .5, 7), make('chair', 1, 4, 4), make('chair', 1, 4, 1, 3),
      make('counter', L.door.u, L.door.v), make('inventado', 8, 3), table(2, 1), table(2, 1, 4)]
      .map(piece => [...base, piece]),
    base.slice(1), [], [...base, ...Array.from({ length: 10 }, (_, u) => make('counter', u, 0))]
  ]) {
    assert.equal(game.remodel(draft(game, bad)), false);
    assert.equal(JSON.stringify(game.s), previous);
    assert.equal(parseSave(JSON.stringify(draft(game, bad))), null);
  }
});

test('Cada compra exige nivel y saldo, añade una unidad y persiste antes de modificar el plano', () => {
  const item = [...L.catalog.values()].find(i => !i.rug && i.level > 1 && i.price > 0);
  const layout = [...single(), make(item.id, 1, 1), make(item.id, 2, 1, 1)];
  const game = new Game({ ...fresh(), cash: item.price });
  game.s.served = 100_000;
  assert.equal(game.purchase(item.id), false);
  assert.equal(game.s.cash, item.price);
  game.s.xp = levels[item.level - 1];
  game.s.cash--;
  assert.equal(game.purchase(item.id), false);
  assert.equal(game.s.cash, item.price - 1);
  assert.equal(game.s.stock[item.id], undefined);
  game.s.cash = 2 * item.price;
  assert.ok(game.purchase(item.id));
  const restored = new Game();
  assert.deepEqual(restored.s.layout, L.initial());
  assert.equal(restored.s.stock[item.id], 1);
  assert.equal(restored.s.cash, item.price);
  assert.equal(restored.remodel(draft(restored, layout)), false);
  assert.equal(parseSave(JSON.stringify(draft(restored, layout))), null);
  assert.ok(restored.remodel(draft(restored, layout.slice(0, -1))));
  assert.equal(restored.s.cash, item.price);
  assert.ok(restored.purchase(item.id));
  assert.equal(restored.s.stock[item.id], 2);
  assert.ok(restored.remodel(draft(restored, layout)));
  assert.ok(restored.remodel(draft(restored, single())));
  assert.ok(restored.remodel(draft(restored, layout)));
  assert.equal(restored.s.cash, 0);
  assert.deepEqual(new Game().s.layout, layout);
});

test('El inventario admite 16 mesas y los acabados se compran por separado', () => {
  const game = new Game({ ...fresh(), xp: levels.at(-1), cash: 1_000_000 });
  assert.equal(game.purchase('inexistente'), false);
  for (let i = 2; i < 16; i++) assert.ok(game.purchase('table'));
  assert.equal(game.s.stock.table, 16);
  assert.equal(game.purchase('table'), false);
  for (const k of ['floor', 'lamps', 'cloth', 'theme']) {
    assert.equal(game.remodel({ ...game.s, [k]: 1 }), false);
    assert.ok(game.purchase(k + 1));
    assert.equal(game.purchase(k + 1), false);
    assert.equal(game.s[k], 0);
    assert.ok(game.remodel({ ...game.s, [k]: 1 }));
    assert.equal(new Game().s[k], 1);
    assert.ok(game.remodel({ ...game.s, [k]: 0 }));
    assert.equal(game.s.stock[k + 1], 1);
  }
  for (const patch of [{ hob: 1 }, { table: 17 }, { chair: 1 }, { floor0: 0 }, { theme1: 2 }, { inventado: 1 }]) {
    assert.equal(parseSave(JSON.stringify({ ...game.s, stock: { ...game.s.stock, ...patch } })), null);
  }
});

test('La fama sigue al plano guardado y se conserva al recargar', () => {
  const game = new Game({ ...fresh(), cash: 10_000 });
  const original = I.fame(game.s);
  const additions = [make('cactus', 0, 0), make('pie', 0, 1), make('vela', 0, 2)];
  for (const p of additions) assert.ok(game.purchase(p.k));
  assert.equal(I.fame(game.s), original);
  assert.ok(game.remodel(draft(game, [...game.s.layout, ...additions])));
  const decorated = I.fame(game.s);
  assert.ok(decorated > original);
  assert.equal(I.fame(new Game().s), decorated);
  assert.ok(game.remodel(draft(game, L.initial())));
  assert.equal(I.fame(new Game().s), original);
  assert.equal(new Game().level, 1);
});

test('Las partidas anteriores al editor reciben un plano utilizable y conservan la caja y sus seis mesas', () => {
  const old = {
    version: 1, name: 'Canela', cash: 14792, recipes: [3, 4, 1, 0, 0, 0, 0, 0],
    floor: 1, lamps: 2, served: 320, tables: 2, pendingTips: [1, 0, 0, 15, 9, 0], savedAt: Date.now()
  };
  localStorage.setItem(Miga.key, JSON.stringify(old));
  const game = new Game();
  for (const field of ['name', 'cash', 'floor', 'lamps', 'served']) {
    assert.deepEqual(game.s[field], old[field]);
  }
  assert.deepEqual(game.s.recipes.slice(0, 8), old.recipes);
  assert.equal(game.s.stock.table, 6);
  assert.equal(game.s.stock.floor1, 1);
  assert.equal(game.s.stock.lamps2, 1);
  assert.ok(I.canPlace(game.s, game.s.stock, game.s.land));
  assert.equal(game.seats.length, 6);
  assert.deepEqual(game.seats.map(a => a.tip), old.pendingTips);
  assert.ok(game.save());
  assert.deepEqual(new Game().s.layout, game.s.layout);
});
