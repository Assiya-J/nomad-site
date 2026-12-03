# Product Pulse

Published dashboard: https://assiya-j.github.io/nomad-site/product-pulse/

## Main summary and layout

The default route is now `#overview`. Its simplified layout uses a compact heading, app filters and quiet tables for activity, retention and Meta, plus a small shared subscription count. Large covers, display typography and decorative mini-charts were removed at the user’s request. Five mobile navigation items remain. The More menu retains access to UI tests and data quality. Existing historical graphs, funnels, goal controls and the full creative gallery remain available.

`pulse-home.js`, `pulse-layout.css` and `data/home-summary.json` provide the separately dated main report. The current product day is 1 December 2026 UTC; Meta is 30 November in America/Los_Angeles. The summary is a published extraction, not a live browser query. Refresh reloads the published JSON. The Codex task below refreshes this summary together with Hemily day activity. The original daily collector, hourly mirror, history and saved success criterion are unchanged.

Primary activity counts text/voice request accounts in Hemily, set-logging identities in Fit, and signal-detail-loading identities in Stock. App opens remain a separate measure. No cross-app unique audience is inferred. Hemily retention follows the saved conversation-to-conversation definition, mature calendar-day cohorts only. Fit/Stock retention reuses the existing first-use-to-same-use calendar definition, limited to Google Play release and first-use cohorts from 23 October through 1 December. These populations are shown explicitly and are not substituted into older snapshots. Empty mature cohorts remain unknown; measured zero remains zero. Definitions are working/proposed, not declared human-approved.

The 1,000-subscription card shows 16 observed first-paid identities (Fit 7, Stock 9, Hemily unknown), separately from any verified lifetime ledger. A complete verified ledger takes priority when available. Trials, renewals and SDK success responses are not added again; trial conversions, refunds and cross-device duplicates remain unresolved.

Analytics impact: simplifies presentation of the existing dated summary; no new telemetry, event renaming, consent/identity changes or historical metric replacement. Validation covers app-filter scope, event-based counts, retention denominators, null versus zero, Meta day and undefined cost, payment-proof precedence, all existing navigation routes, and preservation of source history and schedules. Browser visual QA is unavailable in this environment; local HTTP and JavaScript behavior checks are available.

This directory contains the public built dashboard, aggregate reports and the pseudonymous activity snapshot described below. It contains no Meta token or raw ad exports.

## 3 December recovery

The local schedule was moved to an independent project task and the old heartbeat was paused. Manual recovery retrieved native usage/retention results, but PostHog MCP repeatedly timed out during account timeline pagination. The complete pair was not available, so the last verified 1 December summary/activity pair and dated archives were retained. This release deploys stale-data notices and bounded timeout/shortened-page handling, not a completed 2 December data refresh. Validation: 57 local behavior, privacy, pagination, failure-boundary and preservation checks passed. Historical test snapshots are frozen outside the public repository, so new dates do not require changing old expected counts.

## Hemily day activity

“Активность” is now a dedicated menu section on desktop and in the five-item mobile bottom navigation, with its own active selection. On mobile, historical metrics are retained under “Ещё”, alongside UI tests and data quality. The main activity table also has an explicit “Активность пользователей Hemily” button. Both entries open the existing `#activity` drilldown; clicking the Hemily DAU number still works. Data definitions, payloads, history, subscription goal and collection schedules are unchanged.

Account cards now show “Что делал”: text/voice submissions, confirmed service connections, persisted widget creations and persisted widget changes. Tags identify accounts with service/widget evidence in the daily list. Timeline filters isolate connections/widgets, conversations or installation screen context; they do not change the DAU cohort. Connection receipts include the verified `google_oauth` method as “через Google”. This is an authorization method, not evidence of Gmail/Calendar specifically. Connector-attempt events and specific service names were unavailable in the received schema. No chat, widget title or unrestricted tool reference was added. Counts remain received qualified events, not a count of distinct services/widgets or proof of human taps. The automated exporter retains the new safe field without changing the 09:00 schedule, DAU contract, goal or history. Validation: 54 local tests, live first-page exporter execution, and exact per-account reconciliation before enriching existing receipts.

Daily Codex project task `product-pulse` is ACTIVE at 09:00 on the Mac configured for Asia/Almaty / UTC+5. It runs independently with a separate Scheduled report; the old chat-attached `product-pulse-hemily` heartbeat is PAUSED. On 3 December its timer was recorded without a collection turn, so it was replaced with the owner’s approval. The task uses existing PostHog MCP and local Git/gh; no new key is required. The Mac and Codex must be running. It reads `automation/DAILY.md`, verified native `summary-queries.json` and `activity-export.mjs`, and updates the three-app summary, Hemily detail and dated archive together. Local run journals record start, success or the failed stage without raw IDs. MCP timeouts receive bounded per-page retries; shortened responses reduce page size and are never accepted as complete. Main summary and activity show a warning when the latest verified UTC slice is behind yesterday. The original Site collector and hourly mirror remain unchanged. Saving this replacement does not prove the first future unattended execution.

Clicking Hemily's DAU opens `#activity`. `day-activity.js`, `day-activity.css` and `data/hemily-day-activity.json` provide account selection, minute-grouped events, observed repeat days and UTC/Almaty time labels. DAU membership always uses UTC. The working/proposed production definitions are unchanged: submitted text/voice requests or widget commands qualify as activity; an app-open event qualifies for the separate opened population. The verified daily lists for 28 November–1 December contain 1/15/13/10 active and 3/18/17/14 opened accounts. These are 45 observed accounts overall, 36 with qualifying activity, not the sum of daily audiences.

The record export was paginated to completion and reconciled to the separately run catalog definitions. Explicit account events remain authoritative. Installation screen/call context is included only after its first explicit bridge and only for installations with one observed linked account in retained production history. Context is not proof of which account was active then. Two installations have multiple accounts; their screen/call context is excluded. Minute groups crossing the bridge are excluded conservatively. No identify/alias changes are made. Legacy accounts without a bridge retain their own account events. Completed responses use qualified, result-ID-deduplicated receipts, separate from requests, first audio and call ending.

Public account numbers are scoped to this snapshot. Raw identifiers, names, email, conversation text/audio, operation references and unrestricted screen names are excluded. Returning days mean observed activity/open days, not registration cohorts, elapsed retention or inferred reasons for returning. Missing evidence is not proof of absence. The initial JSON is a dated extraction through 1 December. It is now included with the main summary in the active daily Codex task; the original collector and hourly mirror do not rewrite it. A newer selected date without detail displays an explicit missing-snapshot message. Refresh only reloads published files.

Analytics impact: adds a record drilldown without redefining the existing DAU, changing SDK events, identity or consent, or rewriting history. Validation: 42 local tests pass, including route/back navigation, account timelines, day/population/timezone switches, count reconciliation, shared-installation and pre-link exclusions, invalid/missing data and existing sections. Source history, goals and daily schedule are byte-for-byte preserved. Mobile layout and return controls are implemented; browser visual QA was unavailable.

Product history, goals and the daily 09:00 Asia/Almaty schedule remain in the existing Product Pulse at https://nomad-product-pulse.xp6xvdgrvd.chatgpt.site. The `Sync Product Pulse data` workflow copies public aggregates hourly at minute 37 UTC and retains historical records already mirrored here. GitHub may delay scheduled runs. It can also run manually. Read failures do not clear the last working files.

Changing a numeric goal opens the original authenticated Product Pulse. Its saved changes appear after the next synchronization. The static GitHub Pages dashboard cannot authenticate as the Sites owner or save goals directly.

Meta is a separate dated aggregate snapshot, last collected 30 November 2026 at 15:57 Asia/Almaty. It is not refreshed by the hourly product-data workflow. Refresh Meta locally, then replace only `data/meta.json` with the reviewed aggregate export. Keep `.env`, API credentials and raw CSV outside this repository.

Preserve this directory, the sync script and its workflow when updating the main Nomad House website. Its existing root page, assets and fellowship pages remain separate.

Analytics impact: preserves the existing product event contracts, populations, funnels, historical records and report schedule. Meta acquisition attribution is displayed separately; no blended activation CPA or ROAS is inferred.

## Commercial success criterion

The initial portfolio milestone is 1,000 first paid subscriptions in total across Hemily, Fit Journal and Stock Pulse, without an invented deadline. The first billed period after a free trial counts; recurring renewals remain separate. Counts require a complete provider ledger reconciled per subscription and app, with test payments, refunds and duplicates excluded. This is a lifetime milestone, so weekly SDK success responses and overlapping daily snapshots cannot fill it.

The criterion and optional verified progress live in `data/success-criteria.json`; the hourly product sync deliberately leaves this file and Meta untouched. Current lifetime progress is unverified for all three apps. Missing measurements display as unknown rather than zero. Verified progress newer than the selected product snapshot is not backfilled into that date.

Analytics impact: adds an explicit first-paid-subscription milestone without changing existing product event contracts or reclassifying SDK/RevenueCat observations. Validation covers unknown and measured zero, partial coverage, ledger checks, period/snapshot isolation and aggregate target achievement.

## Creative gallery

The `Креативы` tab (`#creatives`) contains 55 real Meta ads with their current images and the selected-period ad-level results. Video cards show a poster frame, not an analysis of the full video. Multiple images inside an ad share the ad's metrics; results are not attributed to each individual image. Current images cannot establish which visual was delivered historically if an ad was edited.

Images are copied as local public assets under `creatives/`; expiring CDN URLs and the local Meta token are excluded. `data/creatives.json` contains public ad metadata, daily aggregate results and reviewed design observations. Unknown/zero results keep price per result undefined. Reach and frequency are not summed. Results use the same team-defined Meta action formula as the main Meta tab.

Filters isolate products, date windows, campaigns, adsets and platforms. The last three full account days can be excluded for delayed attribution. Candidate labels are a preliminary comparison within one product/campaign/adset, not A/B proof or a recommendation to change budgets automatically. Paid subscription attribution is not yet connected.

The hourly product-history workflow leaves creative and Meta files untouched. Refresh these via the private local Meta export workflow; never place the Meta token in this public repository. Validation checks all 55 image paths, totals against the Meta summary, variant non-duplication, date/platform/adset isolation, unknown cost, candidate boundaries, rendered gallery markup and escaping.
