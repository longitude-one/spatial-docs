---
title: 🧩 Geo Parser
description: Convert human-entered geographic coordinates and choose the matching 🧩 Geo Parser version.
---

🧩 Geo Parser turns human-entered coordinates into decimal degrees. For example, `40:26:46 N` becomes approximately `40.446111`.
Use it for coordinate fields in a form or imported text. It is not a WKT, WKB or GeoJSON decoder.

## Choose your guide

Check your installed version with `composer show longitude-one/geo-parser`.

- [Version 5](v5/index.md): verified against 5.0.0; PHP `^8.4`, Spatial Core `^2.0.1`, Doctrine Lexer `^3.0.2`.
- [Version 4](v4/index.md): verified against 4.1.2; PHP `^8.3`, Spatial Core `^1.1`, Doctrine Lexer `^3.0`.

Start with version 5 for a compatible new application. Existing applications should follow their installed major version.
The [upgrade guide](v5/index.md#upgrading-from-version-4) explains the changed `AxisEnum` namespace.
These constraints come from each release's Composer manifest; they do not describe the development test matrix.

## Support and future plans

The [5.0.0 support policy](https://github.com/longitude-one/geo-parser/blob/5.0.0/README.md#roadmap)
announces active support through 31 December 2027 and security fixes for version 5 through 31 December 2028.
Only the latest major receives feature and bug fixes. Version 4's announced security-fix end is 31 December 2027.

The proposed successor, `spatial-coordinate-parser`, is a future migration direction, not an API supplied by 🧩 Geo Parser.
The generated release timeline below distinguishes release information from forecasts.
