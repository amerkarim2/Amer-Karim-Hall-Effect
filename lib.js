/* Amer Karim - Hall Effect
 * The Hall voltage across a current carrying strip in a magnetic field, the
 * carrier density it measures, and why metals give microvolts. No DOM.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports) {
    module.exports = factory();
  } else {
    root.HallEffect = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var E = 1.602176634e-19;

  var MATERIALS = [
    { key: 'copper', label: 'نحاس', n: 8.5e28 },
    { key: 'silver', label: 'فضة', n: 5.9e28 },
    { key: 'aluminium', label: 'ألومنيوم', n: 6.0e28 }
  ];

  function num(value, name) {
    var n = typeof value === 'string' ? Number(value) : value;
    if (typeof n !== 'number' || !isFinite(n)) {
      throw new TypeError(name + ' must be a number');
    }
    return n;
  }

  function positive(value, name) {
    var n = num(value, name);
    if (n <= 0) {
      throw new Error('The ' + name + ' must be above zero');
    }
    return n;
  }

  function hall(currentA, fluxT, thicknessMm, n) {
    var i = positive(currentA, 'current');
    var b = positive(fluxT, 'flux density');
    var t = positive(thicknessMm, 'thickness') / 1000;
    var density = positive(n, 'number density');
    var voltage = b * i / (density * E * t);
    return {
      currentA: i,
      fluxT: b,
      thicknessM: t,
      numberDensity: density,
      hallVoltageV: voltage,
      hallVoltageUv: voltage * 1e6,
      hallVoltageMv: voltage * 1e3
    };
  }

  function densityFromVoltage(currentA, fluxT, thicknessMm, voltageV) {
    var i = positive(currentA, 'current');
    var b = positive(fluxT, 'flux density');
    var t = positive(thicknessMm, 'thickness') / 1000;
    var v = positive(voltageV, 'Hall voltage');
    return {
      numberDensity: b * i / (E * t * v),
      carriersPerCm3: (b * i / (E * t * v)) / 1e6
    };
  }

  function materials(currentA, fluxT, thicknessMm) {
    var i = currentA === undefined ? 1 : currentA;
    var b = fluxT === undefined ? 0.5 : fluxT;
    var t = thicknessMm === undefined ? 0.1 : thicknessMm;
    return MATERIALS.map(function (m) {
      var row = hall(i, b, t, m.n);
      return {
        key: m.key,
        label: m.label,
        numberDensity: m.n,
        hallVoltageUv: row.hallVoltageUv
      };
    });
  }

  return {
    elementaryCharge: E,
    materialList: MATERIALS,
    hall: hall,
    densityFromVoltage: densityFromVoltage,
    materials: materials
  };
});
