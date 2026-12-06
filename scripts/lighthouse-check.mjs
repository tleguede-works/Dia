// Contrôle de performance de P-03 (performance.md §Public Site Budget, ADR-18) : lit le rapport JSON de
// Lighthouse mobile (Slow 4G, processeur ralenti ×4) et échoue si le budget est dépassé.
//   node scripts/lighthouse-check.mjs <rapport.json>
import { readFileSync } from "node:fs";

const MIN_SCORE = 0.8; // score Performance de 80 au moins
const MAX_LCP_MS = 3000; // LCP sous 3 s
const MAX_JS_BYTES = 200 * 1024 * 1.2; // 200 Ko de JavaScript initial, tolérance de 20 %

const report = JSON.parse(readFileSync(process.argv[2], "utf8"));
const score = report.categories.performance.score;
const lcp = report.audits["largest-contentful-paint"].numericValue;
const js = report.audits["network-requests"].details.items
  .filter((item) => item.resourceType === "Script")
  .reduce((sum, item) => sum + item.transferSize, 0);

const failures = [];
if (score < MIN_SCORE) failures.push(`score ${score} < ${MIN_SCORE}`);
if (lcp > MAX_LCP_MS) failures.push(`LCP ${Math.round(lcp)} ms > ${MAX_LCP_MS} ms`);
if (js > MAX_JS_BYTES)
  failures.push(`JavaScript ${Math.round(js / 1024)} Ko > ${Math.round(MAX_JS_BYTES / 1024)} Ko`);

console.log(`score ${score} · LCP ${Math.round(lcp)} ms · JavaScript ${Math.round(js / 1024)} Ko`);
if (failures.length > 0) {
  console.error(`Budget dépassé : ${failures.join(" ; ")}`);
  process.exit(1);
}
