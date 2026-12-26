# Threat model
- Host to browser — restrict scripts, frames and origins through vercel.json. Compromised hosting remains a risk.
- Documents to parser — size, page, text and candidate limits, XML worker and read timeout limit resource usage. No malware scanning. Reject unknown or confidential files.
- Text to reviewer — escape markup, preserve quotes, validate linked records and require human decisions. Deceptive wording may evade keyword classification.
- Local storage to workflow — version and stale-tab checks reduce accidental loss. Device users can alter storage. Use dedicated profiles.
- Export to spreadsheet — quote cells and neutralise formula prefixes. Downloads remain under user control.
