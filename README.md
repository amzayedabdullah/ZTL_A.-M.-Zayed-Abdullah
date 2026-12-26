# BidForge AI

**Evidence-backed proposals. Confident submissions.**

[Open the workspace](https://bidforge-ztl.vercel.app/app) · [Run ten feature checks](https://bidforge-ztl.vercel.app/features) · [Read the field guide](https://bidforge-ztl.vercel.app/documentation) · [Verification report](VERIFICATION.md)

A missed clause or expired certificate can disqualify a technically capable applicant. BidForge helps SMEs, universities, NGOs and procurement teams trace source requirements to evidence, prepare cited responses, review decisions and record external submissions. The demo uses fictional Meridian Digital Solutions records and browser-local processing.

## Guided demo in 90 seconds

Use the arrows in **Bid spotlight** to compare active bids. The dial opens the submission checklist and the recommendation opens the scoring model. **Next actions** belongs to the selected bid. The cards above it describe the active portfolio.

1. **0–15 s** Start the guided demo. Expand Cloud Programme.txt and re-extract its nine requirements.
2. **15–30 s** Open §5 and §9 in Compliance. Inspect their exact excerpts. Compare the conditional bid recommendation with the hard submission blockers.
3. **30–55 s** In Evidence Vault, edit ISO 27001, add synthetic renewal text and a future expiry. Add a record called Form A with the text “Signed declaration Form A received.”
4. **55–70 s** In Compliance, confirm §5 eligibility and select Compliant. Link the new record to §9 and select Compliant.
5. **70–90 s** Regenerate in Proposal Studio, inspect the citations and approve after review. Complete the submission checklist, mark ready and download Matrix CSV or use Print / PDF. Record only a real external submission or an explicitly synthetic test. Admin resets the local demo.

For a shorter demonstration, use **Next actions** on the cloud bid. Open the expired certificate, choose **Add proof and review this clause**, load the synthetic renewal, verify the excerpt and confirm. Repeat for the missing signed form. Prior records stay in the vault. The new links clear the two requirements and reopen draft approvals. Readiness changes from 62% to 70% before further review.

The [feature page](https://bidforge-ztl.vercel.app/features) selects three distinct checks for practice. Expand any claim to inspect its input, verification instructions, expected outcome and limitations. The [pitch deck](https://bidforge-ztl.vercel.app/pitchdeck) pairs the workflow narrative with figures from the current local demo.

## Run locally

Use current Node.js (tested on 25.6.1), npm and a modern browser. No environment variables, credentials or provisioned services are needed.

```sh
npm ci
npm run dev
npm test
npm run build
npx vite preview
```

With preview running on port 4173 and Chrome installed, use a second terminal for `npm run smoke`. To check an authorized deployment run `node smoke.js https://bidforge-ztl.vercel.app`. Playwright uses a fresh profile and synthetic data. For dependency review run `npm audit`.

## Architecture

```mermaid
flowchart LR
  A[Vercel static delivery] --> B[React and Vite workspace]
  B --> C[PDF.js / DOCX worker / UTF-8]
  C --> D[Source text and English rules]
  D --> E[Requirements and excerpts]
  F[Evidence vault] --> G[Token ranking]
  E --> G
  G --> H[Human review and linking]
  H --> I[Bid assessment and risks]
  H --> J[Cited templates and approvals]
  J --> K[Readiness gates]
  K --> L[CSV / print / external submission record]
  B <--> M[Local storage and audit]
```

The workspace stores opportunities, shared evidence, active selection and events under `bidforge-v1`. An opportunity owns documents, requirements, tasks, section drafts, weights, scores, checklist and optional submission reference. Requirements reference a document ID, exact quote, extracted line, optional PDF page, section index and evidence IDs. Linked edits trigger reassessment. Reviewed exclusions require notes. A previous generated draft can be restored for review.

* `files.js` and `archive.js` read text locally. PDF and DOCX extraction can lose columns, tables, numbering and layout. Scans need external OCR. File limits are 5 MB, 100 PDF pages and 150,000 extracted characters. Split large sources. The read timeout is best effort.
* `engine.js` detects English obligation patterns and classifies candidates. It ranks binary term sets by intersection size divided by the geometric mean of vocabulary sizes. Reviewers decide relevance. Drafts combine proposed language, requirement text and linked evidence excerpts. No remote LLM, model training or semantic fact verification is involved.
* `main.jsx` implements the workspace, scoring forms, persistence, audit, downloads and print view. `info.jsx` contains the public reference pages. Lucide icons and locally hosted Inter support the interface.

## Decision rules

Human scores from 0 to 100 use weights of 25% eligibility, 25% technical, 20% evidence, 15% capacity, 10% financial and 5% alignment. Weights must total 100. Bid starts at 80, Conditional Bid at 60. Mandatory eligibility failure forces No Bid. Unresolved eligibility prevents Bid. Scores measure assumptions and are separate from readiness.

Readiness rounds down the sum of 40% mandatory compliance, 25% required evidence, 20% approved sections and 15% checklist completion. No extracted rows means zero coverage. With rows and no applicable mandatory requirements, the first two components are satisfied. Deadlines, missing or expired evidence, failed or unresolved mandatory requirements, pending approvals, amendments and incomplete checklist items independently block submission. Review fixed UTC offsets against daylight saving changes.

## Deployment and privacy

Build with `npm run build` and serve `dist` on HTTPS with an index fallback for client routes. For Vercel, run `vercel deploy --prod` in the authorized project. The checked-in configuration supplies rewrites and security headers. This deployment used the CLI. A Git push alone does not guarantee redeployment.

Use synthetic information only. Public demo routes share one browser profile. Local storage is quota-limited, mutable and unencrypted by the app. Use one tab. Reset from Admin to remove local records and logs. No secure role separation, malware scanning, portal integration or real-time collaboration. Verify source completeness, evidence truth and authority manually. Commercial pilots would need tenant isolation, identity, versioned evidence, regional retention, independent security review and controlled model access.

The [prompt page](https://bidforge-ztl.vercel.app/prompt) publishes the V2 execution text and archives earlier editions. No competition entry was submitted by the application.

See [architecture](ARCHITECTURE.md), [security](SECURITY.md), [threat model](THREAT_MODEL.md), [data governance](DATA_GOVERNANCE.md), [AI engineering](AI_ENGINEERING.md), [tests](TESTING.md) and [deployment](DEPLOYMENT.md). The [pitch deck](https://bidforge-ztl.vercel.app/pitchdeck) presents hypothetical commercial projections. The [presentation](https://bidforge-ztl.vercel.app/presentation) uses workspace records.
