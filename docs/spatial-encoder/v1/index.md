---
title: Spatial Encoder 1.x
description: Install Spatial Encoder and turn your first PHP geometry into text or GeoJSON without requiring a database.
sidebar_label: Overview
sidebar_position: 1
---

Spatial Encoder turns PHP spatial objects into text or binary data that another program can read.
For example, a point object becomes `POINT (1 2)` in Well-Known Text (WKT).
A **strategy** is the object that chooses the output format.

Doctrine Spatial uses this encoder starting with **version 7** to prepare spatial values for database persistence.
You can also use it independently: no Doctrine entity, database connection or Symfony application is required.
For example, a command-line script can export geometries to a GeoJSON file.

## Install the stable version

This guide targets **Spatial Encoder 1.0.0**, with PHP 8.4 or newer within PHP 8.x.
Composer installs Spatial Core `^2.0.1`, Spatial Types `^1.0.1` and Symfony OptionsResolver automatically.
Older release candidates may have different APIs and dependencies.

```bash
composer require longitude-one/spatial-encoder:^1.0.0
```

## Encode your first point

Save this as `encode.php` in the directory containing `vendor/`, then run `php encode.php`:

```php
<?php
require 'vendor/autoload.php';

use LongitudeOne\SpatialEncoder\Encoder;
use LongitudeOne\SpatialEncoder\Strategy\WktTextStrategy;
use LongitudeOne\SpatialTypes\Types\Dimension2\Geometry\PointImmutable;

$point = new PointImmutable(1, 2, 4326);
$encoder = new Encoder(new WktTextStrategy());

echo $encoder->encode($point);
// POINT (1 2)
```

`1` and `2` are X and Y. `4326` is the spatial reference identifier (SRID): it labels the reference system, not a coordinate transformation.
WKT omits that identifier. Choose EWKT when the recipient expects an SRID prefix.
`PointImmutable` cannot be edited after construction; mutable spatial objects are also accepted, without being modified by encoding.

![A point object is encoded into WKT or GeoJSON; coordinates remain 1 and 2.](../../assets/diagrams/encoder-formats.svg)

## Choose your next step

- [Example : GeoJson file](./geojson-files.md): a standalone export with application properties.
- [Choose a strategy](./strategies.md): formats, dimensions, SRID and EMPTY behavior.
- [Configure output](./configuration.md): pretty JSON and binary byte order.
- [Use SQL Server formats](./sql-server.md): constructor text and native binary limits.
- [Validate inputs and handle errors](./validation.md): what encoding does and does not check.
- [Create spatial objects](../../spatial-types/v1/index.md): points, lines, polygons and collections.

Reading GeoJSON into PHP objects is **decoding**. Use [Spatial Decoder](../../spatial-decoder/v1/index.md) for that direction.
The encoder writes the resulting objects back to a representation; your application reads and writes files.
