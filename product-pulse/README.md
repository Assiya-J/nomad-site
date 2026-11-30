# Product Pulse

Published dashboard: https://assiya-j.github.io/nomad-site/product-pulse/

This directory contains the public built dashboard and aggregate data only. It contains no Meta token or raw ad exports.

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
