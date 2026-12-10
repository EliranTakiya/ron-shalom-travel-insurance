const assert = require("node:assert/strict");
const Module = require("node:module");
const path = require("node:path");
const test = require("node:test");
const typescript = require("typescript");

const root = path.resolve(__dirname, "..");
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) {
  return resolve.call(this, request.startsWith("@/") ? path.join(root, "src", request.slice(2)) : request, ...args);
};
require.extensions[".ts"] = (module, filename) => {
  const source = require("node:fs").readFileSync(filename, "utf8");
  module._compile(typescript.transpileModule(source, { compilerOptions: { target: typescript.ScriptTarget.ES2017, module: typescript.ModuleKind.CommonJS, esModuleInterop: true, resolveJsonModule: true } }).outputText, filename);
};

const { readClub, writeClubs, compareClubQuotes } = require("../src/lib/club-selection.ts");
const { calculateClubBenefits } = require("../src/lib/club-benefits.ts");
const { calculateInsurerQuote } = require("../src/lib/insurer-pricing.ts");
const { calculateMigdalQuote } = require("../src/lib/migdal-pricing.ts");

const input = (overrides = {}) => ({
  destination: "יוון", departure: "2026-01-01", returnDate: "2026-01-10",
  ages: [30], selectedAddons: ["baggage"], baggagePassengerCount: 1,
  passengerSelections: { baggage: [0] }, ...overrides,
});
const choice = (club, flags = {}) => ({ club, flags });
const original = (insurer, data) => insurer === "migdal" ? calculateMigdalQuote(data) : calculateInsurerQuote(insurer, data);

test("parses multiple clubs in stable order, deduplicates, and rejects invalid flags", () => {
  const params = new URLSearchParams("clubs=hot&clubs=invalid&clubs=teachers&clubs=hot&clubs=elal&clubs=hitechzone&club=hever&clubFlag.teachers.clubCardConfirmed=true&clubFlag.teachers.clubCardConfirmed=false&clubFlag.elal.elalEligible=TRUE&clubFlag.hitechzone.calConfirmed=false");
  assert.deepEqual(readClub(params), [choice("hot"), choice("teachers"), choice("hitechzone", { calConfirmed: false }), choice("elal")]);
});

test("legacy single club flags are scoped and invalid values are ignored", () => {
  assert.deepEqual(readClub(new URLSearchParams("club=teachers&clubCardConfirmed=true&elalEligible=true")), [choice("teachers", { clubCardConfirmed: true })]);
  assert.deepEqual(readClub(new URLSearchParams("club=elal&elalEligible=false")), [choice("elal", { elalEligible: false })]);
  assert.deepEqual(readClub(new URLSearchParams("clubs=unknown&club=hot")), []);
  assert.deepEqual(readClub(new URLSearchParams("clubs=maccabi&clubs=ashmoret")), [choice("ashmoret"), choice("maccabi")]);
});

test("Maccabi selects Migdal's member tariff even without a percentage discount", () => {
  const data = input({ selectedAddons: [], baggagePassengerCount: 0 });
  const base = original("migdal", data);
  const result = compareClubQuotes("migdal", base, data, [choice("maccabi")]);
  assert.equal(result.quote.price, 12);
  assert.equal(result.quote.benefits.clubId, "maccabi");
  assert.ok(result.quote.benefits.messages.some((item) => item.status === "applied"));
});

test("serialization preserves unrelated ski fields and clears stale flags", () => {
  const params = new URLSearchParams("skiStart=2026-01-03&skiEnd=2026-01-05&club=elal&elalEligible=true&clubFlag.teachers.clubCardConfirmed=true");
  const choices = [choice("hot"), choice("teachers", { clubCardConfirmed: false }), choice("hitechzone", { calConfirmed: true }), choice("elal", { elalEligible: false })];
  writeClubs(params, choices);
  assert.deepEqual(readClub(params), choices);
  assert.equal(params.get("skiStart"), "2026-01-03");
  assert.equal(params.get("skiEnd"), "2026-01-05");
  assert.equal(params.has("elalEligible"), false);
});

test("compares more than two clubs independently for each insurer", () => {
  const data = input();
  const choices = [choice("hot"), choice("doctors"), choice("adif"), choice("mami")];
  for (const insurer of ["harel", "clal", "menora", "migdal"]) {
    const base = original(insurer, data);
    const before = structuredClone(base);
    const comparison = compareClubQuotes(insurer, base, data, choices);
    for (const [index, item] of choices.entries())
      assert.deepEqual(comparison.alternatives[index], calculateClubBenefits(insurer, base, data, item.club, item.flags));
    assert.equal(comparison.quote.price, Math.min(...comparison.alternatives.map((item) => item.price)));
    assert.deepEqual(base, before);
  }
  assert.equal(compareClubQuotes("clal", original("clal", data), data, choices).quote.benefits.clubId, "hot");
  assert.equal(compareClubQuotes("migdal", original("migdal", data), data, choices).quote.benefits.clubId, "adif");
});

test("explicit false conditions never enable extra discounts", () => {
  const data = input();
  for (const [insurer, club, key] of [["harel", "teachers", "clubCardConfirmed"], ["harel", "hitechzone", "calConfirmed"], ["phoenix", "elal", "elalEligible"]]) {
    const base = original(insurer, data);
    const denied = compareClubQuotes(insurer, base, data, [choice(club, { [key]: false })]).alternatives[0];
    const confirmed = compareClubQuotes(insurer, base, data, [choice(club, { [key]: true })]).alternatives[0];
    assert.ok(denied.price >= confirmed.price);
    assert.deepEqual(denied, calculateClubBenefits(insurer, base, data, club, { [key]: false }));
  }
});

test("ties favor a real gift rather than a baseline without it, including zero prices", () => {
  const data = input({ returnDate: "2026-01-01", selectedAddons: [], baggagePassengerCount: 0 });
  const base = original("phoenix", data);
  const result = compareClubQuotes("phoenix", base, data, [choice("hot"), choice("hever"), choice("elal", { elalEligible: true })]);
  assert.equal(result.quote.price, 0);
  assert.equal(result.quote.benefits.clubId, "elal");
  const tie = compareClubQuotes("phoenix", base, data, [choice("hot"), choice("hever")]);
  assert.equal(tie.quote.benefits.clubId, "hever");
  assert.deepEqual(tie.quote.benefits.gifts.map((gift) => gift.id), ["baggage", "medical-cancellation"]);
});

test("unselected incomplete alternatives do not warn on the selected quote", () => {
  const data = input({ ages: [10, 17], returnDate: "2026-06-29", selectedAddons: [], baggagePassengerCount: 0 });
  const result = compareClubQuotes("harel", original("harel", data), data, [choice("hot"), choice("teachers")]);
  assert.equal(result.incomplete, false);
  assert.equal(result.comparisonUncertain, true);
  assert.equal(result.quote.benefits.clubId, "hot");
  assert.ok(result.alternatives.some((item) => item.benefits.messages.some((message) => message.status === "unimplemented")));
});

test("no benefit and unavailable quotes remain baseline, with uncertainty", () => {
  const data = input();
  const base = original("clal", data);
  assert.strictEqual(compareClubQuotes("clal", base, data, [choice("adif")]).quote, base);
  assert.strictEqual(compareClubQuotes("clal", base, data, []).quote, base);
  const invalid = input({ departure: "invalid" });
  const missing = original("harel", invalid);
  const result = compareClubQuotes("harel", missing, invalid, [choice("hot")]);
  assert.strictEqual(result.quote, missing);
  assert.equal(result.incomplete, false);
  assert.equal(result.comparisonUncertain, true);
});

test("results and checkout round-trip retain the exact winner, flags and price", () => {
  const data = input({ selectedAddons: ["ski"], skiStart: "2026-01-03", skiEnd: "2026-01-05" });
  const params = new URLSearchParams("skiStart=2026-01-03&skiEnd=2026-01-05");
  writeClubs(params, [choice("teachers", { clubCardConfirmed: false }), choice("hitechzone", { calConfirmed: true }), choice("hot")]);
  const result = compareClubQuotes("harel", original("harel", data), data, readClub(params));
  params.set("companyId", "harel");
  params.set("appliedClub", result.quote.benefits?.clubId ?? "");
  params.set("quotedPrice", result.quote.price.toFixed(2));
  const checkout = compareClubQuotes("harel", original("harel", data), data, readClub(new URLSearchParams(params.toString())));
  assert.deepEqual(checkout, result);
  assert.equal(checkout.quote.price.toFixed(2), params.get("quotedPrice"));
  assert.equal(checkout.quote.benefits?.clubId ?? "", params.get("appliedClub"));
});