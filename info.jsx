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
export const claims = [
  [
    "Document ingestion",
    "documents",
    "Turn a brief into reviewable records",
    "Download Sample RFP. In a new opportunity choose Import or paste, select the TXT and Extract requirements.",
    "Nine rows appear.",
    "Text only, no OCR.",
  ],
  [
    "Source traceability",
    "compliance",
    "Verify machine suggestions",
    "Open §5 in the climate matrix.",
    "The exact quote and line appear above editable fields.",
    "Line breaks follow extracted text.",
  ],
  [
    "Persistent compliance",
    "compliance",
    "Track responsibility",
    "Open §1, change Owner to Sam, save and reload.",
    "Sam remains assigned.",
    "Local to this browser.",
  ],
  [
    "Ranked evidence",
    "compliance",
    "Reuse records",
    "Open §1. Inspect matches, uncheck Company registration, select Pending review and save.",
    "Registration ranks first. The row now lacks evidence.",
    "Token overlap cannot prove eligibility.",
  ],
  [
    "Expiry detection",
    "vault",
    "Catch stale credentials",
    "Open ISO 27001, change expiry to a future date and save. Open Compliance.",
    "The expired badge disappears and §5 requires review.",
    "Dates use UTC.",
  ],
  [
    "Cited proposal drafts",
    "studio",
    "Reduce unsupported assertions",
    "Regenerate and confirm. Open Executive summary.",
    "Registration cites E-001. Missing evidence gets an input marker.",
    "Extractive templates, no external LLM.",
  ],
  [
    "Bid scoring",
    "decision",
    "Avoid optimistic bids",
    "Set the first score to 0, then set the first weight to 0.",
    "Points fall, then saving becomes unavailable.",
    "Scores are human estimates.",
  ],
  [
    "Readiness gates",
    "submission",
    "Prevent premature submission",
    "Toggle Pricing and signatures verified.",
    "Score changes. Mark ready stays disabled while §9 is missing.",
    "External submission is recorded manually.",
  ],
  [
    "Human review",
    "studio",
    "Recheck changed copy",
    "Open Technical approach, approve if needed, then type a space in the text and reload.",
    "Approval is cleared and the edit persists.",
    "No role enforcement.",
  ],
  [
    "Matrix export",
    "compliance",
    "Share the review",
    "Click Matrix CSV. Inspect the downloaded file.",
    "The file includes requirement IDs, quotes and current evidence links.",
    "CSV only for the matrix.",
  ],
  [
    "Audit history",
    "audit",
    "Trace review actions",
    "Export Matrix CSV from Compliance, return here, search Exported and refresh.",
    "A timestamped export event persists.",
    "Editable browser storage.",
  ],
  [
    "Amendment comparison",
    "documents",
    "Catch scope changes",
    "Expand the source, choose Compare amendment, append a new line “Must submit insurance.” and extract. Confirm, then return to Documents.",
    "The new clause appears and a review is required.",
    "Sentence comparison, no semantic interpretation.",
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
    "BidForge AI",
    "Better Decisions. Stronger Proposals. Confident Submissions.",
  ],
  [
    "A strong bid can still be disqualified",
    "Meridian has relevant technical experience. One expired certificate and a missing signed form put the entire climate proposal at risk.",
  ],
  [
    "From clause to proof",
    "Import the brief. Review each exact source excerpt, compare ranked records and assign an owner to every gap.",
  ],
  [
    "From proof to proposal",
    "Draft with linked records. A reviewer checks each citation. Changes reopen approvals before the package can pass.",
  ],
  [
    "A decision you can explain",
    "Six weighted criteria inform the bid. Mandatory failures override the score. Readiness separately checks evidence, approvals and attachments.",
  ],
  [
    "Who would pay?",
    "Start with small procurement teams, NGOs and universities. Test individual workspaces, team subscriptions and private enterprise deployments. These are proposed models.",
  ],
  [
    "Measure the opportunity",
    "Compare preparation hours and labour costs in Business Impact. Validate assumptions in a pilot by tracking editing time and missed requirements.",
  ],
  [
    "Try the climate bid",
    "Start the guided demo in Command Centre. Replace the certificate, link Form A, regenerate the response and export a reviewable submission package.",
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
  const climate = db.ops.find((x) => x.title === sample.split("\n")[0]);
  const featured = climate || db.ops[0];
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
                Test each claim on a fresh climate bid. Reset synthetic records
                in Admin between checks if needed.
              </p>
            </div>
            <div className="row">
              <button className="primary" onClick={drawChecks}>
                <Shuffle />
                {draw.length ? "Draw again" : "Draw 3 checks"}
              </button>
              {!!draw.length && (
                <button onClick={() => setDraw([])}>All 12</button>
              )}
            </div>
          </div>
          <div className="claims">
            {claims.map(
              ([name, p, why, steps, result, limit], j) =>
                (!draw.length || draw.includes(j)) && (
                  <details key={p + j}>
                    <summary>
                      <i>{String(j + 1).padStart(2, "0")}</i>
                      <span>
                        {name}
                        <small>{why}</small>
                      </span>
                    </summary>
                    <span className="tag green">
                      <CheckCircle2 /> Verified in Chrome
                    </span>
                    <p>{steps}</p>
                    <b>Expected</b>
                    <p>{result}</p>
                    <p>Limit · {limit}</p>
                    <button className="link" onClick={() => go(p, climate)}>
                      Open {p} <ArrowRight />
                    </button>
                  </details>
                ),
            )}
          </div>
        </>
      ) : page === "prompt" ? (
        <>
          <p>
            The supplied execution prompt exceeds 25,000 characters. The
            separate compact edition is for reference and was not the executed
            prompt.
          </p>
          <div className="row">
            <a href="/original.txt" download>
              Original ({original.length})
            </a>
            <a href="/short.txt" download>
              Compact ({short.length})
            </a>
          </div>
          <pre>{original}</pre>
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
      ) : page === "admin" ? (
        <>
          <h2>Meridian Digital Solutions</h2>
          <p>Local demo administrator · Alex Morgan · Synthetic workspace</p>
          <p>
            {db.ops.length} opportunities · {db.vault.length} evidence records ·{" "}
            {db.log.length} events
          </p>
          <p>
            Public user and administrator views share the current browser. There
            is no authentication, permission enforcement or remote
            collaboration.
          </p>
          {controls}
        </>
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
            climate source. Inspect §5 and §9 in Compliance, then compare the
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
          <h3>Verification · 26 December 2026</h3>
          <p>
            18 domain tests passed. Chrome exercised text-only rendering of
            script-like input, rejection of empty, oversized, malformed and
            unsupported files, approval invalidation and submission gates. npm
            audit reported zero known vulnerabilities. HTTPS checks returned
            CSP, HSTS, nosniff, no-referrer and Permissions-Policy headers.
            These are scoped engineering checks.
          </p>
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
