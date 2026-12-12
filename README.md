# Amer Karim — Hall Effect

A current carrying strip in a magnetic field develops a small voltage across its width. This page works out that Hall voltage, reads the carrier density back out of a measured one, and shows why metals give only fractions of a microvolt.

**Live page:** https://amerkarim2.github.io/Amer-Karim-Hall-Effect/

## What it does

- **The Hall voltage.** The current, the flux density, the strip thickness and the metal give the voltage in volts and in microvolts.
- **The carrier density** from a measured Hall voltage, in per cubic metre and per cubic centimetre.
- **A comparison of three metals** at the same setting, so the effect of the carrier density is visible on its own.

Every number comes from `lib.js`, the same file the test suite runs.

## The physics

    VH = B I / (n e t)          n = B I / (e t VH)

The voltage rises with the field and the current and falls with the thickness and with the number of carriers. Copper has 8.5 × 10²⁸ free electrons in a cubic metre, which is so many that one amp through a 0.1 mm strip in half a tesla gives only 0.367 µV. That is the whole reason a Hall sensor is made of a semiconductor rather than a metal: with a carrier density a million times smaller the same field gives a voltage a meter can read.

## Worked cases

- 1 A, 0.5 T, 0.1 mm copper: 3.671 × 10⁻⁷ V, that is 0.367 µV.
- Silver, with fewer carriers, gives 0.529 µV at the same setting.
- A measured 0.3671 µV under those conditions reads back 8.5 × 10²⁸ carriers per cubic metre.

## What it does not do

No sign of the charge carriers, so no telling holes from electrons, and no magnetoresistance or temperature dependence. The three metals use the usual textbook free electron densities.

## Why the numbers can be trusted

The suite in `test/hall.test.mjs` covers 10 cases: the copper voltage in volts and microvolts, the doubling with the field, the halving with twice the thickness, the carrier density coming back out of a measured voltage, silver against copper in the ratio of their densities, every refusal (a zero or negative current, a zero field, a zero thickness, a zero density, a word, a zero Hall voltage), the material table, the library in a bare context, and that the page loads the same library with no second copy of the elementary charge.

```bash
npm test
```

## Files

- `lib.js` — the physics, no DOM, works in the page and in Node.
- `index.html` — the page, three sections, Arabic labels, numbers isolated left to right.
- `test/hall.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

MIT licensed.
