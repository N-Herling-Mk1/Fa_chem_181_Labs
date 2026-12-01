/* Lab registry for the hub. One entry per lab; the hub renders a card per entry.
   REPO: set to the GitHub repo you create (owner/name). Used by the Repo buttons. */
window.REPO = "N-Herling-Mk1/Fa_26_CHM_181_labs";

window.LABS = [
  {
    id: "lab10",
    num: 10,
    title: "Ion Chromatography and Standard Addition",
    href: "labs/lab10-ion-chromatography/index.html",
    unknown: "#6",
    sessions: "2 sessions (Week 1 bench, Week 2 data)",
    chips: ["F⁻ by IC", "constant-volume standard addition", "NaF stock 518.5 ppm", "slots 21–24"],
    // status is computed on the lab page from its data.js; the hub reads the same file below.
    dataScript: "labs/lab10-ion-chromatography/data.js"
  }
];
