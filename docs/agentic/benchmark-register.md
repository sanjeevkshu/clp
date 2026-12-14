# CLP Industry Benchmark Register

**Purpose:** maintain provenance and freshness for external reference data shown in CLP learner insight reports. This is an editorial governance artifact, not a source of benchmark values by itself.

## Operating rules

- Never invent a benchmark or label a source as an industry average without methodological support.
- Keep source evidence, retrieval date, population, geography, metric definition, limitations and approval together.
- A snapshot is versioned and immutable after publication. A refresh creates a new version and preserves the old record.
- Review active entries quarterly and on material source/framework updates.
- Expired or unverified entries are not displayed as current. Quiz and individual insight continue without them.
- Comparability is explicit: direct, context-only or not-comparable. Only direct supports a numeric learner-versus-benchmark delta.
- Editorial owner approves every new or refreshed record.

## Register

| Benchmark ID | Quiz/category | Source | Retrieved | Review due | Comparability | Status | Owner/action |
|---|---|---|---|---|---|---|---|
| — | — | No source approved yet | — | — | — | Not configured | Select and validate source before pilot |

## Refresh checklist

1. Confirm source still exists and is authoritative for intended subject.
2. Capture report title, canonical URL, publisher, publication date and retrieval date.
3. Record geography, respondent population, sample size (if disclosed), sampling and methodology.
4. Confirm source metric definition and units.
5. Assess whether it is directly comparable to the CLP quiz construct. Document conversion or refuse numeric comparison.
6. Record limitations, conflicts, uncertainty and known bias.
7. Create a new versioned JSON snapshot; do not overwrite approved historic versions.
8. Run schema, URL, date, value-range and placeholder-source validators.
9. Obtain editorial/owner approval and record approver role/date.
10. Set review due date no later than 90 days after retrieval for the initial pilot, unless source update cycle justifies an earlier date.
11. Update quiz benchmark version pointer and publish through normal PR/preview/release.
12. Verify UI displays source, population, date, methodology note and review status.

## Reminder cadence

- Quarterly: review all active benchmark snapshots and report due/expired entries.
- Event-driven: review when a source announces a new report, framework revision, major labour-market shift or methodology correction.
- Per quiz release: confirm question blueprint and benchmark still measure the same construct.
- Before public claims: re-check source and wording; benchmark presence is not proof of universal industry consensus.

## Status definitions

- candidate: collected, not approved.
- approved: provenance and comparability reviewed; eligible until review due.
- review-due: review date reached; do not present as current.
- expired: no longer eligible for current comparison.
- withdrawn: source corrected, withdrawn or found unsuitable.
