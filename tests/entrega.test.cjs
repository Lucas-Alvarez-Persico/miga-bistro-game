'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {nextVersion,checkDestination} = require('../tools/entrega.cjs');

test('Cada entrega avanza un parche y permite elegir un salto mayor', () => {
  assert.equal(nextVersion('2.0.0'), '2.0.1');
  assert.equal(nextVersion('2.3.9'), '2.3.10');
  assert.equal(nextVersion('2.3.9','minor'), '2.4.0');
  assert.equal(nextVersion('2.3.9','major'), '3.0.0');
  assert.equal(nextVersion('2.3.9','--actual'), '2.3.9');
  assert.throws(()=>nextVersion('2.3'));
  assert.throws(()=>nextVersion('2.3.9','otra'));
});

test('No se puede repetir una versión ni retroceder en una carpeta de entregas', t => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(),'miga-version-'));
  const old = path.join(base,'v2.0.10');
  fs.mkdirSync(old);
  t.after(()=>{fs.rmdirSync(old);fs.rmdirSync(base)});
  assert.throws(()=>checkDestination(base,'2.0.9'));
  assert.throws(()=>checkDestination(base,'2.0.10'));
  assert.equal(checkDestination(base,'2.0.11'),path.join(base,'v2.0.11'));
});
