import React, { useState } from "react";
import { Play, Download, ChevronRight, ArrowRight } from "lucide-react";
import { csv, day, id } from "./engine";
import { download } from "./files";
import { now } from "./workspace";
import results from "./verification.json";
function exportLog(db, save) {
  const log = db.log;
  download(
    "Audit-" + day() + ".csv",
    csv([
      ["BidForge AI", now(), "Mutable local history"],
      [
        "ID",
        "UTC",
        "Actor",
        "Action",
        "Entity",
        "Entity ID",
        "Outcome",
        "Category",
        "Correlation",
      ],
      ...log.map((x) => [
        x.id,
        x.at,
        x.actor,
        x.action,
        x.entity,
        x.entityId,
        x.outcome,
        x.category,
        x.correlation,
      ]),
    ]),
  );
  save("Exported audit CSV", "Workspace", "audit", "Saved", "Export");
}
function Evaluations({ db, save }) {
  const [busy, set] = useState(false);
  async function run() {
    set(true);
    try {
      const { runCases } = await import("./evaluations");
      const rows = await runCases();
      db.lastRun = { at: now(), id: id(), rows };
      save(
        "Evaluations completed · " +
          rows.filter((x) => x.status === "Passed").length +
          " of " +
          rows.length +
          " passed",
        "Sandbox",
        db.lastRun.id,
        "Completed",
        "Evaluation",
      );
    } catch (e) {
      alert("Evaluation failed to run. " + e.message);
    } finally {
      set(false);
    }
  }
  const rows = db.lastRun?.rows || [];
  return (
    <section>
      <header>
        <h2>Domain evaluations</h2>
        <button className="primary" onClick={run} disabled={busy}>
          <Play />
          {busy ? "Testing…" : "Run Evaluations"}
        </button>
      </header>
      <p>
        Local deterministic checks · Isolated synthetic fixtures ·{" "}
        {db.lastRun?.at || "No recorded run"}
      </p>
      <div className="row pad">
        {["Passed", "Failed", "Skipped", "Unexecuted"].map((k, i) => (
          <span
            className={"tag " + ["green", "red", "orange", "blue"][i]}
            key={k}
          >
            {k}{" "}
            {k === "Unexecuted"
              ? 28 - rows.length
              : rows.filter((x) => x.status === k).length}
          </span>
        ))}
      </div>
      {!!rows.length && (
        <details>
          <summary>Inspect expected and observed results</summary>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {["Case", "Expected", "Observed", "Time", "Result"].map(
                    (x) => (
                      <th key={x}>{x}</th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.map((x) => (
                  <tr key={x.name}>
                    <td>{x.name}</td>
                    <td>{String(x.expected)}</td>
                    <td>{x.actual}</td>
                    <td>{x.ms} ms</td>
                    <td>{x.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  );
}
export function Audit({ db, save }) {
  const [q, search] = useState(""),
    [filter, set] = useState("All"),
    [page, move] = useState(0);
  const list = db.log.filter(
    (x) =>
      (filter === "All" || x.category === filter) &&
      Object.values(x).join(" ").toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <Evaluations db={db} save={save} />
      <section>
        <header>
          <h2>Local activity · {list.length}</h2>
          <div className="auditFilters">
            <input
              type="search"
              placeholder="Search events…"
              value={q}
              onChange={(e) => {
                search(e.target.value);
                move(0);
              }}
            />
            <select
              aria-label="Event category"
              value={filter}
              onChange={(e) => {
                set(e.target.value);
                move(0);
              }}
            >
              {["All", ...new Set(db.log.map((x) => x.category))].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <button onClick={() => exportLog(db, save)}>
              <Download />
              Audit CSV
            </button>
          </div>
        </header>
        <p>
          Mutable history for this browser profile. The export includes all
          events.
        </p>
        {list.slice(10 * page, 10 * page + 10).map((x) => (
          <details key={x.id} className="auditrow">
            <summary>
              <span>
                {x.action}
                <small>
                  {x.entity} · {x.actor}
                </small>
              </span>
              <span className="tag blue">{x.category}</span>
              <small>{new Date(x.at).toLocaleString()}</small>
            </summary>
            <p>
              {x.outcome} · {x.at} · Event {x.id} · Entity {x.entityId} ·
              Correlation {x.correlation}
            </p>
          </details>
        ))}
        <footer className="row">
          <button disabled={!page} onClick={() => move(page - 1)}>
            Previous
          </button>
          {page + 1} / {Math.max(1, Math.ceil(list.length / 10))}
          <button
            disabled={10 * (page + 1) >= list.length}
            onClick={() => move(page + 1)}
          >
            Next
          </button>
        </footer>
      </section>
    </>
  );
}
export function Admin({ db, save, go, reset }) {
  const [role, set] = useState("Proposal Manager");
  const roles = {
    Viewer: "Inspect records",
    Contributor: "Update assigned tasks and drafts",
    "Proposal Manager": "Manage opportunities and assignments",
    Reviewer: "Verify evidence and review sections",
    Administrator: "Inspect sandbox data and configure reminders",
  };
  return (
    <>
      <div className="adminGrid">
        <section className="pad">
          <h2>Meridian Digital Solutions</h2>
          <p>
            Dhaka · {db.user.name} · {db.user.role}
          </p>
          <label>
            Preview simulated role
            <select value={role} onChange={(e) => set(e.target.value)}>
              {Object.keys(roles).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <p>
            {roles[role]}. This preview grants no real permissions. The demo
            shares this browser’s records.
          </p>
        </section>
        <section className="pad">
          <h2>Evidence reminders</h2>
          <p>
            Change the warning window in the dashboard and vault. Expiry rules
            and readiness gates stay fixed.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const n = +e.target.days.value;
              if (!Number.isInteger(n) || n < 1 || n > 90) return;
              const old = db.reminder;
              db.reminder = n;
              save(
                "Reminder days · " + old + " → " + n,
                "Workspace",
                "reminder",
                "Saved",
                "Configuration",
              );
            }}
          >
            <label>
              Reminder days
              <input
                name="days"
                type="number"
                defaultValue={db.reminder}
                required
                min="1"
                max="90"
              />
            </label>
            <button className="primary">Save reminder</button>
          </form>
        </section>
        <section className="pad">
          <h2>Local data · Schema {db.schema}</h2>
          <p>
            {db.ops.length} bids · {db.vault.length} records · {db.log.length}{" "}
            events
          </p>
          {db.ops.map((o) => (
            <button
              className="line"
              key={o.id}
              onClick={() => go("documents", o)}
            >
              <span>
                {o.title}
                <small>
                  {o.docs.length} sources · {o.rows.length} clauses · {o.id}
                </small>
              </span>
              <ChevronRight />
            </button>
          ))}
          <div className="row">
            <button onClick={() => exportLog(db, save)}>Export audit</button>
            <button className="red" onClick={reset}>
              Reset synthetic demo
            </button>
          </div>
        </section>
        <section className="pad">
          <h2>Processing and controls</h2>
          <p>
            Local English extraction, token ranking, cited templates and
            deterministic gates. No external model or multi-user server.
          </p>
          <p>{results.audit}</p>
          <div className="row">
            <button onClick={() => go("security")}>Security controls</button>
            <button onClick={() => go("audit")}>
              Audit history <ArrowRight />
            </button>
          </div>
        </section>
      </div>
      <Evaluations db={db} save={save} />
    </>
  );
}
export function Trust({ page, reset }) {
  const controls = [
    [
      "01",
      "Untrusted uploads",
      "High",
      "Validate size, signature and text. Isolate DOCX parsing.",
      "File fixtures",
      results.files,
      "No malware scanner. Only use synthetic files.",
    ],
    [
      "02",
      "Script and prompt injection",
      "High",
      "React text rendering, no model tools, no dynamic document links.",
      "Browser tests",
      results.scripts,
      "Human reviewers must check deceptive instructions.",
    ],
    [
      "03",
      "Approval bypass",
      "High",
      "Check current records and reopen approvals on edits.",
      "Domain and browser tests",
      results.gates,
      "Local users can alter browser storage. Server enforcement planned.",
    ],
    [
      "04",
      "Supply chain",
      "High",
      "Pin dependencies with a lockfile.",
      "npm audit",
      results.audit,
      "Rerun before each release.",
    ],
    [
      "05",
      "Browser embedding and transport",
      "Medium",
      "CSP frame restrictions, nosniff, HSTS, referrer and permissions policies.",
      "HTTPS response inspection",
      results.headers,
      "Recheck after host changes.",
    ],
    [
      "06",
      "Secret exposure",
      "High",
      "No service credentials required.",
      "Targeted source and bundle patterns",
      results.secrets,
      "Pattern matching may miss credentials. Rotate any exposed secret.",
    ],
    [
      "07",
      "Cross-tenant access",
      "High",
      "No tenant backend, remote model, sessions or cookies.",
      "Architecture review",
      "Not applicable to static sandbox",
      "Production needs server ownership checks, session protection and tenant isolation.",
    ],
    [
      "08",
      "Record loss or alteration",
      "High",
      "Device-specific local storage, confirmed reset.",
      "Architecture review",
      "Planned · secure backup and tamper-resistant logging",
      "Use a dedicated profile and export needed reports.",
    ],
  ];
  return (
    <>
      <h2>{page === "trust" ? "Threat model" : "Security controls"}</h2>
      <p>
        Documents, evidence, personal details and approval history cross from
        the browser into local parsers, then into mutable storage and exports.
        Vercel serves assets. No document upload API or external model is
        connected. Checks apply to this demonstration only.
      </p>
      {controls.map(([n, title, risk, mitigation, method, result, fix]) => (
        <details key={n}>
          <summary>
            BF-{n} · {title} · {risk} risk
          </summary>
          <p>{mitigation}</p>
          <b>{method}</b>
          <p>{result}</p>
          <p>Residual risk and action · {fix}</p>
        </details>
      ))}
      <p>
        No formal certification or penetration test.{" "}
        <a href="/data">Storage and deletion policy</a>
      </p>
      <button onClick={reset}>Reset synthetic demo</button>
    </>
  );
}
