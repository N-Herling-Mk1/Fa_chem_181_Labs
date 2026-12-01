# CHEM 181 Lab Hub

<p align="center"><img src="assets/img/icon-512.png" width="96" alt=""></p>

Static site for the CHEM 181 lab sessions: one page per lab with its documents, a flow chart for each session, every value recorded at the bench, and the data work-up. Plain HTML, CSS and JavaScript, no build step. It runs from disk (`file://`) or from GitHub Pages. The style is TRON Ares light, the same as the [Study Hub](https://n-herling-mk1.github.io/Fa_26_CHM_181/), with a yellow accent.

## Layout

```
index.html                              hub: lab cards rendered from assets/js/labs.js
assets/js/labs.js                       REPO (owner/name for the Repo buttons) + LABS registry
assets/css/labs.css                     all styles
assets/img/                             yellow benzene emblem: icon-512.png, favicon-32.png, favicon.ico, apple-touch-icon.png
assets/vendor/fonts/                    Orbitron + Share Tech Mono (SIL OFL), self-hosted
assets/vendor/katex/                    KaTeX + auto-render (MIT), for the equations
labs/lab10-ion-chromatography/
  index.html                            Documents · Week 1 / Week 2 flow charts · Metrics · Calibration · Deviations
  viewer.html                           in-browser document viewer: ?d=manual|blank|filled|xlsx (PDF, .docx, .xlsx)
  docs.js                               document registry (name, path, type, public/local) for the page and the viewer
  data.js                               every recorded value (single source of truth; null = PENDING)
  lab10.js                              Table 10.4, least-squares fit, [X_U], %Er, SVG plot
  files/Lab10_StdAddition_Calibration_U6.xlsx   Excel work-up: enter 4 peak areas -> X, Y, fit, R^2, [X_U], %Er, chart with trendline
  files/Lab_10_Worksheet_v3.0_BLANK.docx        blank worksheet (published)
assets/vendor/docx-preview, jszip, sheetjs      viewer libraries (Apache-2.0 / MIT / Apache-2.0)
serve.py                                local helper server (http://localhost:8181) so the viewer can read .docx/.xlsx and private/
private/                                GIT-IGNORED: Lab 10 manual, filled worksheet
```

## Viewing documents

Every document card has **View** (opens `viewer.html` in the browser, no download) and **Download**.

- PDF: the browser's own PDF viewer. Works everywhere, including `file://`.
- .docx: rendered in the page by docx-preview (Word equations included). Layout is close to Word, not exact.
- .xlsx: cell values as last saved, one tab per sheet. Formulas are not recalculated and charts are not drawn.

Browsers block pages opened from disk (`file://`) from reading local files, so for .docx/.xlsx from your local copy run `python serve.py` and use http://localhost:8181.

## Course material kept local

The Lab 10 manual prohibits posting it on external sites, so the manual and the filled worksheet live in `private/`, which `.gitignore` keeps out of the repo. On GitHub Pages their cards show **not on this site**; from your local copy (`python serve.py`) they view and download normally. The blank worksheet is published in `files/`.

## Week 2: entering the IC printout values

1. Match each printout to its member by autosampler slot: U = 21, S1 = 22, S2 = 23, S3 = 24.
2. Find the F⁻ peak (the only one whose area rises U → S3), and type its elution time and area into the yellow inputs on the Lab 10 page. The fit, [X_U] and the plot update live. Inputs are saved in this browser only.
3. To publish them, click **Copy data.js lines** and paste over the `set:` block in `labs/lab10-ion-chromatography/data.js`.
4. After worksheet parts 1–8, enter the instructor's true value for %Er.

Use the same four areas in the `.xlsx` (yellow cells) for the Excel chart that worksheet part 6 asks for.

## Adding a lab

Copy `labs/lab10-ion-chromatography/` to a new folder, rewrite its `data.js`, page and script, and append an entry to `LABS` in `assets/js/labs.js` (`id` matching the `LAB_DATA` key, `dataScript` pointing at the new `data.js`).
