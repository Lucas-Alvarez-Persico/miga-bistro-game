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
  const upgrades = {
    cook: ['Cocina', costs(100), training],
    run: ['Servicio', costs(120), training],
    help: ['Segundo mozo', [4_800], [3]],
    jar: ['Frasco de propinas', [800, 8_500, 42_000, 185_000], [2, 3, 4, 6]],
    plots: ['Ampliación de 4 × 4', [3_200, 48_000, 310_000], [3, 5, 7]]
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

  // Puntaje del mejor diseño aplicado. Reordenar o guardar conserva el nivel.
  const levels = [0, 25, 70, 145, 250, 380, 535, 720];
  const openingCost = 5_000_000;
  const openingPlates = 6_000;
  const bonusPerStar = .5;
  const errands = [
    ['Tocá 3 pedidos', 'touch', 3, 40, 'Tocá los globos con comida para adelantar la cocina.'],
    ['Mejorá un plato', 'recipes', 1, 45, 'En Carta, subí de nivel cualquiera de tus recetas.'],
    ['Juntá 3 propinas', 'tips', 3, 60, 'Tocá las monedas doradas sobre las mesas.'],
    ['Activá la hora pico', 'rush', 1, 85, 'Llená la campana atendiendo pedidos y juntando propinas. Tocala cuando brille.'],
    ['Sumá una mesa', 'tables', 1, 160, 'Comprá y colocá una mesa y una silla en Diseñar.'],
    ['Aprendé el flan', 'flan', 1, 450, 'Desbloqueá el flan con dulce en la Carta.'],
    ['Contratá otro mozo', 'help', 1, 850, 'Buscá a la segunda moza en Equipo.'],
    ['Cambiá el ambiente', 'decor', 1, 900, 'Comprá un piso, mantel, iluminación o color en Diseñar.'],
    ['Serví 250 platos', 'served', 250, 1_600, 'Cada comensal atendido suma un plato.'],
    ['Conocé a los 12 vecinos', 'known', 12, 2_500, 'A medida que subís de nivel, nuevos vecinos visitan el bistró.'],
    ['Hacé 45 mejoras de receta', 'recipes', 45, 6_500, 'Subí de nivel tus recetas. Cada mejora cuenta.'],
    ['Activá 20 horas pico', 'rush', 20, 12_000, 'Ayudá a tu equipo y usá la campana cada vez que esté lista.'],
    ['Aprendé la milanesa', 'mila', 1, 35_000, 'Buscá la milanesa napolitana en la Carta.'],
    ['Aprendé la Torta Miga', 'cake', 1, 90_000, 'Desbloqueá la última receta en la Carta.'],
    ['Agrandá el salón', 'plots', 3, 165_000, 'Comprá las tres ampliaciones desde Salón.'],
    ['Conseguí una estrella', 'stars', 1, 550, 'Abrí tu próximo bistró desde Barrio.']
  ];
  globalThis.MigaBalance = {
    menu, themes, upgrades, levels, errands, dishCap, dishCost,
    dishMultiplier, openingCost, openingPlates, bonusPerStar
  };
})();
