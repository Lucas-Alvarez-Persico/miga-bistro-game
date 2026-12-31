// Miga Bistró — hand-drawn menu. Coordinates use the width of a saucer as 100.
(() => {
  'use strict';
  const ink = '#643626', crust = '#873914', toast = '#bc5a1c';
  const cream = '#fff2cf', white = '#fffdf1', pale = '#fff6db';
  const teal = '#4e9988', berry = '#ee4430', green = '#60903a';
  const shadow = '#72362f40';

  function paint(ctx, id) {
    const c = ctx;
    c.lineJoin = c.lineCap = 'round';
    const path = (data, color, edge, width = 2.25) => {
      const p = new Path2D(data);
      if (color) { c.fillStyle = color; c.fill(p); }
      if (edge) { c.lineWidth = width; c.strokeStyle = edge; c.stroke(p); }
    };
    const stroke = (data, col, width) => path(data, null, col, width);
    const oval = (x, y, rx, ry, col, edge, w = 2.25, tilt = 0) => {
      c.beginPath();
      c.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2);
      if (col) { c.fillStyle = col; c.fill(); }
      if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(); }
    };
    const place = (x, y, angle, size, draw) => {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(size, size);
      draw();
      c.restore();
    };
    const glaze = (y, h, top, base) => {
      const g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, top);
      g.addColorStop(1, base);
      return g;
    };

    // A flared rim, one stripe of coloured slip and a small reflected light.
    function plate(y = 7, band = teal) {
      oval(1, y + 5.5, 47, 27, '#4e211e30');
      oval(0, y + 2.6, 47.7, 27.1, '#d8b9a0', ink, 2.4);
      oval(0, y, 47.7, 27, white, ink, 2);
      oval(0, y, 43.5, 23.4, null, band, 1.7);
      oval(0, y + .3, 38.5, 20.2, '#efdac0');
      oval(0, y + 1.6, 37.7, 19.2, '#fff4da');
      place(0, y, 0, 1, () => {
        stroke('M-26 18.8 Q-20 21 -17 21.5 M-13 22.3 L-11 22.6', '#ffffff8a', 1.8);
      });
    }

    function leaves() {
      path('M0 2 Q-13 4 -16 -8 Q-4 -13 0 2 M-1 2 Q-4 -11 11 -12 Q14 1 -1 2', '#88c440', '#416226', 1.9);
      path('M0 1 Q-10 4 -15 -7 Q-6 -2 0 1 Q7 -3 11 -10 Q9 1 0 1', green);
      stroke('M-1 3 L-10 -4 M-1 2 L6 -7', '#427132', 1.4);
      stroke('M0 -5 L3 -8 M-11 -7 L-8 -7', '#d0ec7c', 1.5);
    }

    function crescent() {
      // Tapered horns, a rolled central section and layers of butter pastry.
      path('M-29 7 Q-30 -2 -25 -7 Q-24 -12 -16 -13 Q-14 -18 -7 -17 Q1 -22 8 -18 Q16 -18 19 -12 Q27 -10 27 -3 Q33 6 26 13 Q21 19 17 14 Q20 7 11 5 Q7 9 0 8 Q-6 10 -12 6 Q-21 7 -19 13 Q-24 19 -29 7 Z', glaze(-16, 29, '#dc661a', '#ffb632'), crust, 2.7);
      path('M-28 4 Q-23 6 -20 1 Q-18 -2 -13 1 Q-2 5 14 0 Q23 -1 27 6 Q26 11 20 13 Q22 6 11 4 Q7 8 -1 7 Q-7 9 -12 5 Q-21 5 -21 12 Q-25 13 -28 4', '#bc4e16');
      path('M-26 -4 Q-24 -11 -16 -12 Q-22 -3 -15 5 Q-22 3 -26 -4 M18 -11 Q26 -9 26 -4 Q26 2 18 5 Q23 -2 18 -11', '#ffcb53');
      stroke('M-26 -5 Q-27 0 -20 5 M-16 -13 Q-20 -3 -13 5 M18 -12 Q21 -4 14 4 M26 -4 Q28 2 21 6 M-28 6 L-24 9 M27 6 L24 9', '#a54613', 1.55);
      path('M-11 -15 Q-1 -23 11 -16 Q12 -4 7 5 Q1 8 -6 6 Q-12 -5 -11 -15Z', glaze(-15, 21, '#f0831c', '#ffbd36'), '#a84714', 1.8);
      stroke('M-16 -8 Q-15 -12 -13 -12 M13 -13 Q16 -11 16 -8 M-23 -6 L-21 -8 M21 -7 L23 -5', '#fff196', 2.7);
      stroke('M-7 -12 Q-3 -16 2 -15 M6 -14 L7 -13', '#fff8b7', 3.2);
      stroke('M-6 0 Q0 3 6 0 M-14 -1 L-11 2 M12 1 L15 -2', '#ffe685', 2.1);
      stroke('M-8 -8 L-5 -9 M1 -12 L3 -12 M4 -5 L6 -6', '#ffd557', 1.4);
    }
    function medialunas() {
      plate(5);
      oval(-2, 8, 37, 15.5, shadow);
      place(-10, -10, -.24, .99, crescent);
      oval(7, 10, 30, 11, shadow);
      place(9, 8, -.32, 1.03, crescent);
      for (const [x, y, r] of [[-27, 13, 1.4],[-24, 16, .85],[29, 17, 1.25],[24, 20, 1]]) oval(x, y, r, .8*r, '#c26a23');
      place(24, -11, .26, .86, leaves);
    }

    function sandwich() {
      // A triangle with an open face of folded ham and melting cheese.
      path('M-32 -7 L18 -19 L32 6 L32 13 Q32 16 26 16 L-30 1 Q-34 0 -32 -7 Z', '#df782c', crust, 2.4);
      path('M-30 -4 L29 10 L29 14 L-30 0 Z', '#ffdfa0');
      path('M-32 -6 Q-35 -10 -30 -10 L27 2 Q34 2 34 6 Q36 11 31 12 Q26 13 21 9 Q17 7 12 9 Q7 10 3 7 L-20 1 Q-29 2 -32 -6Z', '#f07574', '#8f3634', 1.8);
      stroke('M-27 -4 Q-20 -2 -16 -3 L4 3 M21 6 Q28 10 30 7', '#ffb6a1', 2.7);
      path('M-32 -11 L17 -26 L32 -1 L30 7 L23 6 Q20 6 20 11 Q18 16 15 11 L14 5 L-9 -1 L-13 2 L-20 -4 L-32 -7Z', '#ffca24', '#ba5e14', 1.6);
      path('M-32 -18 L15 -31 Q18 -32 20 -29 L32 -7 L32 4 L-32 -11Z', '#fff0bb', crust, 2);
      path('M-32 -18 L16 -31 Q18 -32 20 -29 L32 -5 Q33 -2 30 -2 L-32 -16 Q-35 -17 -32 -18Z', glaze(-31, 28, '#ed9744', '#ffc76b'), crust, 2.1);
      stroke('M-29 -17 L16 -28 L27 -6 L-26 -17', '#ffe193', 2.7);
      stroke('M-15 -20 L-11 -16 M-6 -22 L1 -14 M4 -24 L14 -11 M14 -26 L24 -9', '#bb5d20', 2.6);
      stroke('M-25 -11 L-21 -10 M-15 -9 L-13 -8 M1 -5 L3 -5 M22 0 L25 0', '#e8a251', 1.8);
    }
    function tostado() {
      plate(7, '#d46642');
      oval(2, 13, 35, 12, shadow);
      place(4, 2, .03, 1.02, sandwich);
      c.save();
      c.scale(-1, 1);
      place(2, 15, -.1, .94, sandwich);
      c.restore();
      stroke('M-5 -8 L-9 -35', ink, 2.4);
      oval(-7, -22, 8.4, 6, '#80a937', '#55631d', 1.9, -.26);
      oval(-11, -23, 2.8, 3.4, '#db5034', '#993c1e', 1.2);
      stroke('M-7 -25 L-5 -25.4', '#ebf48f', 2.3);
    }

    function cafe() {
      plate(14);
      oval(-3, 19, 29, 13, shadow);
      path('M22 -10 C52 -26 55 11 21 13 L20 6 C44 6 44 -12 24 -3 Z', '#fffee9', ink, 2.7);
      stroke('M27 10 Q42 7 45 -4', '#c8baa4', 2.1);
      path('M-37 -14 Q-36 22 -11 25 Q25 29 28 -14 Z', glaze(-8, 33, white, '#f3d5b0'), ink, 2.8);
      path('M22 -3 Q16 14 -8 22 C10 25 22 15 25 -4', '#d7ad8c');
      stroke('M-32 1 C-18 18 14 15 24 1 M-29 7 Q-7 25 21 6', teal, 2.1);
      stroke('M-30 -3 L-27 2 M-23 7 L-21 8', '#fff', 3.4);
      oval(-4, -15, 33, 19.5, white, ink, 2.6);
      oval(-4, -14.5, 28.7, 15.9, glaze(-30, 32, '#9b481f', '#e39942'), '#995022', 1.8);
      oval(-4, -14, 25.6, 13.1, '#b76025', '#f9b962', 1.4);
      path('M-14 -10 Q-14 -13 -10 -14 Q-5 -20 0 -15 Q8 -13 6 -9 Q4 -6 -2 -7 Q-4 -8 -8 -7 Q-14 -6 -14 -10Z', white);
      for (const [x, y, a] of [[-17, -15, -.68],[-9, -20, -.28],[1, -20, .28],[9, -15, .68]]) oval(x, y, 3, 3.7, white, null, 0, a);
      stroke('M-25 -14 L-24 -12 M14 -19 Q20 -17 18 -13 M-15 -25 L-13 -25.5', '#ffda95', 1.6);
      stroke('M-32 -21 Q-29 -25 -22 -27', '#ffffff', 2.5);
    }

    // Two swirls of the same pâtissier’s piping bag, one cream and one dulce.
    function swirl(dulce = false) {
      const a = dulce ? '#8e3513' : '#dda46b', b = dulce ? '#c75b20' : white;
      const shine = dulce ? '#ffac60' : '#ffffff';
      path('M-13 -1 Q-16 -5 -10 -9 Q-13 -13 -7 -16 Q-3 -18 -6 -22 Q5 -24 8 -15 Q13 -14 11 -8 Q17 -3 12 1 Q7 6 -1 5 Q-10 5 -13 -1 Z', b, dulce ? ink : '#a65f39', 2);
      path('M-13 -3 C-10 4 5 -1 11 -8 Q4 4 -9 3 Z M-10 -10 Q0 -8 6 -16 Q3 -6 -10 -10', a);
      stroke('M-8 -4 Q-3 -4 1 -7 M-5 -13 Q-1 -13 0 -17 M6 0 L9 -2', shine, 2.5);
    }
    function flan() {
      plate(10, '#5a9ba1');
      oval(0, 11, 36, 17, '#9b3910', crust, 1.6);
      oval(-2, 13, 33, 14, '#d76c0f');
      stroke('M-26 19 Q-20 23 -11 24 M-5 25 L-1 25', '#ffb52e', 2.6);
      path('M-21 -18 L19 -18 L26 6 C28 25 -28 25 -26 6 Z', glaze(-15, 33, '#ffae27', '#ffef91'), crust, 2.5);
      path('M16 -8 L19 7 Q20 13 9 16 Q25 14 25 6 L20 -13Z', '#e6891d');
      stroke('M-11 -3 L-12 6 M-7 -2 L-8 3 M-11 10 L-10 10.5', '#fff9bf', 3.2);
      stroke('M6 -2 L7 8', '#efa42e', 2.6);
      path('M-21 -18 C-21 -33 21 -32 21 -18 Q24 -13 20 -11 Q17 -9 17 -6 Q14 0 11 -4 Q9 -8 5 -7 L-11 -8 Q-14 -6 -15 -3 Q-18 1 -20 -4 Z', '#bf4512', crust, 2);
      oval(0, -18.5, 20, 9.4, glaze(-27, 19, '#8d2c11', '#dd5714'));
      stroke('M-15 -19 Q-12 -23 -5 -23 M-1 -24 L1 -24 M-13 -13 Q-9 -11 -1 -11', '#ffb947', 2.4);
      place(25, 12, .1, .94, () => swirl(true));
      place(-25, 11, -.1, 1, swirl);
      stroke('M-28 -12 Q-28 -22 -21 -24', ink, 2);
      oval(-28, -12, 6.8, 6.5, berry, '#852f21', 2);
      oval(-30, -14, 2, 1.5, pale);
    }

    function empanada() {
      path('M-33 6 C-29 -9 -13 -20 6 -17 Q25 -15 34 8 Q33 15 19 16 Q1 18 -15 15 Q-35 12 -33 6 Z', glaze(-15, 31, '#ffb533', '#ffe892'), crust, 2.8);
      path('M-31 7 Q-26 13 -5 13 Q19 14 30 5 Q34 8 29 11 Q18 18 -12 14 Q-26 12 -31 7 Z', '#e18b32');
      for (let i = 0; i < 11; i++) {
        const a = ((i - 5) / 5) * 1.43;
        place(30 * Math.sin(a), 8 - 25 * Math.cos(a), a * .88, 1, () => {
          path('M-5 2 Q-6 -6 3 -4 L6 -1 Q3 5 -5 2', '#f49b32', '#964013', 1.8);
          stroke('M-3 .5 Q0 0 1 -2', '#ffe07a', 2.4);
        });
      }
      path('M-22 2 Q-6 -16 14 -6 Q24 1 26 5 Q-5 16 -22 2', '#fcb339');
      stroke('M-17 1 Q-13 -4 -7 -4 M-3 -5 L-1 -5', '#fff99e', 3.4);
      for (const [x, y, r] of [[11, -2, 3.6],[-6, 4, 2],[-17, 6, 1.4],[17, 3, 1.5],[8, 2, 1],[1, -1, 1.2]]) oval(x, y, r, .65*r, '#b7581c');
    }
    function empanadas() {
      plate(7, '#dc6940');
      oval(1, 10, 36, 15, shadow);
      place(-4, -10, -.12, 1, empanada);
      place(7, 10, -.25, 1, empanada);
      // A little pot of salsa criolla.
      path('M-42 6 L-14 6 Q-15 22 -28 21 Q-42 20 -42 6', '#f0ddbd', ink, 2);
      oval(-28, 6, 14.5, 8.5, white, ink, 2.2);
      oval(-28, 6.8, 11, 5.8, '#df4026', crust, 1.3);
      stroke('M-35 6 L-32 7 M-28 9 L-26 9 M-25 5 L-23 5', '#ffa450', 2.5);
      stroke('M-30 4 L-28 5 M-23 9 L-21 8', '#79af2e', 2.4);
    }

    function gnocchi() {
      path('M-10 -2 Q-9 -8 0 -8 Q11 -7 10 2 Q9 9 0 8 Q-12 8 -10 -2 Z', '#ffd460', '#924615', 1.9);
      path('M-9 0 Q-8 6 0 6 Q7 5 9 0 Q9 9 -3 7 Q-9 7 -9 0', '#e79024');
      stroke('M-4 -5 Q-6 -1 -4 3 M0 -6 Q-2 -2 0 3 M4 -5 Q2 -2 4 2', '#dd8522', 1.6);
      stroke('M-7 -2 L-6 -4 M-3 -2 L-2 -5 M1 -3 L2 -5 M5 -3 L6 -4', '#fff9b4', 1.9);
    }
    function pasta() {
      path('M-43 5 Q-37 37 0 36 Q38 36 43 5Z', glaze(15, 21, '#e4ac8a', white), ink, 2.6);
      plate(4, '#d65f42');
      oval(0, 4, 39.5, 20.2, '#c73017', '#a13b17', 1.8);
      for (const [x, y, angle] of [[-24,-9,-.5],[-9,-15,.45],[9,-14,-.1],[24,-9,.6],[-29,3,.2],[-15,-1,.4],[4,-5,-.4],[20,0,.4],[29,6,-.5],[-19,12,.38],[0,13,-.17],[17,13,.51]]) {
        place(x, y, angle, 1, gnocchi);
      }
      path('M-24 7 Q-29 3 -23 0 Q-21 -6 -12 -4 Q-5 -12 4 -9 Q12 -10 15 -5 Q25 -5 24 0 Q27 6 19 7 Q17 12 12 9 Q10 4 5 6 Q-1 8 -2 11 Q-6 15 -10 10 Q-11 6 -17 8 Q-21 11 -24 7', '#e6421d', '#ab2c12', 1.9);
      stroke('M-22 2 L-19 1 M-11 3 L-6 6 M13 1 L16 3 M15 -3 L19 -2', '#ff883e', 2.8);
      stroke('M-18 4 L-15 2 M-8 10 L-5 8 M-9 .5 L-7 1 M-13 -9 L-12 -11 M10 4 L13 6 M17 3 L21 2 M24 10 L26 9 M22 -7 L19 -9 M-28 -5 L-27 -7 M0 15 L4 13', pale, 2.2);
      place(2, -5, -.2, 1.2, leaves);
    }

    function fry() {
      path('M-3 9 L-3 -13 L0 -15 L4 -13 L3 10 L0 12 Z', '#ffbe24', '#a95117', 1.65);
      stroke('M-.6 -11 L-.6 6', '#fff183', 2);
    }
    function milanesa() {
      plate(6, teal);
      oval(0, 11, 36, 13, shadow);
      for (const [x, y, a] of [[-22,-7,-.9],[-16,-11,-.42],[-10,-11,.15],[-5,-10,-.4],[2,-15,-.15],[8,-11,-.26],[15,-10,.38],[24,-9,.65],[26,-6,1.14],[11,-8,.86],[-13,-5,-1.12]]) place(x, y, a, 1.03, fry);
      path('M-34 7 Q-35 1 -28 -3 Q-30 -8 -21 -9 Q-16 -13 -7 -11 Q-1 -14 7 -11 Q13 -13 19 -9 Q28 -10 28 -5 Q39 -4 37 7 Q39 15 27 16 Q20 22 10 20 Q3 25 -5 22 Q-16 26 -23 19 Q-34 19 -34 7 Z', '#d96921', crust, 2.6);
      path('M-30 3 Q-29 -7 -17 -7 Q-6 -13 10 -8 Q25 -9 30 -3 Q37 4 30 9 Q16 17 1 16 Q-15 20 -24 12 Q-31 10 -30 3', '#e43819', '#a33c18', 1.7);
      path('M-26 0 Q-22 -7 -14 -5 Q-9 -11 0 -8 Q7 -10 13 -6 Q23 -8 26 -2 Q32 3 24 5 Q23 11 17 8 Q13 6 11 12 Q10 20 6 16 Q4 10 2 11 Q-10 15 -14 10 Q-21 11 -21 7 Q-29 5 -26 0Z', glaze(-10, 23, '#fff9b1', '#ffdf6a'), '#bb5b17', 1.4);
      for (const [x, y, r] of [[-15,1,3],[19,-1,2],[-2,5,2.7],[11,3,1.6],[-9,-4,1.3],[4,8,1]]) oval(x,y,r,r*.75,'#ef992e');
      stroke('M-20 1 L-18 -1 M-13 6 L-7 8 M15 3 L17 3 M20 -4 L22 -3', '#fffeed', 2.6);
      stroke('M30 11 L32 9 M20 15 L22 14 M11 17 L13 17 M-5 20 L-3 19 M-17 18 L-14 19 M-26 14 L-28 12', '#ffbc36', 2.3);
      stroke('M-15 5 L-17 4 M-5 2 L-8 2 M15 -1 L14 1 M3 5 L5 4 M-11 -1 L-12 1', green, 2);
      place(2, -4, .06, .94, leaves);
      // Wedge of lemon.
      path('M-41 -2 Q-43 14 -31 17 Q-21 18 -18 10Z', '#ffbb24', crust, 1.8);
      path('M-40 -2 Q-38 10 -29 12 Q-24 13 -19 10Z', '#ffdd32', pale, 1.6);
      stroke('M-30 4 L-35 8 M-30 4 L-29 11 M-30 4 L-24 11', pale, 1.4);
    }

    function strawberry() {
      path('M-8 -4 Q-6 -10 0 -9 Q7 -10 9 -4 Q10 3 2 10 Q-1 12 -6 6 Q-10 2 -8 -4', berry, '#882d23', 2);
      path('M6 -5 Q10 0 2 8 L-1 8 Q5 2 6 -5', '#bc2020');
      stroke('M-5 -2 L-4 -4 M-3 3 L-3 3.5 M1 -2 L1 -1 M4 1 L4 1.5 M1 5 L1 5.1', '#ffcf8b', 2.1);
      place(.5, -6, .1, .55, leaves);
    }
    function torta() {
      plate(10, '#dc7258');
      oval(1, 14, 36, 14, shadow);
      path('M-33 -8 L33 -8 L33 9 C33 30 -33 30 -33 9Z', '#f9b657', crust, 2.5);
      path('M-32 -3 C-28 14 27 14 32 -3 L32 5 C29 22 -29 22 -32 5 Z', '#dc4232');
      path('M-32 1 C-28 18 28 18 32 1 L32 7 C29 24 -29 24 -32 7 Z', pale);
      stroke('M-16 18 L-13 19 M-5 20 L-4 20 M3 20 L7 20 M20 16 L23 15 M-28 13 L-26 14', '#c87832', 1.8);
      path('M-35 -9 C-35 -32 35 -32 35 -9 Q36 -3 30 1 Q29 8 25 7 Q22 7 21 3 L12 7 Q11 14 7 14 Q3 14 2 8 Q-9 7 -14 6 Q-15 11 -19 10 Q-22 10 -23 5 Q-36 2 -35 -9 Z', white, ink, 2.35);
      path('M-32 -7 Q-16 11 32 -6 Q25 6 5 6 Q-23 6 -32 -7', '#f8d4ac');
      place(-26, -10, -.28, .73, strawberry);
      place(26, -10, .38, .73, strawberry);
      // White chocolate cat, matching the café’s paw.
      path('M-16 -22 L-16 -36 Q-16 -41 -11 -38 L-5 -33 L4 -33 L12 -38 Q16 -41 16 -36 L16 -22 Q20 -8 0 -8 Q-20 -8 -16 -22Z', white, ink, 2.4);
      path('M-14 -29 L-14 -36 L-8 -31 M13 -29 L14 -36 L8 -31', '#f59279');
      for (const s of [-1, 1]) {
        oval(s * 7, -22, 1.9, 2.6, ink);
        oval(s * 11, -18, 3.3, 1.9, '#ffac93');
      }
      stroke('M-4 -17 Q-2 -15 0 -18 Q2 -15 4 -17 M-1 -19 L1 -19', ink, 1.45);
      place(-14, -7, -.12, .61, swirl);
      place(14, -7, .15, .63, swirl);
      place(1, -5, .36, .78, strawberry);
    }
    [medialunas, tostado, cafe, flan, empanadas, pasta, milanesa, torta][id]();
  }

  // El vapor se dibuja aparte para que también acompañe a los platos con imagen.
  // Usa la misma escala que paint: el ancho del plato es 100.
  function steam(c, id, time) {
    if ((id !== 2 && id !== 5) || !Number.isFinite(time)) return;
    c.save();
    c.strokeStyle = '#fffdf2';
    c.lineCap = 'round';
    c.lineWidth = 2.6;
    for (let i = 0; i < 2; i++) {
      const p = (time * .45 + i * .5) % 1;
      const left = i * 13 - 8;
      const base = (id === 2 ? -27 : -19) - p * 11;
      c.save();
      c.globalAlpha *= Math.max(0, .83 * Math.sin(Math.PI * p));
      c.beginPath();
      c.moveTo(left, base);
      c.bezierCurveTo(left + 6, base - 5, left - 4, base - 6, left, base - 10);
      c.stroke();
      c.restore();
    }
    c.restore();
  }
  // Tables serve the same dishes many times per frame. Stamp the stationary
  // artwork from a transparent texture and draw only the steam in real time.
  const tiles = new Map();
  function drawDish(c, id, x, y, size, time) {
    if (!(size > 0) || !Number.isFinite(size) || !Number.isInteger(id) || id < 0 || id > 7) return;
    c.save();
    c.translate(x, y);
    if (typeof document !== 'undefined' && document.createElement) {
      const transform = c.getTransform();
      const pixels = size * Math.hypot(transform.a, transform.b);
      const side = pixels < 66 ? 96 : pixels < 190 ? 256 : 512;
      const key = side + id;
      if (!tiles.has(key)) {
        const image = document.createElement('canvas');
        image.width = image.height = side;
        const pen = image.getContext('2d');
        pen.translate(side / 2, side / 2);
        pen.scale(side / 100, side / 100);
        paint(pen, id);
        tiles.set(key, image);
      }
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
      c.drawImage(tiles.get(key), -size / 2, -size / 2, size, size);
      c.scale(size / 100, size / 100);
    } else {
      c.scale(size / 100, size / 100);
      paint(c, id);
    }
    steam(c, id, time);
    c.restore();
  }
  window.drawDish = drawDish;
  window.drawSteam = steam;
})();
