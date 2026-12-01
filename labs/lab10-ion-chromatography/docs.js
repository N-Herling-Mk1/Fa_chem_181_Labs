/* Lab 10 document registry: used by the Documents section (index.html) and the in-browser viewer (viewer.html).
   path is relative to this folder. vis: "public" = committed and served by GitHub Pages;
   "local" = lives in private/ (git-ignored), so it opens only from your local copy (run serve.py). */
window.LAB10_DOCS = [
  { key: "manual",  name: "Lab 10 Manual v3.1",                   type: "pdf",  vis: "local",
    path: "../../private/Lab_10_Manual_v3.1.pdf" },
  { key: "blank",   name: "Worksheet v3.0 · blank",               type: "docx", vis: "public",
    path: "files/Lab_10_Worksheet_v3.0_BLANK.docx" },
  { key: "filled",  name: "Worksheet · filled (parts 1–3, slots)", type: "docx", vis: "local",
    path: "../../private/Lab_10_Worksheet_FILLED_U6.docx" },
  { key: "xlsx",    name: "Calibration workbook (Excel)",         type: "xlsx", vis: "public",
    path: "files/Lab10_StdAddition_Calibration_U6.xlsx" }
];
