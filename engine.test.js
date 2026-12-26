import test from "node:test";
import assert from "node:assert/strict";
import {
  seed,
  day,
  create,
  assess,
  bid,
  generate,
  extract,
  rank,
  invalidate,
  supported,
  valid,
  csv,
  checks,
  sections,
  expired,
} from "./engine.js";
const fixture = () => {
  let {
    vault: v,
    ops: [o],
  } = seed();
  return { o, v };
};
function clear() {
  let { o, v } = fixture();
  v[4].expiry = day(30);
  o.rows[4].gate = "Confirmed";
  v.push({ id: "E-form", text: "Form signed", name: "Declaration" });
  Object.assign(o.rows.at(-1), { review: "Compliant", links: ["E-form"] });
  o.checks = checks.map(() => true);
  o.draft = generate(o, v);
  o.draft.forEach((s) => (s.ok = true));
  return { o, v };
}
test("Different inputs produce exact quotes and page references", () => {
  let rows = extract({
    id: "a",
    name: "a.pdf",
    text: "Intro\fSection 2\nYou shall submit Form A. You must agree.",
  });
  assert.equal(rows.length, 2);
  assert.equal(rows[0].quote, "You shall submit Form A.");
  assert.match(rows[0].ref, /p. 2 · Section 2 · Line 2/);
  assert.equal(extract({ name: "b", text: "Intro" }).length, 0);
});
test("Evidence rank, unlink, expiry", () => {
  let { o, v } = fixture();
  assert.equal(rank(o.rows[0], v)[0].id, v[0].id);
  assert(expired(v[4]));
  assert(!valid(o.rows[4], v));
  assert(valid(o.rows[0], v));
  o.rows[0].links = [];
  assert(!valid(o.rows[0], v));
});
test("Weighted decision and unknown eligibility", () => {
  let { o } = fixture();
  assert.equal(bid(o).total, 87.5);
  assert.equal(bid(o).label, "Conditional Bid");
  o.rows[4].gate = "Confirmed";
  assert.equal(bid(o).label, "Bid");
  o.rows[4].gate = "Failed";
  assert.equal(bid(o).label, "No Bid");
});
test("Invalid weights and scores", () => {
  let { o } = fixture();
  o.weights[0] = 0;
  assert.equal(bid(o).total, undefined);
  o.weights[0] = 25;
  o.scores[4] = 101;
  assert.equal(bid(o).total, undefined);
});
test("Empty denominators cannot pass", () => {
  let a = assess(create({ deadline: day(3) }), []);
  assert.equal(a.score, 0);
  assert(a.blocked);
});
test("Readiness propagates real clearance", () => {
  let { o, v } = fixture();
  assert.equal(assess(o, v).score, 62);
  assert(assess(o, v).blocked);
  let c = clear();
  assert.equal(assess(c.o, c.v).score, 100);
  assert(!assess(c.o, c.v).blocked);
});
for (let [label, breakRule] of Object.entries({
  deadline: (o) => (o.deadline = day(-1)),
  failure: (o) => (o.rows[0].gate = "Failed"),
  unreviewed: (o) => (o.rows[0].review = "Pending review"),
  checklist: (o) => (o.checks[0] = false),
  approval: (o) => (o.draft[0].ok = false),
  expired: (o, v) => (v[0].expiry = day(-1)),
  missing: (o) => (o.rows[0].links = []),
  amendment: (o) => (o.amend = "New deadline"),
  citation: (o) => (o.draft[0].text += " [E-invalid]"),
}))
  test("Blocker · " + label, () => {
    let { o, v } = clear();
    breakRule(o, v);
    assert(assess(o, v).blocked);
  });
test("Approval invalidation", () => {
  let { o } = clear();
  o.stage = "Ready";
  invalidate(o);
  assert.equal(o.stage, "Review");
  assert(o.draft.every((s) => !s.ok));
});
test("Templates use evidence and flag gaps", () => {
  let { o, v } = fixture(),
    s = generate(o, v);
  assert.equal(s.length, sections.length);
  assert(s[0].text.includes("[E-001]"));
  assert(!supported(s[0].text, v, o));
  assert(!supported("Hello [E-fake]", v, o));
});
test("CSV formula and quote protection", () => {
  for (let x of ["=1", "  +1", "-2", "@a", "\ttext", "\rtext"])
    assert(csv([[x]]).includes("\"'"));
  assert(csv([['a"b']]).includes('"a""b"'));
});
