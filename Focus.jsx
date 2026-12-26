import React from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Target,
  ShieldAlert,
  FileWarning,
  ClipboardCheck,
  TriangleAlert,
  Layers,
  FileText,
} from "lucide-react";
import { assess, bid } from "./engine";

// A decorative contour field, independent of scores.
export function Contours() {
  return (
    <svg
      viewBox="0 0 760 260"
      className="contours"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ink">
          <stop stopColor="#6c92ff" stopOpacity="0" />
          <stop offset=".33" stopColor="#6d9eff" />
          <stop offset=".58" stopColor="#67efff" />
          <stop offset=".79" stopColor="#6997ff" />
          <stop offset="1" stopColor="#9893ff" />
        </linearGradient>
        <pattern id="dots" width="21" height="21" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".85" fill="white" opacity=".24" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dots)" />
      {Array.from({ length: 57 }, (_, i) => (
        <path
          key={i}
          stroke="url(#ink)"
          fill="none"
          opacity={0.78 - i * 0.009}
          strokeWidth={i % 8 === 0 ? 1.35 : 0.78}
          d={
            "M-10 " +
            (242 - i * 1.85) +
            " C180 " +
            (135 + i * 1.9) +
            " 201 " +
            (349 - i * 2.5) +
            " 360 " +
            (144 + i * 1.75) +
            " S556 " +
            (255 + i * 3) +
            " 770 " +
            (30 + i * 4.6)
          }
        />
      ))}
      {[
        [360, 144],
        [255, 228],
        [445, 81],
      ].map(([x, y]) => (
        <g key={x} transform={"translate(" + x + "," + y + ")"}>
          <circle r="11" fill="#78faff" opacity=".15" />
          <circle r="6" stroke="#75faff" fill="#2754c3" />
          <circle r="3" fill="white" />
        </g>
      ))}
    </svg>
  );
}
export function Dial({ score }) {
  return (
    <div className="dial">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="none"
          stroke="#ffffff29"
          strokeWidth="7"
        />
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="none"
          stroke="#71f5e2"
          strokeWidth="7"
          pathLength="100"
          strokeDasharray={score + " 100"}
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
        />
      </svg>
      <strong>
        {score}
        <span>%</span>
      </strong>
      <span>Readiness</span>
    </div>
  );
}
export function Focus({ items, x, v, go, choose, date, money }) {
  if (!x) return null;
  let index = items.indexOf(x),
    result = assess(x, v),
    blocks = result.issues.filter((i) => i.level === "Critical").length;
  function move(n) {
    choose(items[(index + n + items.length) % items.length]);
  }
  return (
    <section className="focus">
      <Contours />
      <div className="brief">
        <div className="focuslabel">
          <Target /> Bid spotlight{" "}
          {items.length > 1 && (
            <div className="switch">
              <button aria-label="Previous bid" onClick={() => move(-1)}>
                <ChevronLeft />
              </button>
              {index + 1} / {items.length}
              <button aria-label="Next bid" onClick={() => move(1)}>
                <ChevronRight />
              </button>
            </div>
          )}
        </div>
        <h2>{x.title}</h2>
        <div className="facts">
          <span>
            {x.type} · {x.issuer}
          </span>
          <span>
            {money(x.value, x.currency)} {x.currency}
          </span>
          <span>
            <CalendarDays />
            Due {date(x.deadline)}
          </span>
        </div>
        <div className="row">
          <button onClick={() => go("compliance", x)}>
            Review requirements <ArrowRight />
          </button>
          <button onClick={() => go("studio", x)}>Open proposal</button>
          <button className="transparent" onClick={() => go("risks", x)}>
            {blocks
              ? blocks + " blocker" + (blocks === 1 ? "" : "s")
              : "View risks"}{" "}
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="summary">
        <button onClick={() => go("submission", x)}>
          <Dial score={result.score} />
        </button>
        <button className="decision" onClick={() => go("decision", x)}>
          {bid(x).label}
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
export function Actions({ x, v, issue, go }) {
  const list = assess(x, v).issues;
  const blockers = list.filter((i) => i.level === "Critical");
  return (
    <section className="actions">
      <header>
        <h2>Next actions</h2>
        <span className="tag blue">Spotlight bid</span>
      </header>
      {(blockers.length ? blockers : list).slice(0, 3).map((i, j) => {
        const expired = i.title.startsWith("Expired"),
          missing = i.title.startsWith("Missing evidence");
        const Icon = expired
          ? ShieldAlert
          : missing
            ? FileWarning
            : i.path === "studio"
              ? FileText
              : i.path === "submission"
                ? ClipboardCheck
                : TriangleAlert;
        return (
          <button key={j} className="line" onClick={() => issue({ ...i, x })}>
            <i className={expired ? "red" : missing ? "orange" : "blue"}>
              <Icon />
            </i>
            <span>
              {expired
                ? "Replace expired evidence"
                : missing
                  ? "Link missing evidence"
                  : i.title.split(" · ")[0]}
              <small>
                {i.r?.text ||
                  (i.path === "studio"
                    ? "Proposal Studio · " + i.owner
                    : i.owner)}
              </small>
            </span>
            <ChevronRight />
          </button>
        );
      })}
      {!list.length && (
        <p>All checks cleared. Review the submission package.</p>
      )}
      <footer>
        <button className="link" onClick={() => go("risks", x)}>
          View all risks ({list.length}) <ArrowRight />
        </button>
      </footer>
    </section>
  );
}
