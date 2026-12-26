import React, { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Play,
  Check,
  FileSearch,
  ShieldCheck,
  FileCheck2,
  UsersRound,
  ChartNoAxesCombined,
  Menu,
  X,
  Globe2,
  CheckCheck,
  Layers,
  BookOpenText,
  FileText,
} from "lucide-react";
import { seed, assess, compliant } from "./engine";
const plans = [
  ["Starter", 49, "Individual bid writers"],
  ["Professional", 199, "Growing proposal teams"],
  ["Business", 499, "Multi-project organisations"],
  ["Enterprise", "40,000", "Regional deployments"],
];
function Pricing() {
  return (
    <div className="plans">
      {plans.map(([name, cost, who], i) => (
        <div key={name}>
          <h3>{name}</h3>
          <p>{who}</p>
          <strong>
            {i === 3 && <small>From </small>}${cost}
          </strong>{" "}
          / {i === 3 ? "year" : "month"}
        </div>
      ))}
    </div>
  );
}
function Brand() {
  return (
    <a className="wordmark" href="/">
      <img src="/mark.svg" alt="" />
      BidForge <em>AI</em>
    </a>
  );
}
function Blueprint() {
  const [
    {
      ops: [x],
      vault,
    },
  ] = useState(seed);
  const n = x.rows.filter((r) => compliant(r, vault)).length;
  return (
    <div
      className="art"
      aria-label="Illustration based on the synthetic cloud RFP"
    >
      <svg className="plan" viewBox="0 0 600 510" aria-hidden="true">
        <defs>
          <pattern
            id="dots2"
            width="21"
            height="21"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="1" fill="#486be1" opacity=".26" />
          </pattern>
          <linearGradient id="slab" x1="0" y1="0" x2="1" y2=".85">
            <stop stopColor="#8bafff" />
            <stop offset=".45" stopColor="#3d68ff" />
            <stop offset="1" stopColor="#142eaf" />
          </linearGradient>
          <linearGradient id="paper" x2=".9" y2=".9">
            <stop stopColor="#fff" />
            <stop offset=".6" stopColor="#f8fbff" />
            <stop offset="1" stopColor="#dce8ff" />
          </linearGradient>
          <linearGradient id="side">
            <stop stopColor="#88acff" />
            <stop offset=".52" stopColor="#315de3" />
            <stop offset="1" stopColor="#172c9c" />
          </linearGradient>
          <filter id="shadow" x="-50%" y="-50%" width="200%" height="220%">
            <feDropShadow
              dx="0"
              dy="17"
              stdDeviation="17"
              floodColor="#143baf"
              floodOpacity=".23"
            />
          </filter>
          <path
            id="sheet"
            d="M0 14Q0 0 14 0H252Q266 0 266 14V313Q266 327 252 327H14Q0 327 0 313Z"
          />
        </defs>
        <rect width="600" height="510" fill="url(#dots2)" />
        <g stroke="#9eb7f5" fill="none" strokeWidth="1">
          {[176, 220, 260].map((r) => (
            <circle
              key={r}
              cx="307"
              cy="257"
              r={r}
              strokeDasharray={r === 220 ? "4 6" : undefined}
              opacity=".58"
            />
          ))}
        </g>
        <g transform="translate(330 44) matrix(.91 .49 -.81 .55 0 0)">
          <g filter="url(#shadow)">
            <use
              href="#sheet"
              y="0"
              transform="translate(131 147)"
              fill="url(#side)"
            />
            <use
              href="#sheet"
              transform="translate(123 138)"
              fill="url(#slab)"
              stroke="#6a94ff"
              strokeWidth="2"
            />
          </g>
          {[100, 77, 55].map((n, i) => (
            <g key={n} transform={"translate(" + n + " " + n * 1.12 + ")"}>
              <use
                href="#sheet"
                fill={["#638cff", "#86aaff", "#b7d1ff"][i]}
                stroke="#638fff"
                strokeWidth="2"
              />
              <use
                href="#sheet"
                transform="translate(-4 -4)"
                fill="#eff6ff"
                opacity=".52"
                stroke="white"
                strokeWidth="2"
              />
            </g>
          ))}
          <g filter="url(#shadow)">
            <use href="#sheet" transform="translate(4 4)" fill="#a3c0ff" />
            <use
              href="#sheet"
              fill="url(#paper)"
              stroke="white"
              strokeWidth="3"
            />
          </g>
          <image href="/mark.svg" x="25" y="22" width="35" height="35" />
          <g fill="#16346e">
            <rect x="73" y="27" width="91" height="8" rx="3" />
            <rect x="73" y="43" width="64" height="5" rx="2" opacity=".55" />
          </g>
          <path d="M26 76H238" stroke="#bcd1fc" strokeWidth="2" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={"translate(27 " + (99 + i * 41) + ")"}>
              <rect
                width="24"
                height="24"
                rx="6"
                fill={i === 3 ? "#ffb344" : "#406af7"}
              />
              <path
                d={i === 3 ? "M12 5V14M12 18V19" : "M5 12L10 17 19 7"}
                stroke="white"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
              <rect
                x="37"
                y="2"
                width={[145, 116, 164, 132][i]}
                height="7"
                rx="3"
                fill="#7397e9"
              />
              <rect
                x="37"
                y="16"
                width={[110, 154, 117, 84][i]}
                height="5"
                rx="2"
                fill="#ccdbf9"
              />
            </g>
          ))}
          <rect x="27" y="274" width="211" height="23" rx="5" fill="#ccdfff" />
          <rect
            x="27"
            y="274"
            width={(211 * n) / x.rows.length}
            height="23"
            rx="5"
            fill="#436bf7"
          />
        </g>
        <g fill="none" stroke="#416fff" strokeDasharray="4 4" strokeWidth="1.6">
          <path d="M174 268H65V340" />
          <path d="M445 223H536V118" />
        </g>
        {[
          [174, 268],
          [445, 223],
        ].map(([x, y]) => (
          <g key={x}>
            <circle cx={x} cy={y} r="12" fill="#4c78fc" opacity=".2" />
            <circle
              cx={x}
              cy={y}
              r="6"
              fill="#335cfa"
              stroke="white"
              strokeWidth="2"
            />
          </g>
        ))}
      </svg>
      <div className="proofchip topchip">
        <i className="green">
          <ShieldCheck />
        </i>
        <div>
          <small>Compliance</small>
          <b>
            {n} of {x.rows.length} verified
          </b>
        </div>
      </div>
      <div className="proofchip lowchip">
        <div
          className="minidial"
          style={{ "--percent": assess(x, vault).score + "%" }}
        >
          {assess(x, vault).score}%
        </div>
        <div>
          <b>Bid readiness</b>
          <small>Sample cloud RFP</small>
        </div>
      </div>
    </div>
  );
}
export function Landing() {
  const [menu, toggle] = useState(false);
  return (
    <div className="landing">
      <div className="mast">
        <div className="wrap">
          <Brand />
          <div className={menu ? "marketing open" : "marketing"}>
            <a href="#workflow">How it works</a>
            <a href="/features">Features</a>
            <a href="/security">Security</a>
            <a href="#pricing">Pricing</a>
            <a href="/documentation">Docs</a>
          </div>
          <a className="cta" href="/app">
            Open workspace <ArrowUpRight />
          </a>
          <button
            className="mobile plain"
            aria-label="Navigation"
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <div className="sky">
        <div className="wrap intro">
          <div className="message">
            <div className="kicker">
              <span />
              Technology procurement
            </div>
            <h1>
              Turn RFPs into <em>evidence-backed</em> proposals.
            </h1>
            <p>
              Trace every requirement, catch missing proof and draft your
              response with citations. Know what’s blocking submission before
              the deadline.
            </p>
            <div className="row">
              <a className="cta" href="/demo-user">
                <Play />
                Start guided demo
              </a>
              <a className="cta white" href="/app">
                Explore workspace <ArrowRight />
              </a>
            </div>
            <small>
              <Check /> No sign-up <Check /> Synthetic data <Check />{" "}
              Browser-local processing
            </small>
          </div>
          <Blueprint />
        </div>
      </div>
      <div className="wrap band" id="workflow">
        <div className="kicker">How it works</div>
        <h2>From brief to reviewed bid</h2>
        <div className="journey">
          {[
            [
              FileSearch,
              "Extract the brief",
              "Import PDF, DOCX or TXT. Check every clause against its original wording.",
              "documents",
            ],
            [
              ShieldCheck,
              "Verify evidence",
              "Link supporting records and replace expired credentials.",
              "compliance",
            ],
            [
              UsersRound,
              "Review the draft",
              "Inspect citations, assign tasks and approve each section.",
              "studio",
            ],
            [
              FileCheck2,
              "Check readiness",
              "Resolve blockers and export the package for external submission.",
              "submission",
            ],
          ].map(([Icon, title, sub, url], i) => (
            <a href={"/" + url} key={url}>
              <div>
                <i>
                  <Icon />
                </i>
                <span>0{i + 1}</span>
              </div>
              <h3>
                {title} <ArrowUpRight />
              </h3>
              <p>{sub}</p>
            </a>
          ))}
        </div>
      </div>
      <div className="tint" id="pricing">
        <div className="wrap band">
          <div className="kicker">Pricing projection · USD</div>
          <h2>Plans for technology teams</h2>
          <Pricing />
          <p>
            Proposed pricing for a future service. The public demo is free.{" "}
            <a href="/pitchdeck">Explore the business model →</a>
          </p>
        </div>
      </div>
      <div className="wrap band">
        <div className="kicker">Launch announcement · Dhaka</div>
        <h2>Meet BidForge AI</h2>
        <p>
          Our public demo is open to software, cloud, security and research
          teams. Follow a fictional Bangladesh cloud tender from its first
          clause to final review. Use synthetic documents only.
        </p>
        <div className="row">
          <a href="/presentation">Product presentation</a>
          <a href="/audit">Evaluations</a>
          <a href="/demo-admin">Admin demo</a>
          <a href="/data">Data policy</a>
          <a href="/prompt">Build prompt</a>
        </div>
      </div>
    </div>
  );
}
const defaults = [
  2400, 40000, 600, 12000, 90, 100, 10, 600, 40, 2500, 150, 8000, 400, 25000,
  1000,
];
const usd = (n) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
export function Pitch() {
  const [inputs, set] = useState(defaults);
  const valid = inputs.every(
    (x, i) =>
      x !== "" &&
      Number.isFinite(+x) &&
      +x >= 0 &&
      +x <= (i === 4 ? 100 : 10000000) &&
      (i < 5 || Number.isInteger(+x)),
  );
  const [s, e, sc, ec, r, ...counts] = inputs.map(Number);
  const rows = Array.from({ length: 5 }, (_, i) => {
    const a = counts[2 * i],
      b = counts[2 * i + 1],
      revenue = a * s + b * e,
      cost = a * sc + b * ec;
    const added = [a, b].reduce(
      (n, x, j) =>
        n +
        Math.max(0, x - Math.round(((counts[2 * i + j - 2] || 0) * r) / 100)),
      0,
    );
    return {
      revenue,
      cost,
      profit: revenue - cost,
      added,
      margin: revenue
        ? (((revenue - cost) / revenue) * 100).toFixed(1) + "%"
        : "—",
    };
  });
  const peak = Math.max(1, ...rows.map((row) => row.revenue));
  function field(label, i) {
    return (
      <input
        type="number"
        min="0"
        max={i === 4 ? 100 : 10000000}
        aria-label={label}
        value={inputs[i]}
        onChange={(ev) =>
          set(inputs.map((x, j) => (j === i ? ev.target.value : x)))
        }
      />
    );
  }
  return (
    <>
      <section className="pad model">
        <div className="kicker">Projection · USD · Annualised</div>
        <h2>From Dhaka to global technology teams</h2>
        <p>
          A scenario for a future subscription business. All prices, customers,
          costs and results below are assumptions.
        </p>
        <Pricing />
        <h3>Unit economics</h3>
        <div className="assumptions">
          {[
            "Standard price",
            "Enterprise price",
            "Standard cost",
            "Enterprise cost",
            "Retention %",
          ].map((l, i) => (
            <label key={l}>
              {l}
              {field(l, i)}
            </label>
          ))}
        </div>
        <p>
          Standard blended annual cost baseline · $120 infrastructure + $240 AI
          + $240 support. Enterprise · $3,000 + $4,000 + $5,000. Retention
          determines new accounts required to meet active targets. Revenue
          counts each active customer once.
        </p>
        <h3>Five-year projection</h3>
        {!valid && (
          <p role="alert">
            Use nonnegative amounts and whole account counts up to 10 million.
            Retention must be 0–100%.
          </p>
        )}
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Year",
                  "Standard",
                  "Enterprise",
                  "New accounts",
                  "Revenue",
                  "Direct cost",
                  "Gross profit",
                  "Margin",
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ revenue, cost, profit, added, margin }, i) => (
                <tr key={i}>
                  <td>Y{i + 1}</td>
                  <td>{field("Year " + (i + 1) + " standard", 5 + i * 2)}</td>
                  <td>{field("Year " + (i + 1) + " enterprise", 6 + i * 2)}</td>
                  {valid ? (
                    <>
                      <td>{added}</td>
                      <td>
                        <b>{usd(revenue)}</b>
                        <div className="bar">
                          <div
                            style={{ width: (100 * revenue) / peak + "%" }}
                          />
                        </div>
                      </td>
                      <td>{usd(cost)}</td>
                      <td>{usd(profit)}</td>
                      <td>{margin}</td>
                    </>
                  ) : (
                    <td colSpan={5}>Check inputs</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Gross profit excludes R&D, sales, marketing, administration, financing
          and tax. This scenario depends on validated demand, international
          distribution, retention, capital and scalable support.
        </p>
        <button onClick={() => set(defaults)}>Reset assumptions</button>
      </section>
      <section className="info pad">
        <h2>First 100 customers · acquisition targets</h2>
        <p>
          Direct outreach 30 · Industry networks 25 · Procurement consultants 20
          · Channel partners 15 · Referrals 10
        </p>
        <h3>90-day pilot</h3>
        <p>
          Days 1–30 · Interview teams and onboard one synthetic bid per pilot.
          Days 31–60 · Test paid conversion and partner channels. Days 61–90 ·
          Measure retention, verified hours per bid and unresolved gaps. Request
          consent for case studies.
        </p>
        <h3>Market expansion plan</h3>
        {[
          "Dhaka → Bangladesh · Bangla and English, BDT, low-bandwidth intake. Validate local hosting requirements before national expansion.",
          "India · Hindi and English, INR. Review procurement schemes and regional storage rules.",
          "Singapore · English, SGD. Assess hosting locations, supplier controls and PDPA questions.",
          "United Kingdom · English, GBP. Review research funding terms, data transfers and UK GDPR obligations.",
        ].map((t) => (
          <blockquote key={t}>{t}</blockquote>
        ))}
        <p>
          Localisation, infrastructure and legal review are planned.{" "}
          <a href="/impact">Model operational savings →</a>
        </p>
      </section>
    </>
  );
}
