# Product Pulse

Published dashboard: https://assiya-j.github.io/nomad-site/product-pulse/

This directory contains the public built dashboard and aggregate data only. It contains no Meta token or raw ad exports.

Product history, goals and the daily 09:00 Asia/Almaty schedule remain in the existing Product Pulse at https://nomad-product-pulse.xp6xvdgrvd.chatgpt.site. The `Sync Product Pulse data` workflow copies public aggregates hourly at minute 37 UTC and retains historical records already mirrored here. GitHub may delay scheduled runs. It can also run manually. Read failures do not clear the last working files.

Changing a numeric goal opens the original authenticated Product Pulse. Its saved changes appear after the next synchronization. The static GitHub Pages dashboard cannot authenticate as the Sites owner or save goals directly.

Meta is a separate dated aggregate snapshot, last collected 30 November 2026 at 15:57 Asia/Almaty. It is not refreshed by the hourly product-data workflow. Refresh Meta locally, then replace only `data/meta.json` with the reviewed aggregate export. Keep `.env`, API credentials and raw CSV outside this repository.

Preserve this directory, the sync script and its workflow when updating the main Nomad House website. Its existing root page, assets and fellowship pages remain separate.

Analytics impact: preserves the existing product event contracts, populations, funnels, historical records and report schedule. Meta acquisition attribution is displayed separately; no blended activation CPA or ROAS is inferred.
