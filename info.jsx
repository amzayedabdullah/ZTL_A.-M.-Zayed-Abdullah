import React, { useState } from "react";
import { Contours, Dial } from "./Focus";
import { assess, bid, compliant, sample } from "./engine";
import {
  Shuffle,
  ArrowRight,
  CheckCircle2,
  ArrowLeft,
  BookOpen,
  Presentation,
} from "lucide-react";
import original from "./public/original.txt?raw";
import short from "./public/short.txt?raw";
import promptV2 from "./public/v2.txt?raw";
import results from "./verification.json";
import { Trust } from "./Governance";
export const claims = [
  [
    "Document intelligence",
    "documents",
    "Trace obligations to exact sources",
    "Download Sample RFP. Create a new opportunity, import the TXT, extract, and open §5.",
    "Nine rows appear with the original clause and line.",
    "English text only. No OCR.",
  ],
  [
    "Persistent compliance",
    "compliance",
    "Keep ownership separate from source wording",
    "Open §1, change owner to Sam, save and reload.",
    "Sam persists. The original quotation stays intact.",
    "Browser-local.",
  ],
  [
    "Evidence retrieval and repair",
    "compliance",
    "Replace stale proof",
    "Inspect ISO 27001 in Evidence Vault. Open §5, inspect matches and choose Add proof. Load the synthetic renewal and verify.",
    "A new link clears §5, readiness recalculates and approvals reopen.",
    "Text similarity alone cannot establish compliance.",
  ],
  [
    "Cited proposals",
    "studio",
    "Find unsupported answers",
    "Regenerate the flagship response and open Executive summary.",
    "Eleven editable sections include [E-001] and [Input needed] for gaps.",
    "Local extractive templates.",
  ],
  [
    "Eligibility gates",
    "decision",
    "Avoid optimistic recommendations",
    "Change a score, then set the first weight to zero. In Compliance mark §1 Pending review and eligibility Failed. Return to Bid Decision.",
    "Contributions update. Invalid totals disable saving. Failed eligibility forces No Bid.",
    "Human estimates only.",
  ],
  [
    "Team review",
    "tasks",
    "Track changes to reviewed work",
    "Edit the Form A task, reassign it and add a comment. Open Proposal Studio and edit the approved Technical approach.",
    "Task history survives reload. Section approval clears.",
    "Local simulation.",
  ],
  [
    "Submission readiness",
    "submission",
    "Prevent premature release",
    "Toggle Pricing and signatures verified while §9 has no proof.",
    "The score changes and Mark ready stays disabled.",
    "External action is recorded manually.",
  ],
  [
    "Amendment review",
    "documents",
    "Catch new terms",
    "Expand the source. Compare amendment, append a new line “Must submit insurance.” Extract, review and apply. Return to Documents.",
    "New requirement appears. Original source is retained and reconciliation is required.",
    "Clause comparison, no semantic inference.",
  ],
  [
    "Admin and audit",
    "demo-admin",
    "Trace configuration changes",
    "Change reminder days to 14. Inspect the Configuration event in Audit Trail and open Security controls.",
    "The event records both values and time. Control details show scoped results.",
    "No real admin privileges.",
  ],
  [
    "Reporting and impact",
    "impact",
    "Check projected savings and outputs",
    "Change monthly volume. Edit standard price in Pitch deck, then export Matrix CSV from Compliance.",
    "Both projections change. CSV includes IDs, original excerpts and proof links.",
    "Illustrative projections only.",
  ],
];
const links = [
  "app",
  "demo-user",
  "demo-admin",
  "admin",
  "features",
  "documentation",
  "prompt",
  "architecture",
  "data",
  "security",
  "trust",
  "audit",
  "presentation",
  "pitchdeck",
];
const slides = [
  [
    "One missing form can cost the bid",
    "BidForge AI traces every technology requirement back to its source and shows exactly what still blocks submission.",
  ],
  [
    "Technology procurement, starting in Dhaka",
    "Follow a cloud modernisation tender from infrastructure requirements to an expired ISO certificate and a missing declaration.",
  ],
  [
    "From intake to sign-off",
    "Upload the brief, assign owners, match evidence, review the decision and verify the submission package.",
  ],
  [
    "Proof travels with the draft",
    "Compare each excerpt with a linked record. Unsupported answers stay visible until a reviewer supplies proof.",
  ],
  [
    "A high score cannot waive eligibility",
    "Weighted criteria inform the bid. Independent compliance gates protect the submission.",
  ],
  [
    "Five bounded specialists",
    "Local rules extract clauses, rank evidence, evaluate gates, assemble drafts and coordinate reviews. Only a person can approve.",
  ],
  [
    "A reviewable decision trail",
    "Source versions, citations and timestamped events stay in this browser. The synthetic demo has no remote model or secure tenant isolation.",
  ],
  [
    "A pilot for technology teams",
    "Test review time, draft effort and missed obligations in Dhaka. Explore the proposed subscription model in the pitch deck.",
  ],
];
export function Info({ page, go, db, reset }) {
  let [i, set] = useState(0);
  const [draw, setDraw] = useState([]);
  function drawChecks() {
    const pool = claims.map((_, i) => i);
    setDraw(
      Array.from(
        { length: 3 },
        () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
      ).sort((a, b) => a - b),
    );
  }
  const flagship = db.ops.find((x) => x.title === sample.split("\n")[0]);
  const featured = flagship || db.ops[0];
  const result = featured && assess(featured, db.vault);
  const evidenceCount = featured?.rows.filter((r) =>
    compliant(r, db.vault),
  ).length;
  const deck = ["presentation", "pitchdeck"].includes(page);
  const controls = (
    <div className="row">
      <button onClick={reset}>Reset synthetic demo</button>
      <button onClick={() => go("audit")}>Inspect audit</button>
    </div>
  );
  return (
    <section className={"pad info " + (deck ? "deck" : "")}>
      <div className="row resources">
        <BookOpen />
        <a href="/">Home</a>
        <a href="https://github.com/amzayedabdullah/ZTL_A.-M.-Zayed-Abdullah">
          GitHub ↗
        </a>
        {links.map((p) => (
          <a
            href={"/" + p}
            key={p}
            aria-current={p === page ? "page" : undefined}
          >
            {p.replace("-", " ").replace(/^./, (s) => s.toUpperCase())}
          </a>
        ))}
      </div>
      {page === "features" ? (
        <>
          <div className="verify">
            <div>
              <h2>Verify the workflow</h2>
              <p>
                Test each claim on a fresh cloud bid. Reset synthetic records in
                Admin between checks if needed.
              </p>
            </div>
            <div className="row">
              <button className="primary" onClick={drawChecks}>
                <Shuffle />
                {draw.length ? "Draw again" : "Draw 3 checks"}
              </button>
              {!!draw.length && (
                <button onClick={() => setDraw([])}>All 10</button>
              )}
            </div>
          </div>
          <div className="claims">
            {claims.map(
              ([name, p, why, steps, result, limit], j) =>
                (!draw.length || draw.includes(j)) && (
                  <details key={p + j}>
                    <summary>
                      <i>F{String(j + 1).padStart(2, "0")}</i>
                      <span>
                        {name}
                        <small>{why}</small>
                      </span>
                    </summary>
                    {results.claims.includes(j + 1) ? (
                      <span className="tag green">
                        <CheckCircle2 />
                        Verified in Chrome
                      </span>
                    ) : (
                      <span className="tag orange">Unverified</span>
                    )}
                    <p>{steps}</p>
                    <b>Expected</b>
                    <p>{result}</p>
                    <p>Limit · {limit}</p>
                    <button className="link" onClick={() => go(p, flagship)}>
                      Open {p} <ArrowRight />
                    </button>
                  </details>
                ),
            )}
          </div>
        </>
      ) : page === "prompt" ? (
        <>
          <h2>V2 · Executed update</h2>
          <p>
            V2 was run on the existing application after the initial build.
            Earlier prompt versions are archived separately.
          </p>
          <a href="/v2.txt" download>
            Download V2 ({promptV2.length} characters)
          </a>
          <details>
            <summary>Earlier versions</summary>
            <a href="/consolidated.txt" download>
              Consolidated reference edition
            </a>
            <div className="row">
              <a href="/original.txt" download>
                Original ({original.length})
              </a>
              <a href="/short.txt" download>
                Compact ({short.length})
              </a>
            </div>
          </details>
          <pre>{promptV2}</pre>
        </>
      ) : deck ? (
        <>
          <div className="slide">
            <Contours />
            <div className="talk">
              <div className="focuslabel">
                <Presentation />
                BidForge AI · {String(i + 1).padStart(2, "0")} / 08
              </div>
              <h2>{slides[i][0]}</h2>
              <p>{slides[i][1]}</p>
            </div>
            {featured && (
              <div className="proof">
                <div className="focuslabel">Workspace example</div>
                <h3>{featured.title}</h3>
                {i === 0 || i === 7 ? (
                  <Dial score={result.score} />
                ) : (
                  <strong>
                    {
                      [
                        null,
                        result.issues.filter((x) => x.level === "Critical")
                          .length,
                        evidenceCount + " / " + featured.rows.length,
                        result.approved + " / 11",
                        bid(featured).total,
                        db.ops.length,
                        featured.rows.length,
                      ][i]
                    }
                  </strong>
                )}
                <span>
                  {
                    [
                      "Submission review",
                      "Open blockers",
                      "Requirements cleared",
                      "Sections approved",
                      "Bid score · " + bid(featured).label,
                      "Opportunities in the demo",
                      "Requirements to review",
                      "Submission review",
                    ][i]
                  }
                </span>
              </div>
            )}
          </div>
          <div className="row slideNav">
            <button disabled={!i} onClick={() => set(i - 1)}>
              <ArrowLeft /> Previous
            </button>
            <div className="steps">
              {slides.map(([title], j) => (
                <button
                  key={title}
                  onClick={() => set(j)}
                  aria-label={title}
                  aria-current={i === j ? "step" : undefined}
                >
                  {j + 1}
                </button>
              ))}
            </div>
            <button
              className="primary"
              onClick={() => (i === slides.length - 1 ? go("app") : set(i + 1))}
            >
              {i === slides.length - 1 ? "Open workspace" : "Next slide"}
              <ArrowRight />
            </button>
          </div>
        </>
      ) : page === "architecture" ? (
        <>
          <h2>Single-browser architecture</h2>
          <p>
            Vercel serves a static React application. Local components exchange
            plain records through a shared workspace. No document API, remote
            model, backend database or secrets are required.
          </p>
          <details>
            <summary>Mermaid data flow · trust boundaries</summary>
            <pre>{`flowchart LR
  Host[Vercel static assets] --> UI
  subgraph Browser
    UI --> Services --> Parser --> Retrieval --> Specialists
    Specialists --> Validation --> Rules --> Review[Human approval]
    Review --> Storage[(Local workspace)] --> Audit
  end
  Untrusted[User documents] --> Parser
  Review --> Export[User download]`}</pre>
          </details>
          {[
            "PDF.js / DOCX XML worker / UTF-8 → source pages and lines",
            "English rules → requirement, modality, category and exact excerpt",
            "Binary token cosine → ranked evidence candidates → human links",
            "Weighted criteria + eligibility gates → recommendation",
            "Cited templates → reviewer edits → approvals",
            "Compliance + evidence + approvals + checklist → readiness and blockers",
            "User confirmation → local submission record, audit and exports",
          ].map((s, i) => (
            <blockquote key={s}>
              {i + 1} · {s}
            </blockquote>
          ))}
        </>
      ) : page === "security" || page === "trust" ? (
        <Trust page={page} reset={reset} />
      ) : page === "documentation" ? (
        <>
          <h2>BidForge AI · Field guide</h2>
          <p>Better Decisions. Stronger Proposals. Confident Submissions.</p>
          <p>
            Procurement teams use BidForge to trace obligations back to the
            brief, reuse organisational proof and decide when a proposal can be
            submitted.
          </p>
          <h3>90-second walkthrough</h3>
          <p>
            Open Command Centre and start the guided demo. Re-extract the
            flagship source. Inspect §5 and §9 in Compliance, then compare the
            recommendation and blocking risks.
          </p>
          <p>
            Update ISO 27001 with synthetic renewal text and a future expiry.
            Add signed Form A in the vault. Confirm §5 eligibility, link the new
            record to §9 and mark both compliant.
          </p>
          <p>
            Regenerate in Proposal Studio. Verify citations and approve.
            Complete the checklist in Submission Centre. Print a PDF or export
            the matrix. Only record submission after an external confirmation.
          </p>
          <h3>Independent intake</h3>
          <p>
            Create an opportunity, set its deadline and fixed UTC offset, then
            import a file or paste text. Review every candidate. Scores in Bid
            Decision are editable assumptions. Tasks and review notes persist on
            this browser.
          </p>
          <h3>Operating limits</h3>
          <p>
            See Security for controls and limitations. See Features for
            reproducible checks and the repository for installation and testing.
          </p>
        </>
      ) : (
        <>
          <h2>Local processing and retention</h2>
          <p>
            Use synthetic data only. Documents, edits, evidence and history
            persist in this browser’s localStorage until reset or cleared. The
            workspace is shared across tabs under this origin. Use one tab.
            Browser profiles and devices do not sync. No application-level
            encryption, authentication or immutable logs.
          </p>
          <h3>Classification and provenance</h3>
          <p>
            Public · synthetic examples only. Internal · team notes.
            Confidential · tender pricing. Restricted · identity and regulated
            records. Keep the last three out of this public sandbox. The
            workspace owner controls uploaded sources and local exports.
            Document hashes, versions, clauses and reviewed links trace each
            decision.
          </p>
          <p>
            Vercel delivers static assets. There is no guaranteed hosting
            region, retention policy or backup. Storage quotas vary. Regional
            infrastructure, contractual residency and controlled recovery
            require future production work. Clear downloaded exports separately.
          </p>
          <h3>Implemented</h3>
          <p>
            English obligation patterns, token matching and extractive templates
            run locally. No document text is sent to a model. Citations must
            resolve to current linked records. The reviewer checks factual
            support. Text is rendered as data with no document-controlled tools.
          </p>
          <p>
            Files are limited to 5 MB, 100 PDF pages, 150,000 extracted
            characters and one active read. DOCX processing selects document XML
            in a worker. Exports escape spreadsheet formulas. Browser quota can
            be smaller than a complete workspace.
          </p>
          <h3>Human control</h3>
          <p>
            Review eligibility, waivers and claims. A failed mandatory
            eligibility check overrides the bid score. A submission reference
            records a human action only. Check legal, time zone and financial
            terms independently.
          </p>
          <a href="/security">Inspect the security verification inventory →</a>
          <h3>Limitations and roadmap</h3>
          <p>
            No OCR, malware scanning, certification, penetration test or
            semantic fact checking. CSRF and database access controls are
            inapplicable to this static demo. Production needs authenticated
            tenants, encrypted retention controls, server validation and
            independent review.
          </p>
          <h3>Deletion</h3>
          <p>
            Delete opportunities or evidence through their edit forms. Audit
            entries can retain names. Reset clears the entire local workspace
            and restores synthetic data.
          </p>
          {controls}
        </>
      )}
    </section>
  );
}
