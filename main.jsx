import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Files,
  ClipboardCheck,
  Database,
  FilePenLine,
  Scale,
  TriangleAlert,
  ListChecks,
  Send,
  ChartNoAxesCombined,
  History,
  ShieldCheck,
  Blocks,
  BookOpen,
  Settings,
  Plus,
  Play,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Search,
  Bell,
  PanelLeft,
  X,
  Clock3,
  CalendarDays,
  FileText,
  GraduationCap,
  Building2,
  Globe2,
  Download,
  Upload,
  Check,
  Target,
  Layers,
  ArrowUpRight,
  FolderOpen,
  Landmark,
  Activity,
  CircleAlert,
  FileWarning,
  ShieldAlert,
  Menu,
  Sparkles,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import { read, download } from "./files";
import {
  id,
  day,
  sections,
  criteria,
  checks,
  categories,
  sample,
  extract,
  rank,
  expired,
  valid,
  excluded,
  compliant,
  bid,
  pct,
  supported,
  assess,
  generate,
  invalidate,
  create,
  seed,
  csv,
} from "./engine";
import {
  key,
  loadWorkspace,
  commit,
  now,
  event,
  approve,
  markVerified,
  maySubmit,
  duplicate,
  versionDraft,
  changes,
  hashText,
} from "./workspace";
import { Audit, Admin } from "./Governance";
import { Landing, Pitch } from "./Launch";
import "./v2.css";
import { Info } from "./info";
import { Focus, Actions } from "./Focus";
import "./polish.css";
const nav = {
  app: ["Command Centre", LayoutDashboard],
  opportunities: ["Opportunities", BriefcaseBusiness],
  documents: ["Documents", Files],
  compliance: ["Compliance", ClipboardCheck],
  vault: ["Evidence Vault", Database],
  studio: ["Proposal Studio", FilePenLine],
  decision: ["Bid Decision", Scale],
  risks: ["Risks", TriangleAlert],
  tasks: ["Tasks", ListChecks],
  submission: ["Submission Centre", Send],
  impact: ["Business Impact", ChartNoAxesCombined],
  audit: ["Audit Trail", History],
  trust: ["Trust Centre", ShieldCheck],
  features: ["Features", Blocks],
  documentation: ["Documentation", BookOpen],
  admin: ["Admin", Settings],
};
const pages = Object.keys(nav);
const names = {
  architecture: "Architecture",
  data: "Data governance",
  security: "Security",
  presentation: "Presentation",
  pitchdeck: "Pitch deck",
  prompt: "Master prompt",
};
const path = () => {
  let p = location.pathname.split("/")[1];
  if (!p) return "home";
  if (p === "demo-user") return "documents";
  return p === "demo-admin"
    ? "admin"
    : Object.hasOwn(nav, p) || Object.hasOwn(names, p)
      ? p
      : "app";
};
let saved;
const money = (n, c) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: c,
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(n);
const date = (d) =>
  new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
const due = (o) => Math.ceil((Date.parse(o.deadline) - Date.now()) / 86400000);
const match = (q, ...xs) =>
  xs.join(" ").toLowerCase().includes(q.toLowerCase());
const stages = [
  "Discovered",
  "Screening",
  "Bid Approved",
  "Drafting",
  "Review",
];
const flow = [
  [
    "documents",
    "A missing form can disqualify a strong bid. Open the flagship source and re-run extraction. Identical clauses keep their reviews.",
  ],
  [
    "compliance",
    "Open §5 to compare the source and ranked records. Check §9 for the missing form.",
  ],
  ["decision", "Inspect the eligibility constraint and adjust a score."],
  ["risks", "Inspect critical blockers. Each row leads to the affected work."],
  [
    "vault",
    "Inspect the expired ISO 27001 record. Next, add a renewal and a signed Form A directly from their clauses.",
  ],
  [
    "compliance",
    "Open §5 and §9 in turn. Choose Add proof, use the synthetic example and verify the excerpt before linking.",
  ],
  [
    "studio",
    "Regenerate, inspect the citations, then approve the reviewed sections.",
  ],
  [
    "submission",
    "Confirm the package checklist and check readiness. Print the proposal or download the matrix.",
  ],
];
function Bar({ n }) {
  return (
    <div className="bar">
      <div style={{ width: n + "%" }} />
    </div>
  );
}
function Tag({ children, c = "" }) {
  return <span className={"tag " + c}>{children}</span>;
}
function Box({ title, action, children }) {
  return (
    <section>
      {title && (
        <header>
          <h2>{title}</h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
function SearchBox({ q, set }) {
  return (
    <input
      className="search"
      placeholder="Search records…"
      value={q}
      onChange={(e) => set(e.target.value)}
    />
  );
}
function Field({
  name,
  label = name,
  value = "",
  type = "text",
  options,
  required = false,
  ...props
}) {
  let El = options ? "select" : type === "area" ? "textarea" : "input";
  return (
    <label className={type === "area" ? "wide" : ""}>
      {label}
      {required ? " *" : ""}
      <El
        name={name}
        type={type}
        defaultValue={value}
        required={required}
        {...props}
      >
        {options?.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </El>
    </label>
  );
}
function App() {
  const [db, set] = state(() => (saved ? JSON.parse(saved) : seed())),
    [page, setPage] = state(path),
    [modal, open] = state(null),
    [menu, toggle] = state(false),
    [q, query] = state(""),
    [filter, filterBy] = state("All"),
    [sort, sortBy] = state("Deadline"),
    [collapsed, collapse] = state(false),
    [matrixSort, setMatrixSort] = state("Source"),
    [step, tour] = state(location.pathname.startsWith("/demo-user") ? 0 : -1),
    [toast, tell] = state(""),
    [busy, wait] = state(false),
    [change, tick] = state(0);
  const { ops, vault: v, log } = db,
    o = ops.find((x) => x.id === db.current) || ops[0],
    a = o && assess(o, v);
  const global = ![
    "documents",
    "compliance",
    "studio",
    "decision",
    "risks",
    "tasks",
    "submission",
  ].includes(page);
  useEffect(() => {
    onpopstate = () => {
      setPage(path());
      open(null);
      query("");
      filterBy("All");
    };
    let t = setInterval(() => tick((x) => x + 1), 30000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (toast) {
      let t = setTimeout(() => tell(""), 3500);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    document.title = (nav[page]?.[0] || names[page]) + " · BidForge AI";
    window.scrollTo(0, 0);
  }, [page]);
  useEffect(() => {
    let fn = (e) => {
      if (e.key === "Escape") {
        open(null);
        toggle(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        open({ kind: "Search" });
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);
  function save(action, entity = o?.title || "Workspace") {
    for (const x of db.ops) {
      versionDraft(x);
      if (x.stage === "Ready" && assess(x, db.vault).blocked)
        x.stage = "Review";
    }
    if (action)
      log.unshift(
        event(
          action,
          entity,
          arguments[2] || o?.id || "workspace",
          arguments[3],
          arguments[4],
        ),
      );
    try {
      saved = commit(localStorage, saved, db);
      set({ ...db });
      if (action) tell(action);
      return true;
    } catch (e) {
      alert(
        e.message.includes("another tab")
          ? e.message
          : "Storage unavailable. Change rolled back. Export records or reduce document size.",
      );
      open(null);
      set(JSON.parse(saved));
      return false;
    }
  }
  function go(p, x) {
    if (p === "demo-user") {
      location.assign("/demo-user");
      return;
    }
    if (x) {
      db.current = x.id;
      save();
    }
    history.pushState(null, "", "/" + p);
    setPage(p);
    open(null);
    toggle(false);
    query("");
    filterBy("All");
    window.scrollTo(0, 0);
  }
  function guide(n) {
    tour(n);
    if (n >= 0)
      go(
        flow[n][0],
        n === 0 ? ops.find((x) => x.title === sample.split("\n")[0]) || o : o,
      );
  }
  function edit(kind, item = {}) {
    open({ kind, item });
  }
  function link(p, title, icon) {
    return (
      <button className="link" onClick={() => go(p)}>
        {title}
        {icon}
      </button>
    );
  }
  function exportData(type) {
    let rows = {
      Matrix: [
        [
          "ID",
          "Requirement",
          "Document",
          "Reference",
          "Quote",
          "Mandatory",
          "Category",
          "Owner",
          "Evidence",
          "Review",
          "Gate",
          "Effective status",
          "Notes",
        ],
        ...o.rows.map((r) => [
          r.id,
          r.text,
          r.source,
          r.ref,
          r.quote,
          r.mandatory,
          r.category,
          r.owner,
          r.links.join(" "),
          r.review,
          r.gate,
          status(r),
          r.notes,
        ]),
      ],
      Evidence: [
        ["ID", "Name", "Category", "Excerpt", "Expiry", "Linked clauses"],
        ...v.map((e) => [
          e.id,
          e.name,
          e.category,
          e.text,
          e.expiry,
          o.rows
            .filter((r) => r.links.includes(e.id))
            .map((r) => r.id)
            .join(" "),
        ]),
      ],
      Risks: [
        ["Severity", "Issue", "Owner", "Source", "Resolve in"],
        ...a.issues.map((i) => [
          i.level,
          i.title,
          i.owner,
          i.r?.source || o.title,
          i.path,
        ]),
      ],
      Decision: [
        [bid(o).label, bid(o).total, bid(o).reason],
        ...criteria.map((c, i) => [c, o.scores[i], o.weights[i]]),
      ],
      Readiness: [
        ["Score", a.score, a.blocked ? "Blocked" : "Clear"],
        ["Compliance", "Evidence", "Approvals", "Checklist"],
        a.parts,
        ...a.issues.map((i) => [i.title, i.r?.ref]),
      ],
    }[type];
    download(
      type + ".csv",
      csv([
        [
          o.id,
          o.title,
          new Date().toISOString(),
          "Local assessment • verify manually",
        ],
        ...rows,
      ]),
    );
    save("Exported " + type);
  }
  function exp(t) {
    return (
      <button onClick={() => exportData(t)}>
        <Download />
        {t} CSV
      </button>
    );
  }
  function status(r) {
    return excluded(r)
      ? "Not applicable"
      : r.gate === "Failed" && r.category === "Eligibility"
        ? "Failed"
        : !r.links.length
          ? "Missing evidence"
          : r.links.some((k) => !v.some((e) => e.id === k && !expired(e)))
            ? "Expired"
            : compliant(r, v)
              ? "Compliant"
              : r.review === "Compliant"
                ? "Pending review"
                : r.review;
  }
  const active = ops
      .filter((x) => !x.record)
      .sort((x, y) => Date.parse(x.deadline) - Date.parse(y.deadline)),
    all = active.flatMap((x) =>
      x.rows.filter((r) => r.mandatory && !excluded(r)),
    ),
    missing = all.filter((r) => !valid(r, v)),
    late = active.flatMap((x) =>
      x.tasks.filter(
        (t) => t.due < day() && !["Approved", "Complete"].includes(t.status),
      ),
    );
  const risks = active.flatMap((x) =>
    assess(x, v).issues.map((i) => ({ ...i, x })),
  );
  function issue(i) {
    go(i.path, i.x || o);
    if (i.path === "compliance") edit("Review requirement", i.r);
    if (i.path === "opportunities") edit("Edit opportunity", i.x || o);
  }
  function pipeline(data, compact = false) {
    return (
      <div className={compact ? "scroll compact" : "scroll"}>
        <table>
          <thead>
            <tr>
              {[
                "Opportunity",
                ...(compact ? [] : ["Value", "Manager"]),
                "Stage",
                "Deadline",
                "Readiness",
                "",
              ].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((x) => {
              let Icon = {
                  Grant: GraduationCap,
                  Tender: Building2,
                  RFP: Landmark,
                }[x.type],
                n = assess(x, v).score;
              return (
                <tr key={x.id} onClick={() => go("compliance", x)}>
                  <td>
                    <button className="plain title">
                      <i className={x.type}>
                        <Icon />
                      </i>
                      <span>
                        {x.title}
                        <small>
                          {x.type} · {x.issuer}
                        </small>
                      </span>
                    </button>
                  </td>
                  {!compact && (
                    <>
                      <td>
                        {money(x.value, x.currency)} {x.currency}
                      </td>
                      <td>{x.manager}</td>
                    </>
                  )}
                  <td>
                    <Tag
                      c={
                        x.stage === "Review"
                          ? "purple"
                          : x.stage === "Screening"
                            ? "orange"
                            : "blue"
                      }
                    >
                      {x.stage}
                    </Tag>
                  </td>
                  <td>
                    {date(x.deadline)}
                    <small className={due(x) <= 7 ? "red" : ""}>
                      {x.record
                        ? "Recorded"
                        : due(x) <= 0
                          ? "Due or past"
                          : due(x) + " days left"}
                    </small>
                  </td>
                  <td>
                    <b>{n}%</b>
                    <Bar n={n} />
                  </td>
                  <td>
                    {compact ? (
                      <ChevronRight />
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          edit("Edit opportunity", x);
                        }}
                      >
                        Edit
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!data.length && <p>No opportunities here. Create one to start.</p>}
      </div>
    );
  }
  function dashboard() {
    const totals = {};
    active.forEach(
      (x) => (totals[x.currency] = (totals[x.currency] || 0) + Number(x.value)),
    );
    const focus = active.find((x) => x.id === o?.id) || active[0];
    const upcoming = active.filter((x) => Date.parse(x.deadline) > Date.now());
    return (
      <>
        <div className="heading dashhead">
          <div>
            <h1>Command Centre</h1>
            <p>
              Portfolio overview <span>·</span>{" "}
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
          <div className="row">
            <button onClick={() => guide(0)}>
              <Play />
              Start guided demo
            </button>
            <button className="primary" onClick={() => edit("New opportunity")}>
              <Plus />
              New opportunity
            </button>
          </div>
        </div>
        <div className="metrics">
          {[
            [
              BriefcaseBusiness,
              "Active opportunities",
              active.length,
              new Set(active.map((x) => x.country)).size + " countries",
              "blue",
              "opportunities",
            ],
            [
              Layers,
              "Pipeline value",
              Object.entries(totals)
                .map(([c, n]) => money(n, c))
                .join(" / ") || "—",
              Object.keys(totals).join(" / ") + " · Active bids",
              "purple",
              "opportunities",
            ],
            [
              ShieldCheck,
              "Mandatory compliance",
              all.length
                ? Math.round(
                    pct(all.filter((r) => compliant(r, v)).length, all.length),
                  ) + "%"
                : "—",
              missing.length + " evidence gaps",
              "green",
              "compliance",
            ],
            [
              Clock3,
              "Due within 7 days",
              active.filter(
                (x) => due(x) <= 7 && Date.parse(x.deadline) > Date.now(),
              ).length,
              upcoming[0]
                ? "Next · " + date(upcoming[0].deadline)
                : "No upcoming deadlines",
              "orange",
              "submission",
            ],
          ].map(([Icon, label, n, sub, c, p]) => (
            <button
              className="metric"
              key={label}
              onClick={() =>
                go(
                  p,
                  p === "submission"
                    ? upcoming[0] || focus
                    : p === "compliance"
                      ? active.find((x) =>
                          x.rows.some((r) => missing.includes(r)),
                        ) || focus
                      : undefined,
                )
              }
            >
              <div className="row">
                {label}
                <i className={c}>
                  <Icon />
                </i>
              </div>
              <strong>{n}</strong>
              <small>{sub}</small>
            </button>
          ))}
        </div>
        <Focus
          items={active}
          x={focus}
          v={v}
          go={go}
          choose={(x) => {
            db.current = x.id;
            save();
          }}
          date={date}
          money={money}
        />
        <div className="columns">
          <Box
            title="Opportunity pipeline"
            action={link("opportunities", "View all", <ArrowRight />)}
          >
            {pipeline(active.slice(0, 5), true)}
          </Box>
          {focus && <Actions x={focus} v={v} issue={issue} go={go} />}
        </div>
        <div className="columns">
          <Box
            title="Recent activity"
            action={link("audit", "Audit trail", <ArrowRight />)}
          >
            {events(log.slice(0, 4))}
          </Box>
          <Box title="Workspace overview">
            {[
              [
                "High-risk bids",
                active.filter((x) => assess(x, v).blocked).length,
                "opportunities",
              ],
              [
                "Expiring in " + db.reminder + " days",
                v.filter(
                  (e) =>
                    e.expiry && e.expiry <= day(db.reminder) && !expired(e),
                ).length,
                "vault",
              ],
              [
                "Pending approvals",
                active.reduce(
                  (n, x) => n + sections.length - assess(x, v).approved,
                  0,
                ),
                "studio",
              ],
              ["Overdue tasks", late.length, "tasks"],
            ].map(([t, n, p]) => (
              <button key={p} className="line" onClick={() => go(p)}>
                {t}
                <b>{n}</b>
              </button>
            ))}
          </Box>
        </div>
      </>
    );
  }
  function events(list) {
    return list.map((l, i) => (
      <div className="line" key={i}>
        <i>
          <Activity />
        </i>
        <span>
          {l.action}
          <small>
            {l.entity} · {l.actor}
          </small>
        </span>
        <small>{new Date(l.at).toLocaleString()}</small>
      </div>
    ));
  }

  function fileInput(cb) {
    async function load(f) {
      wait(true);
      try {
        cb(await read(f), f.name);
      } catch (e) {
        save(
          "File validation rejected",
          o?.title,
          o?.id,
          "Rejected",
          "Validation",
        );
        alert("Cannot read file. " + e.message);
      } finally {
        wait(false);
      }
    }
    return (
      <label
        className="drop wide"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (!busy) load(e.dataTransfer.files[0]);
        }}
      >
        <Upload />
        {busy ? "Reading…" : "Drop a file or click to browse"}
        <small>TXT, PDF or DOCX · 5 MB · synthetic data only</small>
        <input
          hidden
          type="file"
          accept=".txt,.docx,.pdf"
          disabled={busy}
          onChange={(e) => {
            if (e.target.files.length) load(e.target.files[0]);
            e.target.value = "";
          }}
        />
      </label>
    );
  }
  async function process(doc, prior, confirmed = false) {
    if (busy) return;
    wait(true);
    try {
      if (doc.text.length > 150000) return alert("Maximum 150,000 characters.");
      if (duplicate(o, doc)) return alert("Already imported. Use Re-extract.");
      const changed = prior && doc.text !== prior.text;
      doc.version = prior ? (prior.version || 1) + (changed ? 1 : 0) : 1;
      doc.hash = await hashText(doc.text);
      doc.imported = prior && !changed ? prior.imported : now();
      doc.provenance =
        prior && !changed ? prior.provenance : "User-provided text";
      let rows = extract(doc, o.manager);
      if (!rows.length)
        return alert(
          "No obligations detected. Try including “must” or “shall”.",
        );
      if (prior) {
        let old = o.rows.filter((r) => r.doc === prior.id);
        let used = new Set();
        rows = rows.map((r) => {
          let match = old.find((x) => x.quote === r.quote && !used.has(x.id));
          if (match) {
            used.add(match.id);
            return {
              ...match,
              ref: r.ref,
              source: doc.name,
              version: doc.version,
            };
          }
          return r;
        });
        if (doc.text !== prior.text) {
          const delta = changes(old, rows);
          if (!confirmed) {
            edit("Review changes", { prior, doc, delta });
            return;
          }
          const { history = [], ...previous } = prior;
          doc.history = [
            ...history,
            { ...previous, rows: structuredClone(old) },
          ];
          for (const t of o.tasks)
            if (
              old.some((r) => t.requirement === r.id) &&
              !used.has(t.requirement)
            ) {
              t.previousRequirement = t.requirement;
              t.requirement = "None";
            }
          const diff = delta
            .map(({ before, after }) =>
              [
                before && "Previous · " + before.quote,
                after && "Revised · " + after.quote,
              ]
                .filter(Boolean)
                .join("\n"),
            )
            .join("\n\n");
          o.amend = [
            o.amend,
            diff ||
              "Document wording changed. Review the original and current versions.",
          ]
            .filter(Boolean)
            .join("\n");
          invalidate(o);
        }
        o.rows = o.rows.filter((r) => r.doc !== prior.id);
        Object.assign(prior, doc);
      } else {
        if (o.docs.some((d) => d.text === doc.text))
          return alert("Already imported. Use Re-extract.");
        o.docs.push(doc);
        invalidate(o);
      }
      o.rows.push(...rows);
      if (o.stage === "Discovered") o.stage = "Screening";
      if (
        save(
          (changed ? "Amended · approvals reopened · " : "") +
            "Extracted " +
            rows.length +
            " requirements · " +
            doc.name,
          o.title,
          doc.id,
          "Saved",
          "Source",
        )
      )
        go("compliance");
    } catch (e) {
      alert(e.message);
    } finally {
      wait(false);
    }
  }
  function dialog() {
    const { kind: k, item: x = {} } = modal,
      opp = k.includes("opportunity"),
      req = k === "Review requirement",
      repair = k === "Resolve requirement",
      evi = k.includes("evidence"),
      task = k.includes("task"),
      doc = k === "Import document" || k === "Compare amendment",
      find = k === "Search",
      notification = k === "Notifications";
    const form = (ev) => {
      ev.preventDefault();
      const data = new FormData(ev.target),
        d = Object.fromEntries(data);
      if (
        [...ev.target.querySelectorAll("[required]")].some(
          (el) => !el.value.trim(),
        )
      )
        return alert("Complete all required fields.");
      let action = k,
        entity = o?.title;
      if (k === "Review changes") return process(x.doc, x.prior, true);
      if (opp) {
        d.deadline = d.deadline + ":00" + d.zone;
        if (
          !Date.parse(d.deadline) ||
          (d.publication && d.publication > d.deadline.slice(0, 10))
        )
          return alert("Check publication and deadline.");
        d.currency = d.currency.toUpperCase();
        try {
          money(0, d.currency);
        } catch {
          return alert("Use a three-letter currency code.");
        }
        if (
          !/^[A-Z]{3}$/.test(d.currency) ||
          (d.url && !/^https?:\/\//i.test(d.url))
        )
          return alert("Check currency or URL.");
        if (!x.record && !stages.includes(d.stage))
          return alert("Use submission review to change stage.");
        d.value = Number(d.value);
        if (x.id) {
          if (
            x.record &&
            !["Submitted", "Awarded", "Unsuccessful"].includes(d.stage)
          )
            return;
          Object.assign(x, d);
          invalidate(x);
        } else {
          let newOp = create({
            ...d,
            proposalId: id(),
            proposalVersion: 0,
            organisation: db.org.id,
          });
          ops.unshift(newOp);
          db.current = newOp.id;
        }
        entity = d.title;
      } else if (doc) {
        return process(
          { id: x.id || id(), name: d.name, text: d.text },
          x.id ? x : null,
        );
      } else if (repair) {
        if (!o.rows.includes(x) || x.gate === "Failed" || o.record)
          return alert("Reopen the requirement and review its status.");
        const old = v.filter((e) => x.links.includes(e.id) && expired(e));
        const record = {
          id: "E-" + id(),
          name: d.name.trim(),
          text: d.text.trim(),
          category: d.category,
          expiry: d.expiry,
          issued: day(),
          provenance: "Reviewer-provided proof",
        };
        if (
          expired(record) ||
          (old.length && !record.expiry) ||
          !data.has("verified") ||
          record.text.length > 150000
        )
          return alert(
            "Check supporting text, expiry and reviewer confirmation.",
          );
        const prior = x.links.join(", ") || "none";
        v.push(record);
        x.links = [
          ...x.links.filter((k) => v.some((e) => e.id === k && !expired(e))),
          record.id,
        ];
        x.review = "Compliant";
        markVerified(x);
        if (x.category === "Eligibility") x.gate = "Confirmed";
        x.notes =
          (x.notes ? x.notes + "\n" : "") +
          "Verified " +
          record.id +
          " · " +
          day();
        invalidate(o);
        action =
          x.id +
          " cleared · " +
          prior +
          " → " +
          x.links.join(", ") +
          " · Approvals reopened";
      } else if (req) {
        d.links = data.getAll("links");
        d.mandatory = !!d.mandatory;
        d.checked = !!d.checked;
        d.section = sections.indexOf(d.section);
        if (
          (((x.original || x.mandatory) && !d.mandatory) ||
            d.review === "Not applicable" ||
            (x.mandatory && x.category !== d.category)) &&
          (!d.checked || !d.notes.trim())
        )
          return alert(
            "Exclusions and reclassification need notes and reviewer confirmation.",
          );
        if (
          x.mandatory &&
          x.category === "Eligibility" &&
          x.gate === "Failed" &&
          d.gate === "Failed" &&
          (!d.mandatory ||
            d.category !== "Eligibility" ||
            d.review === "Not applicable")
        )
          return alert("Resolve the failed eligibility assessment first.");
        if (d.review === "Compliant" && !compliant(d, v))
          return alert(
            "Link valid evidence and confirm eligibility, or choose Pending review.",
          );
        action =
          x.id +
          " · " +
          x.review +
          " → " +
          d.review +
          " · " +
          d.gate +
          " · " +
          d.links.join(", ");
        if (
          x.gate === "Failed" &&
          d.gate !== "Failed" &&
          (!d.notes.trim() ||
            !confirm(
              "Confirm eligibility reassessment against the supporting records?",
            ))
        )
          return alert("Explain eligibility reassessment in review notes.");
        if (
          d.review === "Compliant" &&
          (x.review !== d.review ||
            x.gate !== d.gate ||
            x.links.join() !== d.links.join() ||
            x.text !== d.text) &&
          !confirm(
            "Confirm you verified these records against the current clause?",
          )
        )
          return;
        action += " · " + d.owner + " · approvals reopened";
        Object.assign(x, d);
        markVerified(x);
        invalidate(o);
      } else if (evi) {
        if (d.issued && (d.issued > day() || (d.expiry && d.issued > d.expiry)))
          return alert("Check issue and expiry dates.");
        if (!d.text.trim() || d.text.length > 150000)
          return alert("Add up to 150,000 characters of supporting text.");
        if (x.id) {
          Object.assign(x, d);
          affect(x);
        } else v.push({ ...d, id: "E-" + id() });
        entity = d.name;
      } else if (task) {
        if (
          d.requirement !== "None" &&
          !o.rows.some((r) => r.id === d.requirement)
        )
          return alert("Select a current requirement.");
        const t = x.id ? x : { id: id() };
        const entry = {
          id: id(),
          at: now(),
          by: db.user.name,
          owner: d.owner,
          status: d.status,
          comment: d.comments !== x.comments ? d.comments : "",
        };
        Object.assign(t, d);
        (t.history ??= []).unshift(entry);
        if (!x.id) o.tasks.push(t);
        action =
          d.title +
          " · " +
          d.owner +
          " · " +
          d.status +
          (entry.comment ? " · Comment updated" : "");
      } else if (k === "Record submission") {
        if (!maySubmit(o, v)) return alert("Recheck readiness.");
        o.record = {
          id: id(),
          ref: d.reference,
          at: now(),
          proposal: o.proposalId,
          version: o.proposalVersion,
          sections: o.draft.map((s) => s.approval?.id),
          hashes: o.docs.map((d) => d.hash),
        };
        o.stage = "Submitted";
        action += " · " + d.reference;
      }
      if (
        save(
          action,
          entity,
          x.id || (task ? o.tasks.at(-1).id : evi ? v.at(-1).id : db.current),
          "Saved",
          k,
        )
      ) {
        open(null);
        if (opp && !x.id) go("documents");
      }
    };
    function affect(e, remove = false) {
      for (let z of ops)
        for (let r of z.rows)
          if (r.links.includes(e.id)) {
            if (remove) r.links = r.links.filter((k) => k !== e.id);
            r.review = "Pending review";
            if (r.category === "Eligibility" && r.gate !== "Failed")
              r.gate = "Pending verification";
            invalidate(z);
          }
    }
    function remove() {
      if (!confirm("Delete this record and its associations?")) return;
      if (opp) {
        db.ops = ops.filter((y) => y.id !== x.id);
        db.current = db.ops[0]?.id;
      }
      if (evi) {
        affect(x, true);
        db.vault = v.filter((y) => y.id !== x.id);
      }
      if (task) o.tasks = o.tasks.filter((y) => y.id !== x.id);
      save("Deleted " + (x.title || x.name));
      open(null);
    }
    let f = (name, label, type = "text", required = false, props = {}) => (
        <Field
          {...{ name, label, type, required }}
          value={x[name]}
          {...props}
        />
      ),
      sel = (name, label, options, value = x[name]) => (
        <Field {...{ name, label, options, value }} />
      );
    return (
      <dialog
        key={k}
        aria-label={k}
        ref={(el) => {
          if (el && !el.open) el.showModal();
        }}
        onCancel={() => open(null)}
      >
        <header>
          <h2>{k}</h2>
          <button aria-label="Close" onClick={() => open(null)}>
            <X />
          </button>
        </header>
        {find ? (
          <Finder ops={ops} go={go} />
        ) : notification ? (
          <>
            {risks.map((i, j) => (
              <button className="line" key={j} onClick={() => issue(i)}>
                <span>
                  {i.title}
                  <small>{i.x.title}</small>
                </span>
                <ChevronRight />
              </button>
            ))}
            {!risks.length && <p>No alerts</p>}
          </>
        ) : (
          <form key={k} onSubmit={form}>
            <div className="grid">
              {k === "Review changes" && (
                <div className="wide">
                  <p>
                    Confirm the revision to retain the previous source, reopen
                    approvals and require reconciliation. Check dates, weights
                    and mandatory terms.
                  </p>
                  <div className="comparison">
                    <b>Original · v{x.prior.version}</b>
                    <b>Revised · v{x.doc.version}</b>
                    {x.delta.map(({ before, after }, index) => (
                      <React.Fragment key={index}>
                        <blockquote>
                          {before?.quote || "Added clause"}
                        </blockquote>
                        <blockquote>
                          {after?.quote || "Removed clause"}
                        </blockquote>
                      </React.Fragment>
                    ))}
                  </div>
                  <details>
                    <summary>Compare full text</summary>
                    <div className="comparison">
                      <pre>{x.prior.text}</pre>
                      <pre>{x.doc.text}</pre>
                    </div>
                  </details>
                </div>
              )}
              {opp && (
                <>
                  {f("title", "Opportunity title", "text", true)}
                  {f("issuer", "Issuing organisation", "text", true)}
                  {f("reference", "Reference", "text", false, {
                    maxLength: 120,
                  })}
                  {sel("type", "Type", ["RFP", "Grant", "Tender"])}
                  {f("country", "Country", "text", true)}
                  {f("value", "Estimated value", "number", true, {
                    min: 0,
                    max: 1e14,
                    step: 0.01,
                  })}
                  {f("currency", "Currency", "text", true, {
                    value: x.currency || "USD",
                    pattern: "[A-Za-z]{3}",
                  })}
                  {f("deadline", "Deadline", "datetime-local", true, {
                    value: x.deadline?.slice(0, 16),
                  })}
                  {f("zone", "UTC offset ±HH:MM", "text", true, {
                    value: x.zone || "+00:00",
                    pattern: "(-|[+])((0[0-9]|1[0-3]):[0-5][0-9]|14:00)",
                  })}
                  {f("publication", "Publication date", "date")}
                  {f("manager", "Proposal manager", "text", true, {
                    value: x.manager || "Alex Morgan",
                  })}
                  {f("url", "Source URL", "url", false, {
                    pattern: "https?://.+",
                  })}
                  {sel(
                    "stage",
                    "Stage",
                    x.record
                      ? ["Submitted", "Awarded", "Unsuccessful"]
                      : stages,
                    x.stage === "Ready" ? "Review" : x.stage,
                  )}
                  {f("description", "Description", "area")}
                </>
              )}
              {(evi || doc) && (
                <>
                  {fileInput((text, name) => {
                    let form = document.querySelector("dialog form");
                    if (form) {
                      form.elements.text.value = text;
                      form.elements.name.value = name;
                    }
                  })}
                  {f(
                    "name",
                    doc ? "Source name" : "Evidence title",
                    "text",
                    true,
                    { value: x.name || (doc ? "Pasted source.txt" : "") },
                  )}
                  {evi && (
                    <>
                      {sel("category", "Category", [
                        "Company registration",
                        "Certifications",
                        "Financial documents",
                        "Project case studies",
                        "Staff qualifications",
                        "Technical capabilities",
                        "Policies",
                        "Client references",
                        "Insurance documents",
                        "Research publications",
                        "Previous proposals",
                        "Submission forms",
                      ])}
                      {f("expiry", "Expiry", "date")}
                      {f("issued", "Issued", "date", false, { max: day() })}
                      {f("provenance", "Provenance")}
                    </>
                  )}
                  {f(
                    "text",
                    doc ? "Paste or review source" : "Evidence text",
                    "area",
                    true,
                    { maxLength: 150000, rows: 9 },
                  )}
                </>
              )}
              {task && (
                <>
                  {f("title", "Task", "text", true)}
                  {f("owner", "Assigned owner", "text", true)}
                  {f("due", "Due date", "date", true)}
                  {sel("priority", "Priority", ["High", "Normal", "Low"])}
                  {sel("status", "Status", [
                    "Open",
                    "In progress",
                    "Complete",
                    "Approved",
                  ])}
                  {sel("requirement", "Requirement", [
                    "None",
                    ...o.rows.map((r) => r.id),
                  ])}
                  {sel("section", "Section", ["None", ...sections])}
                  {f("description", "Description", "area")}
                  {f("comments", "Review comments", "area")}
                  {!!x.history?.length && (
                    <details className="wide">
                      <summary>Task history ({x.history.length})</summary>
                      {x.history.map((h) => (
                        <blockquote key={h.id}>
                          {h.owner} · {h.status}
                          <p>{h.comment}</p>
                          <small>
                            {h.by} · {h.at}
                          </small>
                        </blockquote>
                      ))}
                    </details>
                  )}
                </>
              )}
              {repair && <Repair x={x} o={o} v={v} fileInput={fileInput} />}
              {req && (
                <>
                  <blockquote className="wide">
                    {x.quote}
                    <small>
                      {x.id} · {x.source} · {x.ref} · v{x.version || 1}
                    </small>
                    <small>
                      Source classification · {x.obligation}{" "}
                      {x.scored ? " · Scored" : ""}{" "}
                      {x.weight ? " · Evaluation weight " + x.weight + "%" : ""}{" "}
                      {x.uncertain || x.category === "Eligibility"
                        ? " · Human verification required"
                        : ""}
                    </small>
                    <small>
                      {[...(x.thresholds || []), ...(x.dates || [])].join(
                        " · ",
                      )}{" "}
                      {x.verification &&
                        " · Last review " +
                          x.verification.by +
                          " " +
                          x.verification.at}
                    </small>
                  </blockquote>
                  {!o.record && !valid(x, v) && x.gate !== "Failed" && (
                    <button
                      className="wide repairButton"
                      type="button"
                      onClick={() => edit("Resolve requirement", x)}
                    >
                      <Plus />
                      Add proof and review this clause
                      <ArrowRight />
                    </button>
                  )}
                  {f("text", "Requirement", "area", true)}
                  {sel("category", "Category", categories)}
                  {f("owner", "Owner", "text", true)}
                  {sel(
                    "section",
                    "Proposal section",
                    sections,
                    sections[x.section],
                  )}
                  {sel("review", "Compliance status", [
                    "Compliant",
                    "Pending review",
                    "Partially compliant",
                    "Missing evidence",
                    "Not applicable",
                  ])}
                  {sel("gate", "Eligibility assessment", [
                    "Unknown",
                    "Pending verification",
                    "Confirmed",
                    "Failed",
                  ])}
                  <label>
                    <input
                      type="checkbox"
                      name="mandatory"
                      defaultChecked={x.mandatory}
                    />{" "}
                    Mandatory
                  </label>
                  {f("notes", "Review notes", "area")}
                  <label className="wide">
                    <input
                      type="checkbox"
                      name="checked"
                      defaultChecked={x.checked}
                    />{" "}
                    I reviewed and justify any exclusion or category change.
                  </label>
                  <div className="wide">
                    <h3>Link supporting evidence</h3>
                    <p>
                      Ranked by shared terms. Check relevance before linking.
                    </p>
                    {rank(x, v).map((e) => (
                      <label className="line" key={e.id}>
                        <input
                          type="checkbox"
                          name="links"
                          value={e.id}
                          defaultChecked={x.links.includes(e.id)}
                        />
                        <span>
                          {e.name} · {e.id} {expired(e) && " · EXPIRED"}
                          <small>{e.text.slice(0, 170)}</small>
                          <small>
                            Relevance {Math.round(e.score * 100)}% · Matches ·{" "}
                            {e.words.join(", ") || "none"}
                          </small>
                        </span>
                      </label>
                    ))}
                  </div>
                </>
              )}
              {k === "Record submission" && (
                <>
                  {f(
                    "reference",
                    "External submission reference",
                    "text",
                    true,
                  )}
                  <label>
                    <input required type="checkbox" /> I confirm submission
                    outside BidForge.
                  </label>
                </>
              )}
            </div>
            <footer className="row">
              {x.id && (evi || opp || task) && (
                <button type="button" className="red" onClick={remove}>
                  Delete
                </button>
              )}
              <button disabled={busy} className="primary">
                {k === "Review changes"
                  ? "Apply amendment"
                  : repair
                    ? "Verify and link proof"
                    : doc
                      ? "Extract requirements"
                      : "Save changes"}
              </button>
            </footer>
          </form>
        )}
      </dialog>
    );
  }
  function content() {
    const search = <SearchBox q={q} set={query} />;
    const select = (xs) => (
      <select
        aria-label="Filter"
        value={filter}
        onChange={(e) => filterBy(e.target.value)}
      >
        {["All", ...xs].map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    );
    if (page === "app") return dashboard();
    if (!global && !o)
      return (
        <button onClick={() => edit("New opportunity")}>
          Create your first opportunity
        </button>
      );
    switch (page) {
      case "opportunities":
        return (
          <Box>
            <header>
              {search}
              {select([
                "Grant",
                "Tender",
                "RFP",
                ...stages,
                "Ready",
                "Submitted",
                "Awarded",
                "Unsuccessful",
              ])}
              <select
                aria-label="Sort"
                value={sort}
                onChange={(e) => sortBy(e.target.value)}
              >
                <option>Deadline</option>
                <option>Title</option>
              </select>
              <button
                className="primary"
                onClick={() => edit("New opportunity")}
              >
                <Plus />
                New opportunity
              </button>
            </header>
            {pipeline(
              ops
                .filter(
                  (x) =>
                    match(q, x.title, x.issuer, x.country) &&
                    ["All", x.type, x.stage].includes(filter),
                )
                .sort((x, y) =>
                  sort === "Deadline"
                    ? Date.parse(x.deadline) - Date.parse(y.deadline)
                    : x.title.localeCompare(y.title),
                ),
            )}
          </Box>
        );
      case "documents":
        return (
          <>
            <Box
              title="Source documents"
              action={
                <div className="row">
                  <button
                    onClick={() => download("Cloud Programme.txt", sample)}
                  >
                    <Download />
                    Sample RFP
                  </button>
                  <button
                    className="primary"
                    onClick={() => edit("Import document")}
                  >
                    <Upload />
                    Import or paste
                  </button>
                </div>
              }
            >
              <p>
                English obligation detection · Verify wording, dates and
                eligibility manually. No OCR.
              </p>
              {o.docs.map((d) => (
                <details key={d.id}>
                  <summary>
                    {d.name} · {d.text.trim().split(/\s+/).length} words ·{" "}
                    {o.rows.filter((r) => r.doc === d.id).length} requirements
                  </summary>
                  <p>
                    {d.id} · v{d.version} · {d.imported} · {d.provenance}
                  </p>
                  <small style={{ overflowWrap: "anywhere" }}>
                    SHA-256 · {d.hash}
                  </small>
                  <pre>{d.text}</pre>
                  {d.history?.map((h) => (
                    <details key={h.version}>
                      <summary>
                        Original v{h.version} · {h.name}
                      </summary>
                      <pre>{h.text}</pre>
                    </details>
                  ))}
                  <div className="row">
                    <button onClick={() => process({ ...d }, d)}>
                      Re-extract
                    </button>
                    <button onClick={() => edit("Compare amendment", d)}>
                      Compare amendment
                    </button>
                  </div>
                </details>
              ))}
            </Box>
            {o.amend && (
              <Box title="Changes requiring review">
                <pre>{o.amend}</pre>
                <button
                  onClick={() => {
                    o.amend = "";
                    save("Amendment reviewed");
                  }}
                >
                  Confirm changes and dates reviewed
                </button>
              </Box>
            )}
          </>
        );
      case "compliance": {
        let rows = o.rows.filter(
          (r) =>
            match(q, r.text, r.id, r.owner, r.source, r.category) &&
            ["All", status(r), r.mandatory ? "Mandatory" : "Optional"].includes(
              filter,
            ),
        );
        if (matrixSort !== "Source")
          rows.sort((a, b) =>
            (matrixSort === "Status" ? status(a) : a[matrixSort]).localeCompare(
              matrixSort === "Status" ? status(b) : b[matrixSort],
            ),
          );
        return (
          <Box>
            <header>
              {search}
              <select
                aria-label="Order requirements"
                value={matrixSort}
                onChange={(e) => setMatrixSort(e.target.value)}
              >
                {["Source", "category", "owner", "Status"].map((s) => (
                  <option key={s} value={s}>
                    Sort · {s}
                  </option>
                ))}
              </select>
              {select([
                "Mandatory",
                "Optional",
                "Compliant",
                "Failed",
                "Missing evidence",
                "Expired",
                "Pending review",
                "Partially compliant",
                "Not applicable",
              ])}
              {exp("Matrix")}
              {link("documents", "Import source", <Upload />)}
            </header>
            <p>
              {a.score}% readiness ·{" "}
              {o.rows.filter((r) => compliant(r, v)).length} of {o.rows.length}{" "}
              cleared · Select a requirement to verify the extracted text and
              link evidence.
            </p>
            <div className="scroll matrix">
              <table>
                <thead>
                  <tr>
                    {[
                      "Requirement",
                      "Category",
                      "Owner",
                      "Evidence",
                      "Status",
                      "",
                    ].map((x) => (
                      <th key={x}>{x}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => edit("Review requirement", r)}
                    >
                      <td>
                        <button className="plain title">
                          <span>
                            {r.text}
                            <small>
                              {r.id} · {r.source} · {r.ref}
                            </small>
                          </span>
                        </button>
                      </td>
                      <td>
                        {r.category}
                        <small>
                          {r.mandatory
                            ? "Mandatory"
                            : r.obligation === "Mandatory"
                              ? "Downgraded"
                              : r.obligation || "Optional"}
                          {r.weight ? " · " + r.weight + "%" : ""}
                        </small>
                      </td>
                      <td>{r.owner}</td>
                      <td>{r.links.join(", ") || "—"}</td>
                      <td>
                        <Tag
                          c={
                            compliant(r, v)
                              ? "green"
                              : r.mandatory
                                ? "red"
                                : "orange"
                          }
                        >
                          {status(r)}
                        </Tag>
                      </td>
                      <td>
                        <ChevronRight />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!rows.length && <p>No matching requirements.</p>}
            </div>
          </Box>
        );
      }
      case "vault":
        return (
          <Box>
            <header>
              {search}
              <button className="primary" onClick={() => edit("Add evidence")}>
                <Plus />
                Add evidence
              </button>
            </header>
            {v
              .filter((e) => match(q, e.id, e.name, e.text, e.category))
              .map((e) => (
                <button
                  className="line"
                  key={e.id}
                  onClick={() => edit("Edit evidence", e)}
                >
                  <i className="blue">
                    <FileText />
                  </i>
                  <span>
                    {e.name}
                    <small>
                      {e.id} · {e.category} ·{" "}
                      {
                        ops
                          .flatMap((x) => x.rows)
                          .filter((r) => r.links.includes(e.id)).length
                      }{" "}
                      links
                    </small>
                    <small>{e.text.slice(0, 140)}</small>
                    <small>
                      {e.provenance || "Local record"}{" "}
                      {e.issued && " · Issued " + e.issued} ·{" "}
                      {
                        ops
                          .flatMap((z) => z.rows)
                          .filter(
                            (r) => r.links.includes(e.id) && compliant(r, v),
                          ).length
                      }{" "}
                      cleared uses
                    </small>
                  </span>
                  {e.expiry && (
                    <Tag
                      c={
                        expired(e)
                          ? "red"
                          : e.expiry <= day(db.reminder)
                            ? "orange"
                            : "green"
                      }
                    >
                      {expired(e) ? "Expired " : "Expires "}
                      {e.expiry}
                    </Tag>
                  )}
                  <ChevronRight />
                </button>
              ))}
            {!v.length && <p>Add your first supporting record.</p>}
          </Box>
        );
      case "studio":
        return (
          <Box
            title={a.approved + " / 11 approved"}
            action={
              <div className="row">
                <button
                  disabled={!o.draft.length}
                  onClick={() => window.print()}
                >
                  Print / PDF
                </button>
                <button
                  className="primary"
                  disabled={!o.rows.length}
                  onClick={() => {
                    if (
                      o.draft.length &&
                      !confirm("Replace draft and approvals?")
                    )
                      return;
                    if (o.draft.length) o.previous = structuredClone(o.draft);
                    o.draft = generate(o, v);
                    o.proposalVersion = (o.proposalVersion || 0) + 1;
                    if (!o.record) o.stage = "Drafting";
                    save("Generated proposal");
                  }}
                >
                  <Sparkles />
                  {o.draft.length ? "Regenerate" : "Generate"} proposal
                </button>
              </div>
            }
          >
            <p>
              Local templates · Review every claim. Use [E-…] citations from
              linked evidence. Editing clears approval.
            </p>
            {o.previous && (
              <footer>
                <button
                  onClick={() => {
                    if (
                      confirm("Restore previous text and reopen approvals?")
                    ) {
                      [o.previous, o.draft] = [o.draft, o.previous];
                      o.proposalVersion = (o.proposalVersion || 0) + 1;
                      invalidate(o);
                      save("Restored previous draft");
                    }
                  }}
                >
                  Restore previous draft
                </button>
              </footer>
            )}
            {!o.draft.length && (
              <p>
                {o.rows.length
                  ? "Generate a first draft."
                  : "Import a document first."}
              </p>
            )}
            {o.draft.map((s, i) => (
              <Draft key={o.id + i} {...{ s, i, v, o, save }} />
            ))}
            {o.draft.length > 0 && (
              <footer>
                <button
                  disabled={o.draft.some((s) => !supported(s.text, v, o))}
                  onClick={() => {
                    if (
                      confirm(
                        "I reviewed all sections and verified their claims against the cited evidence.",
                      )
                    ) {
                      o.draft.forEach((s) =>
                        approve(s, "All claims reviewed against evidence"),
                      );
                      save("Approved all proposal sections");
                    }
                  }}
                >
                  Approve all reviewed sections
                </button>
              </footer>
            )}
          </Box>
        );
      case "decision":
        return (
          <Decision
            key={o.id}
            {...{ o, save, v }}
            exportBtn={exp("Decision")}
          />
        );
      case "risks":
        return (
          <Box title="Open risks" action={exp("Risks")}>
            {issues()}
          </Box>
        );
      case "tasks":
        return (
          <Box
            title="Local team workflow"
            action={
              <button className="primary" onClick={() => edit("New task")}>
                New task
              </button>
            }
          >
            {o.tasks.map((t) => (
              <button
                className="line"
                key={t.id}
                onClick={() => edit("Edit task", t)}
              >
                <span>
                  {t.title}
                  <small>
                    {t.priority} · {t.owner} · {t.due} · {t.requirement} ·{" "}
                    {t.section} · {t.history?.length || 0} updates{" "}
                    {t.previousRequirement &&
                      " · Retired link " + t.previousRequirement}
                  </small>
                </span>
                <Tag>{t.status}</Tag>
                <ChevronRight />
              </button>
            ))}
            {!o.tasks.length && <p>No tasks assigned.</p>}
          </Box>
        );
      case "submission":
        return (
          <>
            <Box
              title={
                a.score + "% readiness · " + (a.blocked ? "Blocked" : "Clear")
              }
              action={exp("Readiness")}
            >
              <p>
                {o.deadline} ·{" "}
                {Math.ceil((Date.parse(o.deadline) - Date.now()) / 3600000)}{" "}
                hours remaining
              </p>
              {[
                "Mandatory compliance × 40%",
                "Evidence coverage × 25%",
                "Approved sections × 20%",
                "Checklist × 15%",
              ].map((t, i) => (
                <div className="line" key={t}>
                  <span>{t}</span>
                  <Bar n={a.parts[i]} />
                  {Math.round(a.parts[i])}%
                </div>
              ))}
              <p>
                Weighted sum rounded down. Empty source = 0% coverage. No
                applicable mandatory items after extraction = 100% coverage.
              </p>
              {checks.map((c, i) => (
                <label className="line" key={c}>
                  <input
                    type="checkbox"
                    checked={o.checks[i]}
                    onChange={() => {
                      o.checks[i] = !o.checks[i];
                      if (!o.record && o.stage === "Ready") o.stage = "Review";
                      save(c + " · " + o.checks[i]);
                    }}
                  />
                  {c}
                </label>
              ))}
              <footer className="row">
                {o.record ? (
                  <b>
                    Recorded · {o.record.ref} · {o.record.at}
                  </b>
                ) : o.stage === "Ready" ? (
                  <button
                    disabled={a.blocked}
                    onClick={() => edit("Record submission")}
                  >
                    Record external submission
                  </button>
                ) : (
                  <button
                    className="primary"
                    disabled={a.blocked}
                    onClick={() => {
                      if (!assess(o, v).blocked) {
                        o.stage = "Ready";
                        save("Marked ready");
                      }
                    }}
                  >
                    Mark ready
                  </button>
                )}
                {exp("Matrix")}
                {exp("Evidence")}
                <button
                  disabled={!o.draft.length}
                  onClick={() => window.print()}
                >
                  Print proposal
                </button>
              </footer>
            </Box>
            <Box title="Package preview">
              <p>
                {o.draft.length} sections · {a.approved} approved
              </p>
              {o.rows
                .filter((r) => r.mandatory && !excluded(r))
                .map((r) => (
                  <div key={r.id} className="line">
                    <span>
                      {r.text}
                      <small>
                        {v
                          .filter((e) => r.links.includes(e.id))
                          .map((e) => e.name)
                          .join(", ") || "Missing attachment"}
                      </small>
                    </span>
                    {status(r)}
                  </div>
                ))}
            </Box>
            <Box title="Outstanding risks">{issues()}</Box>
          </>
        );
      case "impact":
        return <Impact {...{ ops, v, all, missing }} />;
      case "audit":
        return <Audit db={db} save={save} />;
      case "admin":
        return (
          <Admin
            db={db}
            save={save}
            go={go}
            reset={() => {
              if (
                confirm("Erase all local work and restore synthetic examples?")
              ) {
                localStorage.removeItem(key);
                location.assign("/app");
              }
            }}
          />
        );
      case "pitchdeck":
        return <Pitch />;
      default:
        return (
          <Info
            {...{ page, go, db }}
            reset={() => {
              if (
                confirm("Erase all local work and restore synthetic examples?")
              ) {
                localStorage.removeItem(key);
                location.assign("/app");
              }
            }}
          />
        );
    }
  }
  function issues() {
    return a.issues.length ? (
      a.issues.map((i, j) => (
        <button className="line" key={j} onClick={() => issue(i)}>
          <Tag c={i.level === "Critical" ? "red" : "orange"}>{i.level}</Tag>
          <span>
            {i.title}
            <small>
              {i.owner} · {i.r?.source || o.title} {i.r?.ref} · Resolve in{" "}
              {nav[i.path][0]}
            </small>
          </span>
          <ChevronRight />
        </button>
      ))
    ) : (
      <p>No open issues.</p>
    );
  }
  if (page === "home") return <Landing />;
  return (
    <>
      <div
        className={
          "shell " + (menu ? "show" : "") + (collapsed ? " collapsed" : "")
        }
      >
        {menu && <div className="shade" onClick={() => toggle(false)} />}
        <aside>
          <button
            className="brand plain"
            onClick={() => go("app")}
            aria-label="Command Centre home"
          >
            <img src="/mark.svg" />
            BidForge <em>AI</em>
          </button>
          <nav>
            {pages.map((p, i) => {
              const [name, Icon] = nav[p];
              return (
                <React.Fragment key={p}>
                  {[0, 5, 10].includes(i) && (
                    <h4>
                      {
                        {
                          0: "Workspace",
                          5: "Bid management",
                          10: "Governance & insights",
                        }[i]
                      }
                    </h4>
                  )}
                  <button
                    title={name}
                    aria-label={name}
                    className={page === p ? "selected" : ""}
                    onClick={() => go(p)}
                  >
                    <Icon />
                    {name}
                    {p === "risks" && a?.issues.length > 0 && (
                      <sup title="Selected opportunity">{a.issues.length}</sup>
                    )}
                  </button>
                </React.Fragment>
              );
            })}
          </nav>
          <button className="profile plain" onClick={() => go("admin")}>
            <i>AM</i>
            <span>
              Alex Morgan<small>Proposal Manager</small>
            </span>
            <Settings />
          </button>
        </aside>
        <main>
          <div className="top">
            <button
              aria-label="Toggle sidebar"
              className="collapse plain"
              onClick={() => collapse(!collapsed)}
            >
              <PanelLeft />
            </button>
            <button
              aria-label="Menu"
              className="mobile plain"
              onClick={() => toggle(true)}
            >
              <Menu />
            </button>
            <button className="plain org" onClick={() => go("admin")}>
              <Building2 />
              Meridian Digital Solutions
              <ChevronDown />
            </button>
            <button className="quick" onClick={() => edit("Search")}>
              <Search />
              <span>Search workspace…</span>
              <kbd>Ctrl K</kbd>
            </button>
            <a className="siteLink" href="/">
              Overview
            </a>
            <Tag c="blue">Demo workspace</Tag>
            <button
              className="plain bell"
              aria-label="Alerts"
              onClick={() => edit("Notifications")}
            >
              <Bell />
              {risks.length > 0 && <sup />}
            </button>
          </div>
          <article>
            {step >= 0 && (
              <section className="guide">
                <header>
                  <b>Guided demo · {step + 1}/8</b>
                  <div className="steps">
                    {flow.map(([p], n) => (
                      <button
                        key={n}
                        aria-label={
                          "Jump to step " + (n + 1) + " · " + nav[p][0]
                        }
                        aria-current={n === step ? "step" : undefined}
                        onClick={() => guide(n)}
                        className={n <= step ? "done" : ""}
                      >
                        {n + 1}
                      </button>
                    ))}
                  </div>
                  <button disabled={!step} onClick={() => guide(step - 1)}>
                    Back
                  </button>
                  <button
                    className="primary"
                    onClick={() => guide(step === 7 ? -1 : step + 1)}
                  >
                    {step === 7 ? "Finish" : "Next"}
                  </button>
                  <button
                    aria-label="Exit guided demo"
                    onClick={() => tour(-1)}
                  >
                    <X />
                  </button>
                </header>
                <p>{flow[step][1]}</p>
              </section>
            )}
            {page !== "app" && (
              <div className="heading">
                <h1>{nav[page]?.[0] || names[page]}</h1>
                {!global && o && (
                  <select
                    aria-label="Current opportunity"
                    value={o.id}
                    onChange={(e) =>
                      go(
                        page,
                        ops.find((x) => x.id === e.target.value),
                      )
                    }
                  >
                    {ops.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
            {!global && o && (
              <section className="tracker" aria-label="Bid progress">
                {[
                  ["documents", "Sources", o.docs.length],
                  [
                    "compliance",
                    "Compliance",
                    o.rows.filter((r) => compliant(r, v)).length +
                      "/" +
                      o.rows.length,
                  ],
                  ["decision", "Bid score", bid(o).total ?? "—"],
                  ["studio", "Approved", a.approved + "/" + sections.length],
                  ["submission", "Readiness", a.score + "%"],
                ].map(([p, label, num]) => {
                  let Icon = nav[p][1];
                  return (
                    <button
                      key={p}
                      aria-current={p === page ? "page" : undefined}
                      onClick={() => go(p)}
                    >
                      <Icon />
                      <span>{label}</span>
                      <b>{num}</b>
                    </button>
                  );
                })}
              </section>
            )}
            {content()}
            <div className="end">
              Synthetic demo · Browser-local storage · Extractive NLP{" "}
              {link("trust", "Privacy & limitations")}
            </div>
          </article>
        </main>
        {modal && dialog()}
        {toast && (
          <div role="status" className="toast">
            {toast}
          </div>
        )}
      </div>
      {o && (
        <div className="print">
          <h1>{o.title}</h1>
          <p>
            {o.id} · {new Date().toISOString()} · Local draft, verify all claims
          </p>
          {o.draft.map((s, i) => (
            <div key={i}>
              <h2>
                {sections[i]} ·{" "}
                {s.ok && supported(s.text, v, o) ? "Approved" : "Draft"}
              </h2>
              <pre>{s.text}</pre>
            </div>
          ))}
          <h2>Sources</h2>
          {o.rows.map((r) => (
            <p key={r.id}>
              {r.id} · {r.source} · {r.ref}
            </p>
          ))}
          {v
            .filter((e) => o.rows.some((r) => r.links.includes(e.id)))
            .map((e) => (
              <p key={e.id}>
                {e.id} · {e.name}
              </p>
            ))}
        </div>
      )}
    </>
  );
}

function Repair({ x, o, v, fileInput }) {
  const old = v.filter((e) => x.links.includes(e.id) && expired(e));
  const example =
    o.title === sample.split("\n")[0] &&
    sample.split("\n").includes(x.quote) &&
    /^§[59] /.test(x.quote);
  const cert = x.quote.startsWith("§5 ");
  return (
    <>
      <blockquote className="wide">
        {x.quote}
        <small>
          {x.source} · {x.ref} · {x.id}
        </small>
        {old.map((e) => (
          <small className="red" key={e.id}>
            {e.name} expired {e.expiry}
          </small>
        ))}
      </blockquote>
      {example && (
        <button
          type="button"
          className="wide repairButton"
          onClick={(e) => {
            const fields = e.currentTarget.form.elements;
            fields.name.value = cert ? "ISO 27001 renewal" : "Signed Form A";
            fields.text.value = cert
              ? "Synthetic renewal MD-20 covers Meridian Digital Solutions hosted services under ISO 27001."
              : "Synthetic Form A declaration signed on behalf of Meridian Digital Solutions.";
            fields.expiry.value = cert ? day(365) : "";
            fields.category.value = cert
              ? "Certifications"
              : "Submission forms";
          }}
        >
          <Sparkles />
          Use synthetic {cert ? "renewal" : "signed form"}
        </button>
      )}
      {fileInput((text, name) => {
        let form = document.querySelector("dialog form");
        if (form) {
          form.elements.text.value = text;
          form.elements.name.value = name;
        }
      })}
      <Field label="Evidence title" name="name" required />
      <Field
        name="category"
        label="Category"
        options={[
          "Submission forms",
          "Certifications",
          "Financial documents",
          "Company registration",
          "Technical capabilities",
          "Policies",
          "Client references",
          "Previous proposals",
        ]}
        value={old[0]?.category || "Submission forms"}
      />
      <Field
        name="text"
        label="Supporting excerpt"
        type="area"
        required
        rows={4}
        maxLength={150000}
      />
      <Field
        name="expiry"
        label="Valid through"
        type="date"
        min={day()}
        required={!!old.length}
      />
      <p>
        Replaces expired links on this clause only. Prior records stay in the
        vault. Proposal approvals will reopen.
      </p>
      <label className="wide">
        <input name="verified" type="checkbox" required /> I verified the proof
        and confirm {x.category === "Eligibility" ? "eligibility and " : ""}
        compliance for this requirement.
      </label>
    </>
  );
}
function Draft({ s, i, v, o, save }) {
  let ok = supported(s.text, v, o);
  return (
    <details>
      <summary>
        {sections[i]}{" "}
        <Tag c={!ok ? "red" : s.ok ? "green" : "blue"}>
          {!ok ? "Input needed" : s.ok ? "Approved" : "Suggested"}
        </Tag>
      </summary>
      <textarea
        rows={9}
        aria-label={sections[i]}
        value={s.text}
        onChange={(e) => {
          e.target.dataset.edited = "yes";
          s.text = e.target.value;
          s.version++;
          s.ok = false;
          if (o.stage === "Ready") o.stage = "Review";
          save();
        }}
        onBlur={(e) => {
          if (e.target.dataset.edited) {
            delete e.target.dataset.edited;
            save("Edited " + sections[i]);
          }
        }}
      />
      {s.ok && s.approval && (
        <p>
          Approved by {s.approval.reviewer} · v{s.approval.version} ·{" "}
          {s.approval.at}
        </p>
      )}
      {!ok && <p>Replace [Input needed] and include valid linked citations.</p>}
      {v
        .filter((e) => s.text.includes("[" + e.id + "]"))
        .map((e) => (
          <blockquote key={e.id}>
            {e.id} · {e.name} · {e.text.slice(0, 450)}
          </blockquote>
        ))}
      <button
        disabled={!ok || s.ok}
        onClick={() => {
          approve(s, "Individual section review");
          save("Approved " + sections[i]);
        }}
      >
        Approve section
      </button>
    </details>
  );
}
function Finder({ ops, go }) {
  const [q, set] = state("");
  return (
    <div className="pad">
      <SearchBox {...{ q, set }} />
      {ops
        .filter((x) => match(q, x.title, x.issuer))
        .map((x) => (
          <button
            className="line"
            key={x.id}
            onClick={() => go("compliance", x)}
          >
            {x.title}
            <ArrowRight />
          </button>
        ))}
      {pages
        .filter((p) => match(q, nav[p][0]))
        .map((p) => (
          <button className="line" key={p} onClick={() => go(p)}>
            {nav[p][0]}
          </button>
        ))}
    </div>
  );
}
function Decision({ o, v, save, exportBtn }) {
  let [d, set] = state({ scores: o.scores, weights: o.weights }),
    b = bid({ ...o, ...d });
  return (
    <Box title={(b.total ?? "—") + " / 100 · " + b.label} action={exportBtn}>
      <p>
        {b.reason || "Enter 0–100 and weights totalling 100."} · Human
        estimates. Bid ≥80, Conditional ≥60, otherwise No Bid. No win
        probability.
      </p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>What-if assessment</th>
              <th>Score</th>
              <th>Weight %</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((c, i) => (
              <tr key={i}>
                <td>{c}</td>
                {["scores", "weights"].map((k) => (
                  <td key={k}>
                    <input
                      aria-label={c + " " + k}
                      type="number"
                      min="0"
                      max="100"
                      value={d[k][i]}
                      onChange={(e) => {
                        let a = [...d[k]];
                        a[i] = e.target.value === "" ? "" : +e.target.value;
                        set({ ...d, [k]: a });
                      }}
                    />
                  </td>
                ))}
                <td>{(d.weights[i] * d.scores[i]) / 100}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <footer>
        <button
          className="primary"
          disabled={b.total === undefined}
          onClick={() => {
            Object.assign(o, d);
            save("Saved bid assessment · " + b.label);
          }}
        >
          Save assessment
        </button>
      </footer>
      {!o.rows.length && <p>Import requirements to evaluate eligibility.</p>}
      {o.rows.map((r) => (
        <div className="line" key={r.id}>
          <span>
            {r.text}
            <small>
              {r.source} · {r.ref} · {r.links.join(", ") || "Link evidence"}{" "}
              {r.category === "Eligibility" ? " · " + r.gate : ""}
            </small>
          </span>
          {compliant(r, v) ? "Cleared" : "Review in Compliance"}
        </div>
      ))}
    </Box>
  );
}
function Impact({ ops, v, all, missing }) {
  let [values, set] = state([40, 16, 60, 4, "USD"]),
    [m, a, c, n, u] = values,
    s = m - a;
  return (
    <Box title="Illustrative savings">
      <div className="grid">
        {[
          "Manual hours",
          "Assisted hours",
          "Hourly cost",
          "Proposals per month",
          "Currency",
        ].map((l, i) => (
          <Field
            key={i}
            label={l}
            type={i === 4 ? "text" : "number"}
            value={values[i]}
            min={0}
            onChange={(e) => {
              let copy = [...values];
              copy[i] =
                i === 4
                  ? e.target.value.toUpperCase()
                  : e.target.value === ""
                    ? NaN
                    : +e.target.value;
              set(copy);
            }}
          />
        ))}
      </div>
      {values.slice(0, 4).every((x) => x >= 0 && Number.isFinite(x)) &&
      Number.isInteger(n) &&
      /^[A-Z]{3}$/.test(u) ? (
        <p>
          {s} hours saved ({pct(s, m).toFixed(1)}%) · {money(s * c, u)} per
          proposal · {money(s * c * n, u)} monthly · User assumptions only
        </p>
      ) : (
        <p>
          Use nonnegative numbers, whole proposal counts and a currency code.
        </p>
      )}
      <p>
        Pilot targets only · Initial review from 8 to 1 hour including
        verification, first draft from 40 to 16 person-hours.
      </p>
      <a className="pad" href="/pitchdeck">
        Explore financial projections →
      </a>
      <h3 className="pad">Observed workspace</h3>
      <p>
        {all.filter((r) => compliant(r, v)).length}/{all.length} mandatory
        cleared · {missing.length} evidence gaps ·{" "}
        {
          v.filter(
            (e) =>
              ops.flatMap((x) => x.rows).filter((r) => r.links.includes(e.id))
                .length > 1,
          ).length
        }{" "}
        reused records · {ops.reduce((n, x) => n + assess(x, v).approved, 0)}{" "}
        approved sections
      </p>
    </Box>
  );
}
class Boundary extends React.Component {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <p>
        Workspace could not render. Reload, or{" "}
        <button
          onClick={() => {
            if (confirm("Erase local records?")) {
              localStorage.removeItem(key);
              location.assign("/");
            }
          }}
        >
          Reset local data
        </button>
      </p>
    ) : (
      this.props.children
    );
  }
}
const root = createRoot(document.getElementById("root"));
async function boot() {
  try {
    saved = await loadWorkspace(localStorage);
    if (location.pathname === "/demo-user") {
      const data = JSON.parse(saved),
        demo = data.ops.find((x) => x.fixture);
      if (demo) {
        data.current = demo.id;
        saved = commit(localStorage, saved, data);
      }
    }
    root.render(
      <Boundary>
        <App />
      </Boundary>,
    );
  } catch {
    root.render(
      <article>
        <h1>Workspace recovery</h1>
        <p>
          Browser storage is full, disabled or incompatible. Existing data has
          not been overwritten. Check site storage permissions or download your
          records before resetting.
        </p>
        <button
          onClick={() =>
            download("workspace.txt", localStorage.getItem(key) || "")
          }
        >
          Download local copy
        </button>
        <button
          onClick={() => {
            if (confirm("Erase local records and load synthetic data?")) {
              localStorage.removeItem(key);
              location.reload();
            }
          }}
        >
          Reset workspace
        </button>
      </article>,
    );
  }
}
boot();
