# Tally Trove Health Formulas

Open-source, zero-dependency JavaScript implementations of the clinical, longevity, metabolic, GLP-1 pharmacokinetic, and peptide reconstitution formulas powering the free browser-based calculators at **[tallytrove.store/tools](https://tallytrove.store/tools)**.

Every calculation runs locally in the browser with no sign-up and no data sent to a server.

## Included Formulas & Peer-Reviewed Sources

| Function | Calculator | Primary Reference |
| --- | --- | --- |
| `calculatePhenoAge()` | [Levine PhenoAge Calculator](https://tallytrove.store/tools/phenoage-calculator) | Levine ME et al., *Aging* (2018) · PMID `29676998` |
| `calculateHomaIr()` | [HOMA-IR & QUICKI Calculator](https://tallytrove.store/tools/homa-ir-calculator) | Matthews DR et al., *Diabetologia* (1985) · PMID `3899825`; Katz A et al., *JCEM* (2000) · PMID `10902785` |
| `a1cToEag()` | [HbA1c, eAG & GMI Converter](https://tallytrove.store/tools/a1c-eag-gmi-calculator) | Nathan DM et al., *Diabetes Care* (2008) · PMID `18540046` |
| `meanGlucoseToGmi()` | [HbA1c, eAG & GMI Converter](https://tallytrove.store/tools/a1c-eag-gmi-calculator) | Bergenstal RM et al., *Diabetes Care* (2018) · PMID `30224348` |
| `calculateBunCreatinineRatio()` | [BUN / Creatinine Ratio Calculator](https://tallytrove.store/tools/bun-creatinine-ratio-calculator) | Standard US mass (`mg/dL`) & SI molar (`mmol/L`, `µmol/L`) conversions |
| `glp1RemainingMg()` | [GLP-1 Half-Life Calculator](https://tallytrove.store/tools/glp1-half-life-calculator) | First-order elimination decay `A(t) = D · 0.5^(t / t½)` |
| `convertPrescribedDoseToU100Units()` | [Tirzepatide](https://tallytrove.store/tools/tirzepatide-dosage-calculator) & [Semaglutide](https://tallytrove.store/tools/semaglutide-dosage-calculator) Unit Converters | Standard U-100 insulin syringe math (`1.0 mL = 100 units`) |
| `calculateReconstitution()` | [Peptide Reconstitution](https://tallytrove.store/tools/peptide-reconstitution-calculator) & [Cost](https://tallytrove.store/tools/peptide-cost-calculator) Calculators | Dilution math & cost per dose / mg |

## Run Tests

Requires Node.js 18+ (zero external dependencies):

```bash
npm test
```

## Example Usage

```js
import { calculateHomaIr, a1cToEag, calculateReconstitution } from './src/formulas.js';

calculateHomaIr(90, 9);
// { homaIr: 2, quicki: 0.3438... }

a1cToEag(6.0);
// { eAgMgDl: 125.5, eAgMmolL: 6.96..., ifccMmolMol: 42.07... }

calculateReconstitution({ vialMg: 5, bacWaterMl: 2, doseMcg: 250, vialPriceUsd: 40 });
// { concentrationMcgPerMl: 2500, volumeMl: 0.1, unitsU100: 10, dosesPerVial: 20, costPerDoseUsd: 2, costPerMgUsd: 8 }
```

## Medical Disclaimer

All formulas in this repository are provided strictly for **informational and educational purposes**. They do not diagnose, treat, or recommend dosages. Always verify calculations and medication decisions with a qualified healthcare professional or pharmacist.

## License

MIT © [Tally Trove](https://tallytrove.store)
