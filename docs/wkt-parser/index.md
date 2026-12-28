---
title: 🔤 WKT Parser
description: Planned evolution of LongitudeOne 🔤 WKT Parser across major releases.
---

🔤 WKT Parser 3.x receives feature updates and non-security bug fixes through December 31, 2026, inclusive.
From January 1, 2027, only security fixes are planned, through December 31, 2027, inclusive.

> **Deprecated for new integrations**
>
> `longitude-one/wkt-parser` is a legacy parser. It is not used by the upcoming
> Doctrine Spatial 7.x release. New LongitudeOne integrations should use
> [Spatial Decoder](../spatial-decoder/v1/wkt-decoding.md) instead.
>
> The 3.x documentation remains available to maintain existing applications and
> to support migrations. From January 1, 2027, the package enters its announced
> security-fix-only phase: feature requests and ordinary bug fixes are no longer
> planned.

Use the [🔤 WKT Parser migration guide](https://github.com/longitude-one/wkt-parser/blob/main/MIGRATION.md)
to update your dependencies and replace parser calls. See [Decode WKT and EWKT in PHP](../spatial-decoder/v1/wkt-decoding.md)
to choose a Spatial Decoder strategy for your input.
