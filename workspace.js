import { seed, id, extract, day, assess } from "./engine.js";
export const key = "bidforge-v1";
export const now = () => new Date().toISOString();
export const actor = "Alex Morgan";
export const duplicate = (o, doc) =>
  o.docs.some((d) => d.id !== doc.id && d.text.trim() === doc.text.trim());
export const maySubmit = (o, v) =>
  o.stage === "Ready" && !o.record && !assess(o, v).blocked;
export async function hashText(text) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
export function event(
  action,
  entity,
  entityId,
  outcome = "Saved",
  category = "Workflow",
) {
  return {
    id: id(),
    correlation: id(),
    at: now(),
    actor,
    action,
    entity,
    entityId,
    outcome,
    category,
  };
}
export function approve(s, reason) {
  s.ok = true;
  s.approval = {
    id: id(),
    version: s.version,
    section: s.id,
    reviewer: actor,
    reason,
    decision: "Approved",
    at: now(),
  };
}
export function markVerified(r) {
  r.verification = {
    id: id(),
    by: actor,
    at: now(),
    links: [...r.links],
    version: r.version || 1,
    decision: r.review,
  };
}
export function versionDraft(o) {
  for (const s of o.draft) {
    s.id ??= id();
    s.version ??= 1;
    if (s.ok && !s.approval) approve(s, "Imported demo review");
    if (!s.ok && s.approval) {
      (s.history ??= []).push({ ...s.approval, invalidated: now() });
      delete s.approval;
    }
  }
}
export function commit(storage, prior, db) {
  if (storage.getItem(key) !== prior)
    throw Error("Workspace changed in another tab. Reload before editing.");
  const serialized = JSON.stringify(db);
  storage.setItem(key, serialized);
  return serialized;
}
export async function migrate(db) {
  if (
    !db ||
    ![undefined, 1, 2].includes(db.schema) ||
    !["ops", "log", "vault"].every((k) => Array.isArray(db[k]))
  )
    throw Error("Incompatible workspace");
  db.schema = 2;
  db.reminder ??= 30;
  db.org ??= {
    id: "meridian",
    name: "Meridian Digital Solutions",
    country: "Bangladesh",
  };
  db.user ??= { id: "alex", name: actor, role: "Proposal Manager" };
  for (const o of db.ops) {
    o.organisation ??= db.org.id;
    o.proposalId ??= id();
    o.proposalVersion ??= o.draft.length ? 1 : 0;
    versionDraft(o);
    for (const d of o.docs) {
      d.hash ??= await hashText(d.text);
      d.version ??= 1;
      d.imported ??= now();
      d.provenance ??= "Workspace import";
      const rows = o.rows.filter((r) => r.doc === d.id);
      if (rows.some((r) => !r.obligation)) {
        const interpreted = extract(d, o.manager);
        for (const r of rows) {
          const match = interpreted.find((q) => q.quote === r.quote);
          if (match) Object.assign(r, { ...match, ...r });
        }
      }
    }
    for (const r of o.rows)
      if (!r.verification && r.review === "Compliant") markVerified(r);
  }
  for (const l of db.log) {
    l.id ??= id();
    l.correlation ??= id();
    l.entityId ??= db.ops.find((x) => x.title === l.entity)?.id || "workspace";
    l.outcome ??= "Saved";
    l.category ??= "Import";
  }
  return db;
}
export async function loadWorkspace(storage) {
  const prior = storage.getItem(key);
  const db = await migrate(prior === null ? seed() : JSON.parse(prior));
  return commit(storage, prior, db);
}
export function changes(oldRows, rows) {
  const unchanged = new Set(rows.map((r) => r.id));
  const removed = oldRows.filter((r) => !unchanged.has(r.id));
  const addition = rows.filter((r) => !oldRows.some((q) => q.id === r.id));
  const result = [];
  for (const old of removed) {
    const label = old.quote.match(/^§\d+\b/)?.[0];
    const i = addition.findIndex((r) =>
      label ? r.quote.startsWith(label + " ") : old.ref === r.ref,
    );
    result.push({
      before: old,
      after: i < 0 ? null : addition.splice(i, 1)[0],
    });
  }
  return result.concat(addition.map((after) => ({ after })));
}
