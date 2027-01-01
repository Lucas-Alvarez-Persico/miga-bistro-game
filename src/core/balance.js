// Miga Bistró · economía de un local. Los importes se expresan en monedas.
(() => {
  'use strict';
  if(typeof window==='undefined')require('../../generated/content.js');
  const menu = MigaContent.dishes.map(d=>[d.name,d.base,d.cost,d.level]);
  const themes = ['#569e85','#e97472','#7793c6','#ec9850'].map((color,i)=>{
    const {name,price,level}=MigaContent.items.find(d=>d.id==='theme'+i);
    return [name,price,level,color];
  });

  // El personal se especializa durante toda la partida. Se abren dos
  // mejoras nuevas por nivel y una adicional a mitad de camino.
  const training = [1, 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 6, 6, 7, 7];
  const rounded = value => {
    const step = 5 * 10 ** Math.max(0, Math.floor(Math.log10(value)) - 2);
    return Math.round(value / step) * step;
  };
  const costs = initial => training.map((_, n) => rounded(initial * 1.98 ** n));
  // Cada contratación automatiza un paso del servicio. Antes lo hace el jugador.
  const hires = ['waiter', 'chef', 'cashier'];
  const needs = {cook:'chef', run:'waiter', help:'waiter'};
  // La cocina tiene tres secciones. Cada una arranca con el equipo más simple
  // y mejora solo los platos que se preparan en ella.
  const stations = {
    dough: {name:'Masas', tiers:['Palo de amasar','Amasadora de mesa','Laminadora','Obrador profesional'],
      minis:['medialunas','empanadas','noquis','torta']},
    oven: {name:'Horno', tiers:['Horno sencillo','Horno de convección','Horno de barro','Horno de tres pisos'],
      minis:['tostado','flan','milanesa']},
    coffee: {name:'Cafetería', tiers:['Cafetera sencilla','Espresso de un grupo','Espresso de dos grupos','Máquina de barista'],
      minis:['cafe']}
  };
  const equipment = {speed:.15, value:.08, tips:.06};
  const stationOf = mini => Object.keys(stations).find(k => stations[k].minis.includes(mini)) || 'oven';
  const upgrades = {
    waiter: ['Tito, el mozo', [120], [2]],
    chef: ['Coco, el chef', [400], [3]],
    cashier: ['Olivia, la cajera', [1_500], [4]],
    cook: ['Ritmo del chef', costs(100), training],
    run: ['Servicio', costs(120), training],
    help: ['Segundo mozo', [4_800], [3]],
    jar: ['Frasco de propinas', [800, 8_500, 42_000, 185_000], [2, 3, 4, 6]],
    dough: ['Masas', [260, 7_500, 95_000], [2, 4, 6]],
    oven: ['Horno', [450, 12_000, 140_000], [3, 5, 7]],
    coffee: ['Cafetería', [320, 9_000, 110_000], [2, 4, 6]],
    plots: ['Terreno', [3_200, 48_000, 310_000], [3, 5, 7]]
  };

  // Las ganancias crecen por escalones. Llegar al próximo múltiplo de
  // cinco puede rendir más que empezar a invertir en una receta cara.
  const dishCap = 25;
  function dishMultiplier(n) {
    return (1 + .16 * Math.max(0, n - 1)) * 1.5 ** Math.floor(n / 5);
  }
  function dishCost(i, n) {
    if (n >= dishCap) return null;
    return n === 0 ? menu[i][2] : rounded(menu[i][1] * 8 * 1.55 ** (n - 1));
  }

  // Experiencia del bistró. Cada cliente atendido suma un punto.
  const levels = [0, 10, 30, 100, 280, 700, 1_600, 3_300];

  // La fama depende del salón actual. Cada nivel acerca más rápido a los
  // clientes, y el mejor gatito de la suerte comprado multiplica ese ritmo.
  const fame = [0, 25, 60, 110, 180, 270, 380, 500];
  const fameBonus = .15;
  const famePicks = 2;
  const arrivalWait = 18;
  // Van de menor a mayor: hay que comprar cada uno para llegar al siguiente.
  const luck = {'gato-cobre':1.1, suerte:1.2, 'gato-oro':1.35, 'gato-diamante':1.5};
  const openingCost = 5_000_000;
  const openingPlates = 4_500;
  const bonusPerStar = .5;
  const errands = [
    ['Atendé 3 clientes', 'served', 3, 40, 'Tocá el pedido para cocinarlo, tocalo de nuevo cuando esté listo para servirlo y, al final, tocá la moneda para cobrar.'],
    ['Mejorá un plato', 'recipes', 1, 45, 'En Carta, subí de nivel cualquiera de tus recetas.'],
    ['Juntá 3 propinas', 'tips', 3, 60, 'Tocá las monedas doradas sobre las mesas.'],
    ['Contratá al mozo', 'waiter', 1, 60, 'En nivel 2, contratá a Tito en Equipo para que lleve los platos por vos.'],
    ['Activá la hora pico', 'rush', 1, 85, 'Llená la campana atendiendo pedidos y juntando propinas. Tocala cuando brille.'],
    ['Sumá una mesa', 'tables', 1, 160, 'Comprá y colocá una mesa y una silla en Salón, con Editar.'],
    ['Contratá al chef', 'chef', 1, 200, 'En nivel 3, contratá a Coco en Equipo para que cocine sin que toques cada pedido.'],
    ['Aprendé el flan', 'flan', 1, 450, 'Desbloqueá el flan con dulce en la Carta.'],
    ['Contratá a la cajera', 'cashier', 1, 600, 'En nivel 4, contratá a Olivia en Equipo. Con los tres, el bistró funciona solo.'],
    ['Contratá otro mozo', 'help', 1, 850, 'Buscá a la segunda moza en Equipo.'],
    ['Cambiá el ambiente', 'decor', 1, 900, 'Comprá un piso, mantel, iluminación o color en Salón, con Editar.'],
    ['Serví 250 platos', 'served', 250, 1_600, 'Cada comensal atendido suma un plato.'],
    ['Conocé a los 12 vecinos', 'known', 12, 2_500, 'A medida que subís de nivel, nuevos vecinos visitan el bistró.'],
    ['Hacé 45 mejoras de receta', 'recipes', 45, 6_500, 'Subí de nivel tus recetas. Cada mejora cuenta.'],
    ['Activá 20 horas pico', 'rush', 20, 12_000, 'Ayudá a tu equipo y usá la campana cada vez que esté lista.'],
    ['Aprendé la milanesa', 'mila', 1, 35_000, 'Buscá la milanesa napolitana en la Carta.'],
    ['Aprendé la Torta Miga', 'cake', 1, 90_000, 'Desbloqueá la última receta en la Carta.'],
    ['Agrandá el salón', 'plots', 3, 165_000, 'Comprá los tres terrenos que rodean el local.'],
    ['Conseguí una estrella', 'stars', 1, 550, 'Abrí tu próximo bistró desde Barrio.']
  ];
  globalThis.MigaBalance = {
    menu, themes, hires, needs, stations, equipment, stationOf, upgrades, levels, errands, dishCap, dishCost,
    dishMultiplier, fame, fameBonus, famePicks, arrivalWait, luck, openingCost, openingPlates, bonusPerStar
  };
})();
