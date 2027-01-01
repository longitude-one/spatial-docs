---
title: Decode WKT and EWKT in PHP
description: Choose a Spatial Decoder strategy for WKT or EWKT and read the coordinates and SRID of the result.
sidebar_position: 3
---

Well-Known Text (WKT) represents a geometry as readable text. Extended
Well-Known Text (EWKT) can include a [spatial reference identifier](../../concepts/crs.md)
(SRID) before the geometry. An SRID identifies the reference used to interpret
the coordinates.

## Choose a strategy

| Format supplied by your source | Example input | Strategy | Result SRID |
| --- | --- | --- | --- |
| WKT | `POINT (1 -2)` | `WktDecoderStrategy` | `0` |
| EWKT with an SRID prefix | `SRID=4326;POINT (1 -2)` | `EwktDecoderStrategy` | `4326` |
| EWKT without an SRID prefix | `POINT (1 -2)` | `EwktDecoderStrategy` | `0` |

Choose the strategy based on the format your source provides. The WKT strategy
rejects an SRID prefix. In EWKT, the optional prefix goes before the whole
geometry and applies to every member of a collection. The prefix accepts an
unsigned decimal integer from `0` to `PHP_INT_MAX`. Both strategies preserve
coordinate values and order. The prefix supplies metadata and performs no
coordinate transformation.

## Install Spatial Decoder

Use PHP 8.4 or later within PHP 8.x. The example uses stable Spatial Decoder
`1.0.0`. Composer installs the required Spatial Types dependency.

```bash
composer require longitude-one/spatial-decoder:1.0.0
```

## Decode the same point in both formats

Save this script as `decode.php` in the Composer project and run
`php decode.php`. Both calls return an immutable Geometry point by default.
Use `toArray()` to read its coordinates and `getSrid()` to read its SRID.

```php
<?php

use LongitudeOne\SpatialDecoder\Decoder;
use LongitudeOne\SpatialDecoder\Strategy\EwktDecoderStrategy;
use LongitudeOne\SpatialDecoder\Strategy\WktDecoderStrategy;

require __DIR__ . '/vendor/autoload.php';

$wktDecoder = new Decoder(new WktDecoderStrategy());
$wktPoint = $wktDecoder->decode('POINT (1 -2)');
echo json_encode($wktPoint->toArray()), PHP_EOL; // [1,-2]
echo $wktPoint->getSrid(), PHP_EOL;              // 0

$ewktDecoder = new Decoder(new EwktDecoderStrategy());
$ewktPoint = $ewktDecoder->decode('SRID=4326;POINT (1 -2)');
echo json_encode($ewktPoint->toArray()), PHP_EOL; // [1,-2]
echo $ewktPoint->getSrid(), PHP_EOL;              // 4326
```

## Migrate from 🔤 WKT Parser

The [🔤 WKT Parser migration guide](https://github.com/longitude-one/wkt-parser/blob/main/MIGRATION.md)
shows how to replace parser calls, read spatial objects in place of result
arrays, and update error handling. It also lists legacy syntax to check before
switching strategies.
