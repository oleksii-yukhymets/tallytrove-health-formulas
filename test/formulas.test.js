import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePhenoAge,
  calculateHomaIr,
  a1cToEag,
  meanGlucoseToGmi,
  calculateBunCreatinineRatio,
  glp1RemainingMg,
  convertPrescribedDoseToU100Units,
  calculateReconstitution,
} from '../src/formulas.js';

test('calculatePhenoAge returns a plausible biological age near chronological age', () => {
  const res = calculatePhenoAge({
    age: 40,
    albuminGL: 45,
    creatinineUmolL: 78,
    glucoseMmolL: 4.8,
    crpMgL: 1.0,
    lymphPct: 30,
    mcvFl: 89,
    rdwPct: 12.5,
    alpUL: 65,
    wbc10e3: 5.5,
  });
  assert.ok(res !== null);
  assert.ok(res.phenoAge > 25 && res.phenoAge < 50, `unexpected PhenoAge: ${res.phenoAge}`);
  assert.equal(Number((res.phenoAge - 40).toFixed(4)), Number(res.acceleration.toFixed(4)));
});

test('calculateHomaIr matches Matthews 1985 and Katz 2000 formulas', () => {
  const res = calculateHomaIr(90, 9);
  assert.ok(res !== null);
  assert.equal(Number(res.homaIr.toFixed(2)), 2.0);
  assert.ok(res.quicki > 0.34 && res.quicki < 0.35);
});

test('a1cToEag and meanGlucoseToGmi match ADAG 2008 & Bergenstal 2018', () => {
  const eag = a1cToEag(6.0);
  assert.ok(eag !== null);
  assert.equal(Number(eag.eAgMgDl.toFixed(1)), 125.5);

  const gmi = meanGlucoseToGmi(154);
  assert.ok(gmi !== null);
  assert.equal(Number(gmi.gmiPct.toFixed(1)), 7.0);
});

test('calculateBunCreatinineRatio returns US mass and SI molar ratios', () => {
  const res = calculateBunCreatinineRatio(18, 1.0);
  assert.ok(res !== null);
  assert.equal(res.massRatio, 18);
  assert.ok(res.molarRatio > 70 && res.molarRatio < 75);
});

test('glp1RemainingMg decays by half after one half-life', () => {
  const day0 = glp1RemainingMg({ doseMg: 5, halfLifeDays: 5, doses: 1, intervalDays: 7, tDays: 0 });
  const day5 = glp1RemainingMg({ doseMg: 5, halfLifeDays: 5, doses: 1, intervalDays: 7, tDays: 5 });
  assert.equal(day0, 5);
  assert.equal(day5, 2.5);
});

test('convertPrescribedDoseToU100Units converts 2.5 mg from 10 mg/mL to 25 units', () => {
  const res = convertPrescribedDoseToU100Units({
    prescribedDoseMg: 2.5,
    vialTotalMg: 10,
    reconstitutionWaterMl: 1,
  });
  assert.ok(res !== null);
  assert.equal(res.volumeMl, 0.25);
  assert.equal(res.unitsU100, 25);
  assert.equal(res.dosesPerVial, 4);
});

test('calculateReconstitution handles 5 mg vial + 2 mL BAC water + 250 mcg dose', () => {
  const res = calculateReconstitution({
    vialMg: 5,
    bacWaterMl: 2,
    doseMcg: 250,
    vialPriceUsd: 40,
  });
  assert.ok(res !== null);
  assert.equal(res.volumeMl, 0.1);
  assert.equal(res.unitsU100, 10);
  assert.equal(res.dosesPerVial, 20);
  assert.equal(res.costPerDoseUsd, 2);
  assert.equal(res.costPerMgUsd, 8);
});
