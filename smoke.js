import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { zipSync, strToU8 } from "fflate";
import { sample } from "./engine.js";
let browser = await chromium.launch({ channel: "chrome" }),
  p = await browser.newPage({ viewport: { width: 1440, height: 960 } }),
  base = process.argv[2] || "http://localhost:4173",
  errors = [];
p.setDefaultTimeout(5500);
p.setDefaultNavigationTimeout(30000);
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
let alerts = [];
p.on("dialog", async (d) => {
  if (d.type() === "alert") alerts.push(d.message());
  await d.accept();
});
const route = async (name) => {
  let res = await p.goto(base + "/" + name);
  assert.equal(res.status(), 200);
  await p.locator("article").waitFor();
  assert(!(await p.getByText("Workspace could not render").count()));
};
const button = (name) =>
    p.getByRole("button", { name, exact: true }).first().click(),
  field = (n) => p.locator('[name="' + n + '"]'),
  fill = (n, v) => field(n).fill(v),
  save = () => button("Save changes"),
  row = (t) => p.locator("tbody tr").filter({ hasText: t }).first().click(),
  contains = async (t) =>
    p
      .getByText(t, { exact: false })
      .filter({ visible: true })
      .first()
      .waitFor();
try {
  await p.goto(base + "/");
  await p.locator(".landing").waitFor();
  await p.getByText("Start guided demo").click();
  await contains("Guided demo");
  await route("app");
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "desktop.png" });
  await p.setViewportSize({ width: 390, height: 844 });
  await p.screenshot({ path: "spotlight.png" });
  await p.setViewportSize({ width: 1440, height: 960 });
  await button("Next bid");
  await contains("Applied AI and Digital Infrastructure Research Grant");
  await button("Previous bid");
  await contains("Replace expired evidence");
  await button("Start guided demo");
  await contains("Guided demo");
  await route("tasks");
  await p.locator("button.line").first().click();
  await fill("owner", "Sam");
  await fill("comments", "Check signed form");
  await save();
  await p.reload();
  await p.locator("button.line").first().click();
  await p.locator("dialog summary").click();
  await contains("Check signed form");
  await route("compliance");
  await row("§1");
  await fill("owner", "Sam");
  await save();
  await p.reload();
  await contains("Sam");
  await row("§1");
  assert(
    (await p.locator("dialog label.line").first().innerText()).includes(
      "Company registration",
    ),
  );
  await field("links").first().uncheck();
  await field("review").selectOption("Pending review");
  await save();
  await contains("Missing evidence");
  await row("§1");
  await field("links").first().check();
  await field("review").selectOption("Compliant");
  await save();
  let download = p.waitForEvent("download");
  await button("Matrix CSV");
  assert(
    fs.readFileSync(await (await download).path(), "utf8").includes("Sam"),
  );
  await route("audit");
  await contains("Exported Matrix");
  await route("submission");
  let before = await p.locator("h2").first().innerText();
  await p.locator("input").nth(1).check();
  assert.notEqual(before, await p.locator("h2").first().innerText());
  assert(await p.getByText("Mark ready").isDisabled());
  await route("decision");
  await p.locator("input").first().fill("0");
  await p.locator("input").nth(1).fill("0");
  assert(await p.getByText("Save assessment").isDisabled());
  await route("compliance");
  await row("§1");
  await field("gate").selectOption("Failed");
  await field("review").selectOption("Pending review");
  await save();
  await route("decision");
  await contains("No Bid");
  await route("compliance");
  await row("§1");
  await field("gate").selectOption("Confirmed");
  await field("review").selectOption("Compliant");
  await fill("notes", "Rechecked synthetic registration");
  await save();
  await route("studio");
  await button("Regenerate proposal");
  await p.locator("summary").first().click();
  assert(
    (await p.locator("textarea").first().inputValue()).includes("[E-001]"),
  );
  await p.locator("summary").nth(2).click();
  await p.locator("details").nth(2).getByRole("button").click();
  let ta = p.locator("textarea").nth(2);
  await ta.fill((await ta.inputValue()) + " edit");
  await p.reload();
  assert((await p.locator("textarea").nth(2).inputValue()).endsWith(" edit"));
  assert((await p.locator("summary").nth(2).innerText()).includes("Suggested"));
  console.log("Review, audit, decision, export and readiness OK");
  await route("vault");
  await p.locator("button.line").filter({ hasText: "ISO 27001" }).click();
  await fill("expiry", "2099-01-01");
  await save();
  await button("Add evidence");
  await fill("name", "Form A");
  await fill("text", "Signed declaration Form A");
  await save();
  await route("compliance");
  await row("§5");
  await field("gate").selectOption("Confirmed");
  await field("review").selectOption("Compliant");
  await save();
  await row("§9");
  await field("links").first().check();
  await field("review").selectOption("Compliant");
  await save();
  await route("studio");
  await button("Regenerate proposal");
  await button("Approve all reviewed sections");
  await route("submission");
  await p.locator("input").last().check();
  await button("Mark ready");
  await button("Record external submission");
  await fill("reference", "DEMO-1");
  await p.locator("dialog input[type=checkbox]").check();
  await save();
  await contains("Recorded · DEMO-1");
  await route("documents");
  await p.locator("summary").first().click();
  await button("Compare amendment");
  await fill("text", sample + "\nMust submit insurance.");
  await button("Extract requirements");
  await button("Apply amendment");
  await contains("Must submit insurance.");
  await route("documents");
  await contains("Changes requiring review");
  await p.locator("summary").first().click();
  await contains("Original v1");
  console.log("Full clearance, recording and amendment OK");
  await route("opportunities");
  await button("New opportunity");
  for (let [k, v] of Object.entries({
    title: "<script>invalid()</script>",
    issuer: "Example",
    country: "UK",
    deadline: "2098-01-01T12:30",
    value: "100",
  }))
    await fill(k, v);
  await save();
  await button("Import or paste");
  let file = async (name, buffer) => {
    await p
      .locator("input[type=file]")
      .setInputFiles({ name, mimeType: "application/octet-stream", buffer });
    await p.getByText("Drop a file", { exact: false }).waitFor();
  };
  for (let [name, b] of [
    ["bad.exe", "x"],
    ["bad.txt", ""],
    ["large.txt", Buffer.alloc(5000001)],
    ["bad.pdf", "abc"],
    ["bad.docx", "broken"],
  ])
    await file(name, Buffer.from(b));
  assert.equal(alerts.length, 5);
  alerts = [];
  await file("sample.txt", Buffer.from(sample));
  await button("Extract requirements");
  await contains("§9");
  assert.equal(await p.locator("tbody tr").count(), 9);
  await route("documents");
  await button("Import or paste");
  await file(
    "sample.docx",
    Buffer.from(
      zipSync({
        "word/document.xml": strToU8(
          '<w:document xmlns:w="urn:word"><w:p><w:t>Must attach award.</w:t></w:p></w:document>',
        ),
      }),
    ),
  );
  await button("Extract requirements");
  await contains("Must attach award.");
  let pdf = await browser.newPage();
  await pdf.setContent("<p>Bidders must provide a contract.</p>");
  let data = await pdf.pdf();
  await pdf.close();
  await route("documents");
  await button("Import or paste");
  await file("brief.pdf", data);
  await button("Extract requirements");
  await contains("Bidders must provide a contract.");
  console.log("TXT, PDF, DOCX and rejection paths OK");
  await p.setViewportSize({ width: 390, height: 844 });
  for (let name of "app demo-admin demo-user admin features documentation prompt security trust architecture data presentation pitchdeck audit vault tasks risks submission impact decision compliance studio opportunities documents".split(
    " ",
  )) {
    await route(name);
    if (name === "app") await p.screenshot({ path: "mobile.png" });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + " overflow",
    );
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(alerts, []);
  console.log("Mobile routes and console OK");
  await p.goto(base + "/admin");
  await button("Reset synthetic demo");
  await p.waitForURL("**/app");
  for (const [title, proof] of [
    ["Replace expired evidence", "renewal"],
    ["Link missing evidence", "signed form"],
  ]) {
    await p.locator(".actions button").filter({ hasText: title }).click();
    await button("Add proof and review this clause");
    await button("Use synthetic " + proof);
    await button("Verify and link proof");
    assert(await p.locator("dialog").isVisible());
    await field("verified").check();
    await button("Verify and link proof");
    await p.locator("dialog").waitFor({ state: "hidden" });
    await route("app");
  }
  assert.equal(await p.locator(".dial strong").innerText(), "70%");
  await p.locator(".summary button").first().click();
  await contains("70% readiness");
  assert(await p.getByText("Mark ready").isDisabled());
  assert.deepEqual(errors, []);
  assert.deepEqual(alerts, []);
  console.log("Spotlight and reviewed evidence repair OK");
  await route("features");
  await button("Draw 3 checks");
  assert.equal(await p.locator(".claims details").count(), 3);
  await button("All 10");
  assert.equal(await p.locator(".claims details").count(), 10);
  await p.setViewportSize({ width: 1366, height: 900 });
  await p.screenshot({ path: "checks.png" });
  await route("pitchdeck");
  await p.screenshot({ path: "deck.png" });
  await contains("$100,000,000");
  await p.getByLabel("Standard price").fill("2500");
  await contains("$102,500,000");
  await route("impact");
  await p.getByLabel("Proposals per month").fill("8");
  await contains("$11.52K");
  await route("demo-admin");
  await fill("days", "14");
  await button("Save reminder");
  await route("audit");
  await contains("Reminder days · 30 → 14");
  await button("Run Evaluations");
  await contains("Unexecuted 0");
  await p.locator("summary").first().click();
  console.log(
    "Evaluation failures",
    await p.locator("tbody tr").filter({ hasText: "Failed" }).allInnerTexts(),
  );
  await contains("Passed 28");
  let logDownload = p.waitForEvent("download");
  await button("Audit CSV");
  assert(
    fs
      .readFileSync(await (await logDownload).path(), "utf8")
      .includes("Reminder days"),
  );
  await route("security");
  await contains("BF-01");
  await route("presentation");
  for (let i = 1; i < 8; i++) await button("Next slide");
  await button("Open workspace");
  await contains("Command Centre");
  assert.deepEqual(errors, []);
  console.log("Judge check draw and eight slides OK");
} finally {
  console.log(p.url(), alerts, errors);
  await browser.close();
}
