# Architecture
```mermaid
flowchart LR
  Host[Vercel HTTPS] --> UI
  User[Untrusted files] --> Parser
  subgraph Browser
    UI --> Parser --> Clauses --> Retrieval
    Retrieval --> Reviewer[Human verification] --> Rules
    Rules --> Writer --> Approver[Human review]
    Approver --> Gates --> Record[Confirmed external submission]
    Rules --> Store[(Local workspace)]
    Record --> Store --> Audit
  end
  Store --> Export[User downloads]
```

React and Vite serve a single-browser modular application. Launch.jsx separates public information and commercial projections from workflow state. main.jsx coordinates forms, reviews and exports. engine.js owns extraction and scoring. workspace.js manages document hashes, migrations and version metadata. Governance.jsx presents audit, administration and isolated evaluations. No remote model or application server is required.
