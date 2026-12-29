# Hire4U

Private, single-owner application. Keep the hosted access setting private. The API assumes the hosting boundary enforces owner access. Add authenticated tenant IDs and per-record authorization before sharing.

## Request flow

React pages use a Vinext Worker API and D1. GET /api returns the latest company snapshots. POST /api validates JSON, compares the expected revision, checks that prior locked roles remain unchanged, then inserts the next snapshot under a unique company and revision key. Conflicting writes return 409. Company identity normalizes whitespace, case and Unicode. Distinct companies with identical names require a distinguishing qualifier. Drafts live in React state until explicit confirmation.

## Research

GET /api?q= uses Wikipedia search. An article request reads infobox cells on a fixed Wikipedia origin. The jobs query uses the public Greenhouse board token. Lookups use organisation names, public website URLs, article and entity identifiers and public board tokens. External access may be unavailable. Use manual evidence or labeled text as a fallback. A source and check date apply to a single fact group. Always check company identity, dates, financial periods and current opening status. The app does not certify facts or refresh listings automatically.

## Role analysis

The browser parses English headings and a bounded skills dictionary. No model receives JDs. Review fields against the source. Finalization appends a role ID and optional parent reference. Current roles are leaves of this version history. Question prompts use reviewed skills and role text. Workbook and slide generation runs in the browser. No paid API key is configured.

## Limits and growth

This version loads the latest snapshots in one request, and caps each submitted company snapshot at 700,000 characters. For larger deployments split evidence, roles and versions into indexed tables with pagination. Add source refresh tasks and validation fixtures for each supported board. Do not enable public access without authentication and authorization.

## Task 3 proposal

Build a separate Chrome extension limited to LinkedIn. Pair with an authenticated, scoped API that only lists reviewed companies and finalized roles. Request analysis on the active profile with user action. Show matches, unknowns and job-related gaps in a scrollable side panel. Distinguish missing evidence from a confirmed shortfall. Do not alter LinkedIn. Log a row only on Add to Excel, referencing the company and exact role version. Provide installation and launch actions after packaging and testing the extension.

## Website research

Company name and normalized HTTPS website are saved in the existing snapshot. GET /api?website=...&name=... reads public HTML and robots rules. The scan follows up to 22 pages across the supplied host and selected corporate subdomains, uses a time and byte limit, and never forwards user credentials. Company search on Wikipedia runs independently. Website results are suggestions from JSON-LD and text matches. Drafts are grouped by source and persisted separately from confirmed facts in the company snapshot. A shared name or domain does not certify identity. Refreshes preserve the last stored draft. Re-running replaces automatic results while keeping confirmed evidence. JobPosting entries default to Needs review. Check the employer's listing before marking Open. Third-party hiring boards, JavaScript-only content, paywalls, PDFs, network restrictions and unpublished data can leave gaps.

## Deep research

Site crawling, Wikipedia, Wikidata, Google News and GDELT searches run in parallel. The crawler uses links, sitemaps and Common Crawl to discover company URLs. Index hits and news headlines alone do not supply verified facts. Greenhouse, Lever and Ashby connectors filter by the selected company cities before applying the 100-result board limit. Failed scans retain previously dated drafts with a warning. Company fixtures are isolated under test-data and never feed the application.

## Recruiting targets

The target list joins current leadership and staff profiles with up to two former employers and checks industry evidence. The app uses researched companies and checks available employer websites and Wikidata for another level of profiles. Missing or conflicting sector information can prevent a match. The directory merges paths and excludes loops to the original company. Review the underlying profile links before using any inferred employment order. The counts describe only the observed sample. Selection of second-level profiles applies to the current session.

## Company removal

My companies exposes a per-row confirmation. DELETE /api requires the company key, ID, revision, version token and explicit confirmation. One conditional DELETE removes every matching snapshot, including embedded draft research and role history. Role workbooks and interview questions are derived on demand. Saved local downloads are independent.
