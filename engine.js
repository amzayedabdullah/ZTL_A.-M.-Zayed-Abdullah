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
  "Security",
  "Personnel",
  "Cloud & API",
  "Continuity",
  "Licensing",
];
export const sample =
  "National Digital Transformation and Cloud Modernisation Programme\n" +
  [
    "Applicants must provide company registration.",
    "Bidders must demonstrate relevant enterprise software development experience.",
    "The technical methodology shall address cloud infrastructure and API integration.",
    "Bidders must provide a team roster with qualified technical personnel.",
    "Bidders must hold valid ISO 27001 security certification.",
    "Audited financial statements are required.",
    "An implementation timeline with milestones is required.",
    "A cybersecurity and operational risk management plan is mandatory.",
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
        const negated =
          /\b(not required|not mandatory|need not|no obligation|not necessary)\b/i.test(
            quote,
          );
        const uncertain =
          /\b(may|could|as appropriate|where possible|if applicable|as needed)\b/i.test(
            quote,
          );
        const scored =
          /\b(scored?|weight(?:ing)?|points?|evaluation|criteria|scoring)\b/i.test(
            quote,
          );
        const weight = scored
          ? quote.match(/(\d+(?:\.\d+)?)\s*%/)?.[1]
          : undefined;
        const dates = quote.match(/\b\d{4}-\d{2}-\d{2}\b/g) || [];
        const thresholds =
          quote.match(
            /\b(?:USD|BDT|EUR|GBP|INR|SGD)\s*[\d,.]+|\b\d+(?:\.\d+)?\s*(?:%|days?|months?|years?|hours?|minutes?|points?|users?|ms\b)/gi,
          ) || [];
        if (negated) mandatory = false;
        if (
          !mandatory &&
          !negated &&
          !scored &&
          !/\b(optional|desirable|preferred|may|recommended|could|SLA|residency|security|licensing|RTO|RPO|cost sharing|funding ceiling|API|support|acceptance|availability|maintenance|documentation)\b/i.test(
            quote,
          ) &&
          !/^[-•\d.) ]*(provide|include|supply|submit|attach|ensure|deliver|demonstrate|describe|list|specify)\b|should|deadline|due date|closing|evaluation|criteria|eligible|deliverable|contract|submission|certification|budget|scoring/i.test(
            quote,
          )
        )
          continue;
        const category = /eligib|experience|registration|certif|turnover/i.test(
          quote,
        )
          ? "Eligibility"
          : /security|residency|data protection|sovereignty/i.test(quote)
            ? "Security"
            : /personnel|team roster|staff/i.test(quote)
              ? "Personnel"
              : /cloud|\bAPI\b/i.test(quote)
                ? "Cloud & API"
                : /\b(SLA|RTO|RPO)\b|availability|recovery|maintenance|support/i.test(
                      quote,
                    )
                  ? "Continuity"
                  : /licens|intellectual property|\bIP\b/i.test(quote)
                    ? "Licensing"
                    : /funding|cost.sharing|pricing/i.test(quote)
                      ? "Financial"
                      : /acceptance|documentation/i.test(quote)
                        ? "Deliverables"
                        : categories[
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
        if (out.length >= 400)
          throw Error("Over 400 candidates. Split the document.");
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
          negated,
          scored,
          uncertain,
          dates,
          thresholds,
          weight,
          obligation: mandatory
            ? "Mandatory"
            : negated
              ? "Negated"
              : scored
                ? "Scored"
                : uncertain
                  ? "Uncertain"
                  : "Desirable",
          version: doc.version || 1,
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
                  "Cloud & API": 2,
                  Personnel: 6,
                  Security: 9,
                  Continuity: 9,
                  Licensing: 10,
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
  r.review === "Compliant" &&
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
  const refs = [...s.matchAll(/\bR-[a-z0-9-]+/gi)].map((m) => m[0]);
  return (
    refs.every((k) => o.rows.some((r) => r.id === k && !excluded(r))) &&
    !!s.trim() &&
    !s.includes("[Input needed]") &&
    citations.length > 0 &&
    citations.every(
      (k) =>
        v.some((e) => e.id === k && !expired(e)) &&
        o.rows.some(
          (r) => !excluded(r) && compliant(r, v) && r.links.includes(k),
        ),
    )
  );
}
export function assess(o, v) {
  const mandatory = o.rows.filter((r) => r.mandatory && !excluded(r)),
    issues = [];
  function add(title, path, level = "Critical", r) {
    issues.push({ title, path, level, r, owner: r?.owner || o.manager });
  }
  if (
    !o.rows.length ||
    !o.docs.length ||
    o.rows.some((r) => !o.docs.some((d) => d.id === r.doc))
  )
    add("Extract requirements", "documents");
  for (let r of o.rows) {
    if (excluded(r)) continue;
    if (!r.mandatory && r.review === "Pending review")
      add("Verify classification · " + r.text, "compliance", "Critical", r);
    const problem =
      r.category === "Eligibility" && r.gate === "Failed"
        ? "Eligibility failed"
        : !r.links.length
          ? "Missing evidence"
          : r.links.some((k) => !v.some((e) => e.id === k && !expired(e)))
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
        "Critical",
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
      : o.rows.length && o.rows.every((r) => r.review !== "Pending review")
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
    if (!rows.length)
      rows = o.rows.filter(
        (r) =>
          !excluded(r) &&
          ({ 3: [2, 5], 7: [5, 2], 9: [2] }[i] || []).includes(r.section),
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
      id: id(),
      version: 1,
      ok: false,
      text:
        intro +
        "\n\n" +
        rows
          .map((r) => {
            const proof = v
              .filter(
                (e) => compliant(r, v) && r.links.includes(e.id) && !expired(e),
              )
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
      "Enterprise software development experience",
      "Meridian delivered an enterprise software platform for 12 district offices.",
      "Project case studies",
    ],
    [
      "Technical methodology",
      "Cloud infrastructure supports API integration via an authenticated gateway.",
      "Technical capabilities",
    ],
    [
      "Qualified personnel",
      "The team roster includes two qualified cloud engineers and a project lead.",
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
      "The cybersecurity and operational risk management plan assigns weekly outage reviews to the delivery lead.",
      "Policies",
    ],
  ].map(([name, text, category, expiry], i) => ({
    name,
    text,
    category,
    expiry,
    id: "E-00" + (i + 1),
    provenance: "Synthetic Meridian register",
    issued: day(-365),
  }));
  const ops = [
    [
      sample.split("\n")[0],
      "Digital Services Authority",
      "RFP",
      1250000,
      6,
      sample,
      "Review",
    ],
    [
      "Applied AI and Digital Infrastructure Research Grant",
      "Northbridge University",
      "Grant",
      480000,
      14,
      "Provide company registration.\nApplicants must demonstrate relevant enterprise software development experience.\nA technical methodology is required.\nSupply a risk management plan.",
      "Drafting",
    ],
    [
      "Enterprise Cybersecurity and Digital Transformation Services",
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
        "Cloud Programme.txt",
        "Research brief.txt",
        "Enterprise terms.txt",
      ][j],
      text,
    };
    o.fixture = j === 0;
    o.reference = "MDS-" + (101 + j);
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
    schema: 2,
    reminder: 30,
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
