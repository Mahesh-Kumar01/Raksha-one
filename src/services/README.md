# Services

This folder holds the browser-side service layer for Raksha One. Each file has a single responsibility.

## `riskEngine.js`

- Deterministic risk calculation (rule-based scoring, not a trained model).
- Categories, severity, scoring, warnings, and recommendations.

## `analysisService.js`

- Application-level entry point for incident analysis.
- Currently delegates to `riskEngine.js`.
- May later communicate with a backend API.

## `storage.js`

- localStorage persistence for analysis history.
- Save, read, and clear history.

## Current flow

```
Analyze.jsx
→ analysisService.js
→ riskEngine.js
→ storage.js
```

`Analyze.jsx` calls `analysisService.analyzeIncident()`. That service currently forwards to `riskEngine.js` for scoring. After the result is returned, `Analyze.jsx` persists it through `storage.js`.
