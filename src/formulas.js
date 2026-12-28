/**
 * Open-source clinical, longevity, GLP-1, and peptide formulas
 * powering the free browser-based calculators at https://tallytrove.store/tools
 *
 * Informational and educational use only — not medical advice.
 */

const PHENOAGE_GAMMA = 0.0076927;
const GLUCOSE_MMOL_TO_MGDL = 18.0182;
const UREA_MMOL_TO_BUN_MGDL = 2.801;
const CREAT_MGDL_TO_UMOL = 88.42;

/**
 * Levine PhenoAge biological age (Levine et al., Aging 2018; PMID: 29676998).
 *
 * @param {object} inputs
 * @param {number} inputs.age - Chronological age in years
 * @param {number} inputs.albuminGL - Albumin in g/L
 * @param {number} inputs.creatinineUmolL - Creatinine in µmol/L
 * @param {number} inputs.glucoseMmolL - Fasting glucose in mmol/L
 * @param {number} inputs.crpMgL - hs-CRP / CRP in mg/L (must be > 0)
 * @param {number} inputs.lymphPct - Lymphocyte percentage (%)
 * @param {number} inputs.mcvFl - Mean cell volume (fL)
 * @param {number} inputs.rdwPct - Red cell distribution width (%)
 * @param {number} inputs.alpUL - Alkaline phosphatase (U/L)
 * @param {number} inputs.wbc10e3 - White blood cell count (10^3/µL)
 */
export function calculatePhenoAge(inputs) {
  const crpMgDl = inputs.crpMgL / 10;
  const xb =
    -19.9067 -
    0.0336 * inputs.albuminGL +
    0.0095 * inputs.creatinineUmolL +
    0.1953 * inputs.glucoseMmolL +
    0.0954 * Math.log(crpMgDl) -
    0.012 * inputs.lymphPct +
    0.0268 * inputs.mcvFl +
    0.3306 * inputs.rdwPct +
    0.00188 * inputs.alpUL +
    0.0554 * inputs.wbc10e3 +
    0.0804 * inputs.age;

  const mortality = 1 - Math.exp((-Math.exp(xb) * (Math.exp(120 * PHENOAGE_GAMMA) - 1)) / PHENOAGE_GAMMA);
  if (mortality <= 0 || mortality >= 1) return null;
  const phenoAge = 141.50225 + Math.log(-0.00553 * Math.log(1 - mortality)) / 0.090165;
  if (!Number.isFinite(phenoAge)) return null;

  return {
    phenoAge,
    acceleration: phenoAge - inputs.age,
    mortalityPct: mortality * 100,
  };
}

/**
 * HOMA-IR (Matthews et al., Diabetologia 1985; PMID: 3899825)
 * and QUICKI (Katz et al., J Clin Endocrinol Metab 2000; PMID: 10902785).
 *
 * @param {number} glucoseMgDl - Fasting glucose in mg/dL
 * @param {number} insulinUuMl - Fasting insulin in µU/mL (mIU/L)
 */
export function calculateHomaIr(glucoseMgDl, insulinUuMl) {
  if (glucoseMgDl <= 0 || insulinUuMl <= 0) return null;
  const homaIr = (glucoseMgDl * insulinUuMl) / 405;
  const quicki = 1 / (Math.log10(insulinUuMl) + Math.log10(glucoseMgDl));
  return { homaIr, quicki };
}

/** Convert fasting glucose between mmol/L and mg/dL. */
export function glucoseMmolToMgDl(mmol) {
  return mmol * GLUCOSE_MMOL_TO_MGDL;
}

/**
 * HbA1c <-> eAG (ADAG Study, Nathan et al., Diabetes Care 2008; PMID: 18540046)
 * and IFCC mmol/mol conversion.
 *
 * @param {number} a1cPct - HbA1c in NGSP %
 */
export function a1cToEag(a1cPct) {
  if (a1cPct <= 0) return null;
  const eAgMgDl = 28.7 * a1cPct - 46.7;
  const eAgMmolL = eAgMgDl / GLUCOSE_MMOL_TO_MGDL;
  const ifccMmolMol = 10.929 * (a1cPct - 2.15);
  return { eAgMgDl, eAgMmolL, ifccMmolMol };
}

/**
 * CGM Glucose Management Indicator (GMI) from mean sensor glucose
 * (Bergenstal et al., Diabetes Care 2018; PMID: 30224348).
 *
 * @param {number} meanGlucoseMgDl - Mean CGM glucose in mg/dL
 */
export function meanGlucoseToGmi(meanGlucoseMgDl) {
  if (meanGlucoseMgDl <= 0) return null;
  const gmiPct = 3.31 + 0.02392 * meanGlucoseMgDl;
  const adagA1cPct = (meanGlucoseMgDl + 46.7) / 28.7;
  return { gmiPct, adagA1cPct };
}

/**
 * BUN / Creatinine ratio in US mass units (mg/dL : mg/dL)
 * and SI molar urea / creatinine ratio (mmol/L : mmol/L -> µmol/L).
 *
 * @param {number} bunMgDl - Blood urea nitrogen in mg/dL
 * @param {number} creatinineMgDl - Serum creatinine in mg/dL
 */
export function calculateBunCreatinineRatio(bunMgDl, creatinineMgDl) {
  if (bunMgDl <= 0 || creatinineMgDl <= 0) return null;
  const ureaMmolL = bunMgDl / UREA_MMOL_TO_BUN_MGDL;
  const creatinineUmolL = creatinineMgDl * CREAT_MGDL_TO_UMOL;
  return {
    massRatio: bunMgDl / creatinineMgDl,
    molarRatio: (ureaMmolL * 1000) / creatinineUmolL,
    ureaMmolL,
    creatinineUmolL,
  };
}

/**
 * First-order pharmacokinetic residual amount at time `tDays`
 * for a schedule of equal doses spaced by `intervalDays`.
 *
 * @param {object} params
 * @param {number} params.doseMg - Single dose in mg
 * @param {number} params.halfLifeDays - Elimination half-life in days (e.g. 5 for tirzepatide, 7 for semaglutide)
 * @param {number} params.doses - Number of scheduled doses
 * @param {number} params.intervalDays - Days between doses
 * @param {number} params.tDays - Time in days since the first dose
 */
export function glp1RemainingMg({ doseMg, halfLifeDays, doses, intervalDays, tDays }) {
  if (doseMg <= 0 || halfLifeDays <= 0 || doses <= 0 || intervalDays <= 0 || tDays < 0) return 0;
  let total = 0;
  for (let i = 0; i < doses; i++) {
    const dt = tDays - i * intervalDays;
    if (dt >= 0) {
      total += doseMg * Math.pow(0.5, dt / halfLifeDays);
    }
  }
  return total;
}

/**
 * Prescribed-dose unit converter for a U-100 insulin syringe (1.0 mL = 100 units).
 * Converts a doctor-prescribed mg dose into volume (mL) and syringe units.
 *
 * @param {object} params
 * @param {number} params.prescribedDoseMg - Prescribed dose in mg
 * @param {number} params.vialTotalMg - Total mg in the vial
 * @param {number} params.reconstitutionWaterMl - Total diluent volume in mL
 */
export function convertPrescribedDoseToU100Units({ prescribedDoseMg, vialTotalMg, reconstitutionWaterMl }) {
  if (prescribedDoseMg <= 0 || vialTotalMg <= 0 || reconstitutionWaterMl <= 0) return null;
  const concentrationMgPerMl = vialTotalMg / reconstitutionWaterMl;
  const volumeMl = prescribedDoseMg / concentrationMgPerMl;
  const unitsU100 = volumeMl * 100;
  return {
    concentrationMgPerMl,
    volumeMl,
    unitsU100,
    dosesPerVial: vialTotalMg / prescribedDoseMg,
  };
}

/**
 * Reconstitution & cost-per-dose helper for peptide vials (mg / mcg).
 *
 * @param {object} params
 * @param {number} params.vialMg - Vial strength in mg
 * @param {number} params.bacWaterMl - Bacteriostatic water added in mL
 * @param {number} params.doseMcg - Target dose in mcg
 * @param {number} [params.vialPriceUsd] - Optional vial cost in USD
 */
export function calculateReconstitution({ vialMg, bacWaterMl, doseMcg, vialPriceUsd }) {
  if (vialMg <= 0 || bacWaterMl <= 0 || doseMcg <= 0) return null;
  const totalMcg = vialMg * 1000;
  const concentrationMcgPerMl = totalMcg / bacWaterMl;
  const volumeMl = doseMcg / concentrationMcgPerMl;
  const unitsU100 = volumeMl * 100;
  const dosesPerVial = totalMcg / doseMcg;
  return {
    concentrationMcgPerMl,
    volumeMl,
    unitsU100,
    dosesPerVial,
    costPerDoseUsd: vialPriceUsd && vialPriceUsd > 0 ? vialPriceUsd / dosesPerVial : null,
    costPerMgUsd: vialPriceUsd && vialPriceUsd > 0 ? vialPriceUsd / vialMg : null,
  };
}
