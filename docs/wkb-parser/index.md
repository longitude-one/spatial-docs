---
title: 🔢 WKB Parser
description: Legacy 🔢 WKB Parser support schedule, security-only maintenance and migration to Spatial Decoder.
---

> **Deprecated for new projects — security fixes only from January 1, 2027.**
> 🔢 WKB Parser is a legacy library. Use [Spatial Decoder](../spatial-decoder/v1/index.md) for new development.
> **Doctrine Spatial 7 does not use this package.**

🔢 WKB Parser reads binary geometry data and returns PHP arrays. These pages help you maintain an existing application
while preparing its migration. The [3.x guide](./v3/index.md) explains the legacy API with a runnable example.

## Maintenance schedule

- Through December 31, 2026: feature updates and non-security bug fixes.
- January 1 through December 31, 2027: **security fixes only**; no feature updates or non-security bug fixes planned.
- From January 1, 2028: end of support.

All end dates are inclusive. Version 2.x support ended on December 31, 2025.
End of support and repository archival are separate decisions.

## Choose your next step

- **New standalone PHP application:** start with [Decode WKB in PHP](../spatial-decoder/v1/wkb-decoding.md).
- **Direct calls to `Parser::parse()`:** read the [migration section](./v3/index.md#migrate-to-spatial-decoder) before changing dependencies.
- **Doctrine Spatial 6 application:** follow the [Doctrine Spatial 6 documentation](../doctrine-spatial/v6/index.md).
  Keep dependencies required by your installed version until you upgrade.
- **Doctrine Spatial 7 application:** installing 🔢 WKB Parser is unnecessary.

Doctrine Spatial 7.0.0-RC.0 is a prerelease at the time of this review. The dependency change applies to version 7;
it does not depend on the date of the final 7.0.0 release.
