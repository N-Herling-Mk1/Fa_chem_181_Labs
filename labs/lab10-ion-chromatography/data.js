/* Lab 10 recorded values — the single source of truth for the Lab 10 page and the hub card.
   Everything here was measured or recorded by the group. NO synthetic values.
   null = not yet available (shown as PENDING on the page).

   When the IC printouts come back (Week 2), fill set[].elutionMin and set[].peakArea from the
   printout whose autosampler position matches set[].slot. The fluoride peak is the one whose
   area rises U -> S1 -> S2 -> S3. Then fill trueConcPpm once the instructor gives it (after parts 1-8). */
window.LAB_DATA = window.LAB_DATA || {};
window.LAB_DATA.lab10 = {
  unknown: "#6",

  stdPrep: {
    massNaF_g: 0.1146,          // measured, week 1 (analytical balance)
    targetMassNaF_g: 0.1105,    // pre-lab calc: 100.0 mL of 500 ppm F-
    mmF: 18.998403,             // g/mol
    mmNaF: 41.988173,           // g/mol (Na 22.98977 + F 18.998403)
    stockVol_L: 0.1000,         // 100 mL volumetric flask
    dilution: 100               // 1:100 stock -> standard
  },

  // Constant volume standard addition set. Vt = 50.00 mL: the set was diluted to 50 mL
  // instead of the protocol's 25 mL (half concentrations). This scales Y only; the
  // x-intercept, and so [X_U], does not depend on Vt.
  set: [
    { member: "U",  slot: 21, Vu: 10.00, Vs: 0.00, Vt: 50.00, elutionMin: null, peakArea: null },
    { member: "S1", slot: 22, Vu: 10.00, Vs: 1.00, Vt: 50.00, elutionMin: null, peakArea: null },
    { member: "S2", slot: 23, Vu: 10.00, Vs: 2.00, Vt: 50.00, elutionMin: null, peakArea: null },
    { member: "S3", slot: 24, Vu: 10.00, Vs: 4.00, Vt: 50.00, elutionMin: null, peakArea: null }
  ],

  protocol: { Vu: 10.00, Vs: [0, 1.00, 2.00, 4.00], Vt: 25.00 },

  deviations: [
    "Total volume Vt = 50.00 mL instead of 25.00 mL: diluent was not doubled, so every set member is at half the intended concentration. Scales the y-axis only; the x-intercept is unchanged. Real cost: smaller F- peaks, so integration noise is a larger fraction of each area.",
    "Notes say a \"50 mL beaker\" was used for the final volume. If that was a beaker rather than a 50 mL volumetric flask, Vt is only good to about +/-5%. A common offset cancels; fill-to-fill variation between members shows up as scatter (lower R^2).",
    "Slot 24 was written as \"S4\" in the notes; the set has no S4, so slot 24 is taken as S3. Confirm against the printouts."
  ],

  trueConcPpm: null           // ask instructor AFTER worksheet parts 1-8
};
