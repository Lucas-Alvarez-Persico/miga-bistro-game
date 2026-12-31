(() => {
  'use strict';

  // HTMLAudio también lee la pista al abrir el juego directamente desde el disco.
  const music = new Audio('audio/miga.mp3');
  music.preload = 'none';
  music.loop = true;
  music.volume = 0.51;
  const Context = window.AudioContext || window.webkitAudioContext;
  let ctx, bus, unlocked = false, hidden = false, musicOn = true, effectsOn = true;

  function syncMusic() {
    if (!unlocked || hidden || !musicOn) music.pause();
    else if (music.paused) music.play().catch(() => {}); // Se reintenta con el próximo gesto.
  }

  function unlock() {
    unlocked = true;
    if (hidden) return;
    syncMusic();
    if (!Context || !effectsOn) return;
    if (!ctx) {
      ctx = new Context({ latencyHint: 'interactive' });
      bus = ctx.createGain();
      bus.connect(ctx.destination);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  // Sintetizamos una vez cada efecto al primer uso. Cada golpe combina el
  // transitorio, la resonancia del material y un pequeño cambio de afinación.
  const cache = new Map(), recent = new Map();
  const rate = 24000;
  function makeEffect(name) {
    const samples = new Float32Array(rate);
    let length = 0;
    function layer(delay, duration, gain, signal, attack = .001) {
      const start = Math.round(delay * rate), count = Math.round(duration * rate);
      length = Math.max(length, start + count);
      for (let i = 0; i < count; i++) {
        const t = i / rate, x = i / count;
        const env = Math.min(t / attack, 1) * (1 - x) ** 3;
        samples[start + i] += gain * env * signal(t, x);
      }
    }
    function ring(delay, duration, freq, gain, from = freq) {
      const step = 2 * Math.PI / rate;
      let phase = 0;
      layer(delay, duration, gain, (t, x) => {
        phase += step * (freq + (from - freq) * (1 - x) ** 4);
        return Math.sin(phase);
      });
    }
    function brush(delay, duration, gain, softness, attack) {
      let low = 0, air = 0;
      layer(delay, duration, gain, () => {
        low += (2 * Math.random() - 1 - low) * softness;
        air += (low - air) * .05;
        return low - air;
      }, attack);
    }
    function wood(time, freq, gain) {
      ring(time, .08, freq, gain, freq * 1.15);
      ring(time, .045, freq * 2.71, .45 * gain);
      ring(time, .03, freq * 4.85, .21 * gain);
      brush(time, .041, .9 * gain, .65, .0007);
    }
    function ceramic(time, freq, gain, duration) {
      ring(time, duration, freq, gain);
      ring(time, duration * .76, freq * 1.023, gain * .32);
      ring(time, duration * .39, freq * 2.37, gain * .42);
      ring(time, duration * .21, freq * 3.71, gain * .2);
      brush(time, .024, gain, .73, .0006);
    }
    function cork(time, freq, gain) {
      ring(time, .095, freq, gain, freq * .36);
      ring(time, .056, freq * 1.95, gain * .26, freq);
      brush(time, .055, gain * .59, .31, .003);
    }
    switch (name) {
      case 'tap':
        wood(0, 475, .09);
        ring(.004, .072, 225, .051, 360);
        break;
      case 'pop':
        cork(0, 732, .124);
        break;
      case 'coin':
        wood(0, 738, .05);
        ceramic(.002, 1428, .063, .18);
        ceramic(.057, 1930, .071, .32);
        ring(.059, .14, 4010, .012);
        break;
      case 'serve':
        // Plato sobre la mesa, cubiertos y un breve deslizamiento.
        brush(0, .178, .097, .19, .024);
        wood(.027, 210, .094);
        ceramic(.029, 968, .057, .26);
        ceramic(.081, 1843, .035, .15);
        ceramic(.112, 1677, .022, .14);
        break;
      case 'buy':
        // Palanca, timbre y cierre del cajón de la caja registradora.
        wood(0, 382, .13);
        brush(.023, .17, .139, .32, .026);
        ceramic(.077, 1343, .092, .53);
        ring(.078, .45, 2217, .036);
        wood(.161, 181, .088);
        wood(.185, 290, .049);
        break;
      case 'level':
        // Corcho, confeti y destellos.
        cork(0, 390, .165);
        brush(.014, .57, .179, .21, .035);
        for (let i = 0; i < 11; i++) {
          const t = .05 + i * .041 + Math.random() * .025;
          ceramic(t, 1080 + 147 * i + Math.random() * 380, .054 - i * .0034, .38);
        }
        break;
      case 'combo':
        cork(0, 670, .13);
        cork(.053, 997, .102);
        cork(.104, 1632, .066);
        brush(.013, .248, .058, .42, .026);
        break;
      case 'error':
        wood(0, 236, .097);
        ring(.006, .153, 138, .104, 301);
        ring(.014, .137, 285, .05, 652);
        break;
      case 'bell':
        wood(0, 491, .052);
        ceramic(.008, 1129, .085, .78);
        ring(.008, .69, 1136, .028);
        ring(.008, .52, 1858, .043);
        break;
      case 'open':
      case 'close': {
        const open = name === 'open';
        brush(0, .203, .201, .17, .039);
        brush(.016, .133, .059, .61, .028);
        ring(.006, .145, open ? 486 : 201, .064, open ? 175 : 380);
        wood(.077, open ? 567 : 254, .069);
        break;
      }
      default: return;
    }
    const buffer = ctx.createBuffer(1, length, rate);
    buffer.getChannelData(0).set(samples.subarray(0, length));
    cache.set(name, buffer);
    return buffer;
  }

  function play(name) {
    if (!ctx || !effectsOn || hidden) return;
    const now = ctx.currentTime;
    if (now - (recent.get(name) ?? -1) < .055) return;
    const buffer = cache.get(name) || makeEffect(name);
    if (!buffer) return;
    recent.set(name, now);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = .966 + .068 * Math.random();
    source.connect(bus);
    source.start();
  }

  window.MigaAudio = {
    unlock, play,
    get hasMusic() { return !music.error; },
    setMusic(on) {
      musicOn = !!on;
      syncMusic();
    },
    setSfx(on) {
      effectsOn = !!on;
      if (bus) bus.gain.setTargetAtTime(effectsOn ? 1 : 0, ctx.currentTime, .006);
      if (effectsOn && unlocked) unlock();
    },
    pause(on) {
      hidden = !!on;
      if (hidden && ctx) ctx.suspend().catch(() => {});
      if (unlocked && !hidden) unlock();
      else syncMusic();
    }
  };
})();
