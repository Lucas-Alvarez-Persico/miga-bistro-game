const test = require('node:test');
const assert = require('node:assert/strict');
const Climate = require('../src/core/climate.js');
// El juego usa solo la primavera. Estas pruebas cuidan el año entero, que está listo para volver.
const inUse = [...Climate.active];
const year = t => {Climate.active.splice(0, 4, 0, 1, 2, 3); t.after(() => Climate.active.splice(0, 4, ...inUse));};
const at = (day, second) => Climate.read((day - 1) * 300 + second);

test('Por ahora siempre es primavera, sin avisos de cambio', () => {
  for (let day = 1; day <= 40; day++) {
    assert.equal(at(day, 150).name, 'primavera');
    assert.notEqual(at(day, 150).kind, 'nieve');
    assert.equal(Climate.arrival(day), '');
  }
});

test('Las estaciones cambian cada cuatro días y dan la vuelta', t => {
  year(t);
  const names = Array.from({length: 17}, (_, i) => at(i + 1, 0).name);
  assert.deepEqual(names, [...Array(4).fill('primavera'), ...Array(4).fill('verano'), ...Array(4).fill('otoño'), ...Array(4).fill('invierno'), 'primavera']);
  assert.equal(Climate.arrival(1), '');
  assert.equal(Climate.arrival(5), 'Llegó el verano');
  assert.equal(Climate.arrival(6), '');
  assert.equal(Climate.arrival(17), 'Llegó la primavera');
});

test('El clima entra y se va de a poco, y nieva solo en invierno', t => {
  year(t);
  const wet = new Set();
  for (let day = 1; day <= 160; day++) {
    let before = 0;
    for (let second = 0; second < 300; second++) {
      const {kind, strength, name} = at(day, second);
      assert.ok(strength >= 0 && strength <= 1);
      assert.ok(Math.abs(strength - before) < .09, 'salto el día ' + day);
      before = strength;
      assert.equal(kind, strength ? name === 'invierno' ? 'nieve' : 'lluvia' : '');
      if (strength) wet.add(day);
    }
    assert.equal(before, 0, 'el día ' + day + ' termina despejado');
  }
  assert.ok(!wet.has(1));
  assert.ok(wet.size > 40 && wet.size < 90, String(wet.size));
  // El mismo momento siempre da el mismo clima.
  assert.deepEqual(at(9, 120), at(9, 120));
});
