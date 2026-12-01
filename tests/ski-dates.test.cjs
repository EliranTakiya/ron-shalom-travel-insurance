const assert = require("node:assert/strict");
const test = require("node:test");
const typescript = require("typescript");
const fs = require("node:fs");
const Module = require("node:module");
const path = require("node:path");

const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) {
  return resolve.call(this, request.startsWith("@/") ? path.join(__dirname, "..", "src", request.slice(2)) : request, ...args);
};

require.extensions[".ts"] = (module, filename) => {
  module._compile(typescript.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { target: typescript.ScriptTarget.ES2017, module: typescript.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText, filename);
};

const { skiCoverageDays } = require("../src/lib/ski-dates.ts");
const { calculateInsurerQuote } = require("../src/lib/insurer-pricing.ts");
const { calculateMigdalQuote } = require("../src/lib/migdal-pricing.ts");
const { calculateDirectInsuranceQuote } = require("../src/lib/direct-insurance-pricing.ts");
const { calculateClubBenefits } = require("../src/lib/club-benefits.ts");

test("ski dates are inclusive, bounded, and default only when both are absent", () => {
  const departure = "2026-12-29";
  const returnDate = "2027-01-05";
  assert.equal(skiCoverageDays(departure, returnDate), 8);
  assert.equal(skiCoverageDays(departure, returnDate, "2026-12-31", "2027-01-02"), 3);
  assert.equal(skiCoverageDays(departure, returnDate, "2027-01-02", "2027-01-02"), 1);
  for (const [start, end] of [["2027-01-01", ""], ["", "2027-01-01"], ["2026-12-28", "2027-01-01"], ["2027-01-03", "2027-01-02"], ["2027-02-30", "2027-02-30"]]) {
    assert.equal(skiCoverageDays(departure, returnDate, start, end), null);
  }
});

const input = {
  destination: "יוון", departure: "2026-12-29", returnDate: "2027-01-07",
  ages: [30], selectedAddons: ["ski"], baggagePassengerCount: 0,
};
const engines = [
  ["migdal", calculateMigdalQuote, "winter-sports", 6.75],
  ["direct", calculateDirectInsuranceQuote, "ski", 7.5],
  ...[["harel", 9.5], ["menora", 8.47], ["passportcard", 10], ["clal", 6.38], ["phoenix", 10]]
    .map(([id, rate]) => [id, (value) => calculateInsurerQuote(id, value), "ski", rate]),
];

test("each engine bills selected inclusive ski days and defaults legacy quotes to the full trip", () => {
  for (const [id, quote, lineId, rate] of engines) {
    const subset = quote({ ...input, skiStart: "2026-12-31", skiEnd: "2027-01-02" });
    const full = quote(input);
    assert.equal(subset.error, null, id);
    assert.equal(subset.priceLines.find((line) => line.id === lineId).amount, Math.round(rate * 3 * 100) / 100, id);
    assert.equal(full.priceLines.find((line) => line.id === lineId).amount, Math.round(rate * 10 * 100) / 100, id);
    const single = quote({ ...input, skiStart: "2027-01-02", skiEnd: "2027-01-02" });
    assert.equal(single.priceLines.find((line) => line.id === lineId).amount, rate, id);
  }
});

test("each engine rejects partial, malformed, reversed, and out-of-trip ski ranges", () => {
  for (const [id, quote] of engines) {
    for (const [skiStart, skiEnd] of [["2027-01-01", ""], ["", "2027-01-01"], ["2026-12-28", "2027-01-01"], ["2027-01-01", "2027-01-08"], ["2027-01-03", "2027-01-02"], ["2027-02-30", "2027-02-30"]]) {
      const result = quote({ ...input, skiStart, skiEnd });
      assert.equal(result.price, null, `${id}: ${skiStart} ${skiEnd}`);
      assert.ok(result.error, id);
    }
  }
});

test("ski and extreme-sports days remain independent", () => {
  const result = calculateInsurerQuote("harel", { ...input, selectedAddons: ["ski", "extremeSports"], skiStart: "2026-12-31", skiEnd: "2027-01-02", extremeSportsStart: "2027-01-05", extremeSportsEnd: "2027-01-06" });
  assert.equal(result.error, null);
  assert.equal(result.priceLines.find((line) => line.id === "ski").amount, 28.5);
  assert.equal(result.priceLines.find((line) => line.id === "extremeSports").amount, 1);
});

test("teachers discount only ski days on or after trip day nine", () => {
  for (const [id, quote, lineId, rate] of engines) {
    for (const [skiStart, skiEnd, eligible] of [["2026-12-29", "2027-01-05", 0], ["2027-01-04", "2027-01-07", 2], ["2027-01-06", "2027-01-07", 2]]) {
      const value = { ...input, skiStart, skiEnd };
      const original = quote(value);
      const discounted = calculateClubBenefits(id, original, value, "teachers");
      const before = original.priceLines.find((line) => line.id === lineId).amount;
      const after = discounted.priceLines.find((line) => line.id === lineId).amount;
      assert.equal(Math.round((before - after) * 100), Math.round(rate * eligible * 15), `${id}: ${skiStart}`);
    }
  }
});

test("Harel existing medical tariff remains $5 for ages 51 through 60", () => {
  for (const age of [51, 60]) {
    const result = calculateInsurerQuote("harel", { ...input, returnDate: input.departure, ages: [age], selectedAddons: ["medical"] });
    assert.equal(result.addOnsPremium, 5);
  }
});