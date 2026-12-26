export const id = () => crypto.randomUUID().slice(0, 8),
  day = (n = 0) =>
    new Date(Date.now() + 86400000 * n).toISOString().slice(0, 10);
export const sections = [
  "Executive summary",
  "Understanding of requirements",
  "Technical approach",
  "Implementation methodology",
  "Organisational experience",
  "Project timeline",
  "Team qualifications",
  "Deliverables",
  "Budget narrative",
  "Risk management",
  "Compliance declaration",
];
export const criteria = [
  "Eligibility",
  "Technical capability",
  "Evidence availability",
  "Delivery capacity",
  "Financial suitability",
  "Strategic alignment",
];
export const checks = [
  "Required attachments assembled",
  "Pricing and signatures verified",
  "Final package reviewed",
];
export const categories = [
  "Eligibility",
  "Technical",
  "Financial",
  "Submission",
  "Deliverables",
  "Evaluation",
  "Contract",
  "Documents",
];
export const sample =
  "National Climate Resilience and Digital Monitoring Programme\n" +
  [
    "Applicants must provide company registration.",
    "Bidders must demonstrate relevant climate project experience.",
    "The technical methodology shall address remote sensor integration.",
    "Bidders must provide a team roster with qualified personnel.",
    "Bidders must hold valid ISO 27001 security certification.",
    "Audited financial statements are required.",
    "An implementation timeline with milestones is required.",
    "A risk management plan is mandatory.",
    "Applicants must submit signed declaration Form A.",
  ]
    .map((x, i) => "§" + (i + 1) + " " + x)
    .join("\n");
export function extract(doc, owner) {
  let out = [],
    heading = "";
  doc.text.split("\f").forEach((page, p) =>
    page.split(/\r?\n/).forEach((line, i) => {
      if (line.trim() && line.length < 100 && /(:$|^#|^section\s)/i.test(line))
        heading = line;
      for (let quote of line.split(/(?<=[.!?])\s+/)) {
        quote = quote.trim();
        let mandatory =
          /\b(must|shall|require[ds]?|mandatory|minimum|compulsory|obliged|at least)\b/i.test(
            quote,
          ) && !/\b(not required|not mandatory)\b/i.test(quote);
        if (
          !mandatory &&
          !/^[-•\d.) ]*(provide|include|supply|submit|attach|ensure|deliver|demonstrate|describe|list|specify)\b|should|deadline|due date|closing|evaluation|criteria|eligible|deliverable|contract|submission|certification|budget|scoring/i.test(
            quote,
          )
        )
          continue;
        const category =
          categories[
            [
              /eligib|experience|registration|certif|located|country|turnover/i,
              /technical|method|sensor|software/i,
              /financ|budget|cost|price/i,
              /submit|submission|deadline|closing|due date/i,
              /deliver|milestone|timeline/i,
              /evaluation|criteria|scoring/i,
              /contract|liabilit/i,
            ].findIndex((re) => re.test(quote))
          ] || "Documents";
        out.push({
          id: "R-" + id(),
          quote,
          text: quote,
          source: doc.name,
          doc: doc.id,
          ref:
            (doc.name.toLowerCase().endsWith(".pdf")
              ? "p. " + (p + 1) + " · "
              : "") +
            (heading ? heading + " · " : "") +
            "Line " +
            (i + 1),
          category,
          owner,
          mandatory,
          original: mandatory,
          review: "Pending review",
          gate: "Unknown",
          links: [],
          notes: "",
          section: /team|personnel/i.test(quote)
            ? 6
            : /risk/i.test(quote)
              ? 9
              : ({
                  Eligibility: 4,
                  Technical: 2,
                  Financial: 8,
                  Deliverables: 5,
                  Submission: 10,
                }[category] ?? 7),
        });
      }
    }),
  );
  if (out.length > 400) throw Error("Over 400 candidates. Split the document.");
  return out;
}
const tokens = (s) =>
  new Set(
    s
      .toLowerCase()
      .match(/[\p{L}\d]{3,}/gu)
      ?.filter(
        (t) =>
          ![
            "and",
            "the",
            "must",
            "shall",
            "provide",
            "with",
            "for",
            "required",
            "submit",
            "from",
            "are",
            "include",
          ].includes(t),
      ),
  );
export function rank(r, vault) {
  const a = tokens(r.text);
  return vault
    .map((e) => {
      const b = tokens(e.name + " " + e.text),
        words = [...a].filter((t) => b.has(t));
      return {
        ...e,
        words,
        score: words.length / Math.sqrt(a.size * b.size || 1),
      };
    })
    .sort((a, b) => b.score - a.score);
}
export const expired = (e) => !!e.expiry && e.expiry < day();
export const valid = (r, v) =>
  r.links.length > 0 &&
  r.links.every((k) => v.some((e) => e.id === k && !expired(e)));
export const excluded = (r) =>
  r.review === "Not applicable" &&
  r.notes.trim() &&
  r.checked &&
  !(r.category === "Eligibility" && r.gate === "Failed");
export const compliant = (r, v) =>
  !!excluded(r) ||
  (valid(r, v) &&
    r.review === "Compliant" &&
    (r.category !== "Eligibility" || r.gate === "Confirmed"));
export function bid(o) {
  if (
    o.weights.reduce((a, b) => a + b, 0) !== 100 ||
    [...o.weights, ...o.scores].some(
      (n) => !Number.isFinite(n) || n < 0 || n > 100,
    )
  )
    return { label: "Invalid inputs" };
  let total = o.weights.reduce((n, w, i) => n + w * o.scores[i], 0) / 100;
  const gates = o.rows.filter(
    (r) => r.mandatory && r.category === "Eligibility" && !excluded(r),
  );
  const failed = gates.some((r) => r.gate === "Failed"),
    unknown =
      !o.rows.length ||
      gates.some((r) => r.gate !== "Confirmed" || !r.links.length);
  return {
    total,
    label:
      failed || total < 60
        ? "No Bid"
        : total < 80 || unknown
          ? "Conditional Bid"
          : "Bid",
    reason: failed
      ? "Mandatory eligibility failed"
      : unknown
        ? "Eligibility unresolved or no requirements"
        : "Weighted assessment",
  };
}
export const pct = (n, d) => (d ? (100 * n) / d : 0);
export function supported(s, v, o) {
  const citations = [...s.matchAll(/\[(E-[^\]]+)\]/g)].map((m) => m[1]);
  return (
    !!s.trim() &&
    !s.includes("[Input needed]") &&
    citations.length > 0 &&
    citations.every(
      (k) =>
        v.some((e) => e.id === k && !expired(e)) &&
        o.rows.some((r) => r.links.includes(k)),
    )
  );
}
export function assess(o, v) {
  const mandatory = o.rows.filter((r) => r.mandatory && !excluded(r)),
    issues = [];
  function add(title, path, level = "Critical", r) {
    issues.push({ title, path, level, r, owner: r?.owner || o.manager });
  }
  if (!o.rows.length) add("Extract requirements", "documents");
  for (let r of o.rows) {
    if (excluded(r)) continue;
    const problem =
      r.category === "Eligibility" && r.gate === "Failed"
        ? "Eligibility failed"
        : !r.links.length
          ? "Missing evidence"
          : !valid(r, v)
            ? "Expired or missing evidence"
            : !compliant(r, v)
              ? "Review required"
              : "";
    if (problem)
      add(
        problem + " · " + r.text,
        "compliance",
        r.mandatory ? "Critical" : "Advisory",
        r,
      );
  }
  const approved = o.draft.filter(
    (s) => s.ok && supported(s.text, v, o),
  ).length;
  if (approved < sections.length)
    add(
      "Approve " + (sections.length - approved) + " proposal sections",
      "studio",
    );
  if (o.draft.some((s) => !supported(s.text, v, o)))
    add("Resolve unsupported content or citations", "studio");
  if (o.checks.some((x) => !x))
    add("Complete submission checklist", "submission");
  if (Date.parse(o.deadline) <= Date.now() || !Date.parse(o.deadline))
    add("Submission deadline passed or invalid", "opportunities");
  else if (Date.parse(o.deadline) < Date.now() + 7 * 86400000)
    add("Due within seven days", "submission", "Advisory");
  if (!o.value) add("Confirm financial estimate", "opportunities", "Advisory");
  for (const r of o.rows) {
    const dates = r.quote.match(/\b\d{4}-\d{2}-\d{2}\b/g);
    if (
      dates &&
      /deadline|closing|due date|submit by/i.test(r.quote) &&
      dates.some((d) => d !== o.deadline.slice(0, 10))
    )
      add(
        "Check conflicting deadline · " + r.quote,
        "compliance",
        "Advisory",
        r,
      );
  }
  if (o.amend) add("Reconcile source amendment and dates", "documents");
  if (o.docs.some((d) => !o.rows.some((r) => r.doc === d.id)))
    add("Review source with no extracted obligations", "documents");
  for (let t of o.tasks)
    if (t.due < day() && !["Complete", "Approved"].includes(t.status))
      add("Overdue · " + t.title, "tasks", "Advisory", t);
  const ratio = (f) =>
    mandatory.length
      ? pct(mandatory.filter(f).length, mandatory.length)
      : o.rows.length
        ? 100
        : 0;
  let parts = [
    ratio((r) => compliant(r, v)),
    ratio((r) => valid(r, v)),
    pct(approved, sections.length),
    pct(o.checks.filter(Boolean).length, checks.length),
  ];
  let score = Math.floor(
    parts.reduce((sum, n, i) => sum + n * [40, 25, 20, 15][i], 0) / 100,
  );
  return {
    parts,
    score,
    approved,
    issues: issues.sort((a, b) => b.level.localeCompare(a.level)),
    blocked: issues.some((x) => x.level === "Critical"),
  };
}
export function generate(o, v) {
  return sections.map((title, i) => {
    let rows = o.rows.filter(
      (r) => !excluded(r) && (i < 2 || i === 10 || r.section === i),
    );
    if (!rows.length) rows = o.rows.filter((r) => !excluded(r)).slice(0, 1);
    const intro = [
      "We propose a response to " + o.title + " for " + o.issuer + ".",
      "Our response addresses these specifications.",
      "We propose to validate the following scope against the documented capabilities.",
      "We propose discovery, implementation and acceptance reviews for the following scope.",
      "Our supporting records for the eligibility review follow.",
      "We propose to agree milestones at kickoff and track delivery through acceptance.",
      "We propose to verify staffing against these requirements before mobilisation.",
      "Each deliverable will be checked against its source requirement.",
      "We propose to reconcile costs with the financial records before sign-off.",
      "We propose a risk register with owners and weekly escalation reviews.",
      "The following evidence is submitted for review against the stated obligations.",
    ][i];
    return {
      ok: false,
      text:
        intro +
        "\n\n" +
        rows
          .map((r) => {
            const proof = v
              .filter((e) => r.links.includes(e.id) && !expired(e))
              .map((e) => e.text.slice(0, 450) + " [" + e.id + "]")
              .join("\n");
            return r.id + " · " + r.text + "\n" + (proof || "[Input needed]");
          })
          .join("\n\n"),
    };
  });
}
export function invalidate(o) {
  o.draft.forEach((s) => (s.ok = false));
  if (!o.record && o.stage === "Ready") o.stage = "Review";
}
export function create(data) {
  return {
    id: id(),
    docs: [],
    rows: [],
    draft: [],
    tasks: [],
    checks: checks.map(() => false),
    scores: [90, 95, 80, 85, 80, 90],
    weights: [25, 25, 20, 15, 10, 5],
    stage: "Discovered",
    ...data,
  };
}
export function seed() {
  const vault = [
    [
      "Company registration",
      "Meridian Digital Solutions is registered in Dhaka under MDS-401.",
      "Company registration",
    ],
    [
      "Climate project experience",
      "Meridian delivered a coastal climate monitoring dashboard for 12 districts.",
      "Project case studies",
    ],
    [
      "Technical methodology",
      "Remote sensor integration uses a buffered gateway and daily validation.",
      "Technical capabilities",
    ],
    [
      "Qualified personnel",
      "The team roster includes two qualified GIS analysts and a project lead.",
      "Staff qualifications",
    ],
    [
      "ISO 27001 certification",
      "Information security certificate MD-19 covers hosted services.",
      "Certifications",
      day(-10),
    ],
    [
      "Audited financial statements",
      "Audited financial statements for the last fiscal year are on file.",
      "Financial documents",
    ],
    [
      "Implementation timeline",
      "Implementation milestones cover discovery, pilot and national rollout.",
      "Previous proposals",
    ],
    [
      "Risk management plan",
      "The risk management plan assigns weekly outage reviews to the delivery lead.",
      "Policies",
    ],
  ].map(([name, text, category, expiry], i) => ({
    name,
    text,
    category,
    expiry,
    id: "E-00" + (i + 1),
  }));
  const ops = [
    [
      sample.split("\n")[0],
      "Ministry of Environment",
      "RFP",
      1250000,
      6,
      sample,
      "Review",
    ],
    [
      "University Research Innovation Grant",
      "Northbridge University",
      "Grant",
      480000,
      14,
      "Provide company registration.\nApplicants must demonstrate relevant climate project experience.\nA technical methodology is required.\nSupply a risk management plan.",
      "Drafting",
    ],
    [
      "Enterprise Digital Transformation",
      "Atlas Public Services",
      "Tender",
      850000,
      22,
      "Bidders must provide company registration.\nBidders shall submit a technical methodology.\nApplicants must submit financial statements.",
      "Screening",
    ],
  ].map(([title, issuer, type, value, n, text, stage], j) => {
    let o = create({
      title,
      issuer,
      type,
      value,
      country: ["Bangladesh", "Canada", "Singapore"][j],
      currency: "USD",
      deadline: day(n) + "T17:00:00Z",
      publication: day(-14),
      manager: "Alex Morgan",
      stage,
    });
    let doc = {
      id: id(),
      name: [
        "Climate Programme.txt",
        "Research brief.txt",
        "Enterprise terms.txt",
      ][j],
      text,
    };
    o.docs = [doc];
    o.rows = extract(doc, o.manager);
    o.rows.forEach((r, i) => {
      const e = j ? rank(r, vault)[0] : vault[i];
      r.mandatory = true;
      if (e && !(j === 2 && i > 0)) {
        r.links = [e.id];
        r.review = "Compliant";
        r.gate = expired(e) ? "Pending verification" : "Confirmed";
      }
    });
    if (j !== 2) {
      o.draft = generate(o, vault);
      o.draft.forEach(
        (s, i) => (s.ok = i < (j ? 3 : 7) && supported(s.text, vault, o)),
      );
      o.checks = [true, false, false];
    }
    if (!j)
      o.tasks = [
        {
          id: id(),
          title: "Collect signed Form A",
          owner: o.manager,
          due: day(2),
          priority: "High",
          status: "Open",
          requirement: o.rows.at(-1).id,
          section: sections[10],
        },
      ];
    return o;
  });
  return {
    ops,
    vault,
    current: ops[0].id,
    log: ops.map((o) => ({
      at: new Date().toISOString(),
      actor: "Demo setup",
      entity: o.title,
      action: "Imported " + o.rows.length + " requirements",
    })),
  };
}
export function csv(rows) {
  return (
    "\uFEFF" +
    rows
      .map((row) =>
        row
          .map((x) => {
            let s = String(x ?? "");
            return (
              '"' +
              (/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(s) ? "'" : "") +
              s.replaceAll('"', '""') +
              '"'
            );
          })
          .join(","),
      )
      .join("\r\n")
  );
}
