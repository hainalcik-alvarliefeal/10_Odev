import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const files = [
  "js/config.js",
  "js/data/unitData.js",
  "js/maps/interactiveMaps.js",
  "js/grading.js",
  "js/sheets.js",
  "js/app.js"
];

function stripModuleSyntax(src) {
  let out = src.replace(/^\s*import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "");
  out = out.replace(/^\s*export\s+(?=(?:async\s+)?(?:function|const|let|var|class)\b)/gm, "");
  return out.trim();
}

const gasCode = fs.readFileSync(path.join(__dirname, "google-apps-script.gs"), "utf8");
const parts = [
  "/* 10. Sınıf Coğrafya 2. Ünite — Tek Dosya Paket (file:// ve HTTP uyumlu) */",
  "(function () {",
  '  "use strict";',
  `  window.__GAS_CODE__ = ${JSON.stringify(gasCode)};`,
  ""
];

for (const rel of files) {
  const raw = fs.readFileSync(path.join(__dirname, rel), "utf8");
  parts.push(`  // ===== ${rel} =====`);
  parts.push(stripModuleSyntax(raw));
  parts.push("");
}
parts.push("})();");
parts.push("");

const outPath = path.join(__dirname, "js/bundle.js");
fs.writeFileSync(outPath, parts.join("\n"), "utf8");
console.log("Built:", outPath, `(${fs.statSync(outPath).size} bytes)`);
