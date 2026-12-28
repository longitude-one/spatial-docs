---
id: intro
title: LongitudeOne Spatial Documentation
description: Reference and contributor documentation for the LongitudeOne Spatial ecosystem.
---

## Library ecosystem

LongitudeOne develops PHP libraries for working with spatial data. Use the geometry model to represent locations, routes and areas,
then choose the libraries that read, write, validate or transform those values. Doctrine Spatial integrates spatial data with Doctrine ORM.

The diagram groups libraries by responsibility. Select a library to open its documentation and release roadmap.

![LongitudeOne libraries grouped by Doctrine integration, geometry workflows, the shared model and specialized parsers.](./assets/diagrams/longitudeone-spatial-ecosystem.svg)

- [Doctrine Spatial](doctrine-spatial/index.md)
- [Spatial Decoder](spatial-decoder/index.md)
- [Spatial Validator](spatial-validator/index.md)
- [Spatial Transformer](spatial-transformer/index.md)
- [Spatial Encoder](spatial-encoder/index.md)
- [Spatial Types](spatial-types/index.md)
- [⚛️ Spatial Core](spatial-core/index.md)
- [🧩 Geo Parser](geo-parser/index.md)
- [🔤 WKT Parser](wkt-parser/index.md)
- [🔢 WKB Parser](wkb-parser/index.md)

## Reference documentation

- [Shared documentation](shared/index.md)
- [Concepts](concepts/index.md)
- [DBMS](dbms/index.md)
- Standards: [ISO](standards/iso/index.md), [OGC](standards/ogc/index.md), [RFC](standards/rfc/index.md)

The [versioning contract](about/versioning.md) explains library majors and release status.
Versioned library documentation lives under `docs/<library>/v<major>/`; ecosystem-wide
topics live under `docs/shared/`.

[Legal notice](./legal-notice.en.md) / [Mentions légales](./legal-notice.fr.md) identifies the publisher and
hosting provider and describes privacy behavior and licensing.

See the [French legal review and publication checklist](./shared/french-website-legal-review.md) for publisher approval and environment configuration.

See [navigation validation](./shared/validating-documentation-navigation.md) for the corpus checks and repeatable reader journeys.
