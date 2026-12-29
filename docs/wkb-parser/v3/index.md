---
title: 🔢 WKB Parser 3.x
description: Maintain legacy WKB parsing, understand array results and limitations, and prepare migration to Spatial Decoder.
sidebar_label: Overview
pagination_label: 🔢 WKB Parser 3.x
sidebar_position: 1
---

> **Legacy package — security fixes only from January 1 through December 31, 2027.**
> Use Spatial Decoder for new development. **Doctrine Spatial 7 does not use 🔢 WKB Parser.**
> See the [support schedule](../index.md) for maintenance dates and migration choices.

WKB (Well-Known Binary) represents a geometry as bytes, for example a point with two coordinates.
🔢 WKB Parser reads those bytes into a PHP array. It does not create Spatial Types objects, write WKB,
transform coordinates or establish that a geometry is geometrically valid.

This guide describes released versions **3.0.0 and 3.0.1**, using 3.0.1 for the examples.
The package continues the historical `creof/wkb-parser` project under the `LongitudeOne\Geo\WKB` namespace.
Version 2.x appears in the support roadmap but has no API guide on this site.

## Read your first point

For an existing application, PHP 8.1 or later is required by the 3.x package:

```bash
composer require longitude-one/wkb-parser:^3.0.1
```

Create a small binary file containing the point `(1, -2)`:

```bash
php -r 'file_put_contents("point.wkb", hex2bin("0101000000000000000000f03f00000000000000c0"));'
```

Save this as `read-point.php` beside `point.wkb` and run `php read-point.php`:

```php
<?php

use LongitudeOne\Geo\WKB\Exception\ExceptionInterface;
use LongitudeOne\Geo\WKB\Parser;

require __DIR__ . '/vendor/autoload.php';

$wkb = file_get_contents(__DIR__ . '/point.wkb');
if ($wkb === false) {
    throw new RuntimeException('Unable to read point.wkb.');
}

try {
    $result = (new Parser())->parse($wkb);
    echo json_encode($result, JSON_THROW_ON_ERROR), PHP_EOL;
} catch (ExceptionInterface $exception) {
    throw new RuntimeException('Unable to parse the geometry.', 0, $exception);
}
```

Expected output:

```json
{"type":"POINT","srid":null,"value":[1,-2],"dimension":""}
```

The first coordinate is X and the second is Y. Without a known coordinate reference system,
do not assume that they mean longitude and latitude or that their unit is metres.

## Understand the result

| Key | Meaning | Point example |
| --- | --- | --- |
| `type` | Uppercase geometry name without a dimension suffix | `POINT` |
| `value` | Coordinates or nested arrays, depending on the geometry | `[1.0, -2.0]` |
| `srid` | Root EWKB spatial reference identifier, or `null` when absent | `null` |
| `dimension` | `''` for XY, `Z` for XYZ, `M` for XYM, `ZM` for XYZM | `''` |

**The XY dimension marker is an empty string, not `null`.** Z adds a third coordinate; M adds a measure.
Reading an SRID preserves an identifier; it does not transform or validate the coordinate system.

A LineString returns a list of coordinate arrays, and a Polygon returns a list of rings containing coordinates.
Homogeneous multi-geometries add another array level. GeometryCollection members contain `type` and `value`;
they do not each expose the four root keys. Curved aggregates and PolyhedralSurface also retain typed member arrays.

Zero-count sequences return empty arrays. A point whose ordinates are all NaN also returns `[]`:
the reader discards NaN ordinates individually. Do not treat this behavior as validation of an EMPTY encoding
or of partially missing coordinates.

## Supply input and reuse the parser

The public entry points are `new Parser(?string $input = null)` and `parse(?string $input = null): array`.
Using `$wkb` from the example above, both forms return the same result:

```php
$result = (new Parser($wkb))->parse();

$parser = new Parser();
$first = $parser->parse($wkb);
$second = $parser->parse($wkb);
```

Pass fresh input for each geometry. Calling `parse()` without input consumes the reader's current bytes;
it does not rewind the previous geometry.

| Input transport | Accepted example or action |
| --- | --- |
| Raw bytes | Pass the result of `file_get_contents()` as above. |
| Hexadecimal text | Pass `0101000000000000000000f03f00000000000000c0`. |
| Prefixed hexadecimal text | The same text can start with `x`, `X`, `0x` or `0X`. |

Hexadecimal text is a printable representation of bytes, not a different geometry format.
Validate externally supplied hex text before parsing: the legacy reader uses PHP `pack()` and is not a strict hex validator.
Both little-endian (NDR, marker `1`) and big-endian (XDR, marker `0`) input are read.

## Supported types and format boundaries

The following is an implementation inventory, not a claim of complete OGC or SQL/MM conformance.

| Family | Recognized types |
| --- | --- |
| Basic geometry | Point, LineString, Polygon |
| Collections | MultiPoint, MultiLineString, MultiPolygon, GeometryCollection |
| Curves | CircularString, CompoundCurve, CurvePolygon, MultiCurve |
| Surfaces | MultiSurface, PolyhedralSurface |

The code declares constants for Triangle and TIN but rejects those types when parsing.
Do not infer support from a constant's presence.

The parser recognizes plain XY WKB, dimensional type offsets (`1000`, `2000`, `3000`) and PostGIS EWKB Z/M/SRID flags.
These are distinct representation conventions. EWKB is a PostGIS extension; plain WKB carries no embedded SRID.
The parser supports XY, XYZ, XYM and XYZM coordinate layouts, with member-type and dimension restrictions in aggregates.
Do not assume arbitrary mixtures of dimensions or nested EWKB SRIDs work: child records do not use the full root-header parsing path.

A database's internal binary value is not necessarily WKB. In particular, MySQL's SRID-prefixed internal geometry
and SQL Server native spatial serialization are not inputs for this parser. Obtain WKB from the database or select
a matching [Spatial Decoder strategy](../../spatial-decoder/v1/index.md).

For format definitions, see [Spatial formats](../../concepts/formats.md) and
[OGC SFA 1.2.1, §8](../../standards/ogc/ogc-06-103r4.md). Those references do not imply that this legacy parser implements every rule.

## Errors and validation limits

Parser and Reader exceptions implement `LongitudeOne\Geo\WKB\Exception\ExceptionInterface`.
Unsupported types, invalid byte-order markers and truncated binary fields can raise these exceptions.
Catch the interface as in the example; avoid matching message text.
Malformed hexadecimal input can also produce PHP warnings during conversion.

Parsing success is not a guarantee of valid geometry or strict input validation:

- Trailing bytes are not checked after the root geometry.
- Ring closure, self-intersection and other geometric validity rules are not checked.
- NaN filtering can remove individual ordinates.
- Mixed dimensions and nested SRID metadata are not a general interoperability promise.

For example, a polygon ring may be read even when its last coordinate differs from its first.
Validate geometry separately before relying on it in spatial operations.
Version 3.0.1 adjusts empty-input loading compared with 3.0.0; neither accepts an empty string as a complete geometry.

## Migrate to Spatial Decoder

Start with [Decode WKB in PHP](../../spatial-decoder/v1/wkb-decoding.md), including its installation requirements.
Spatial Decoder requires PHP 8.4 or later. Migration changes your application's data model as well as its dependency:

| 🔢 WKB Parser | Spatial Decoder WKB strategy |
| --- | --- |
| `Parser::parse()` | `Decoder::decode()` |
| PHP array | Spatial Types geometry object |
| `value` | `toArray()` for coordinates; inspect child objects for typed collections |
| `dimension` string | `getDimension()` enum |
| Missing SRID is `null` | Plain WKB SRID is `0` |
| Hex text accepted directly | Convert hex to bytes first |
| WKB and legacy EWKB handling in one parser | Choose the strategy matching the actual format |

The replacement has stricter structural checks and its own supported-type limits.
Do not send EWKB to `WkbDecoderStrategy`, or assume every legacy curved type has a replacement in that strategy.
Update exception handling and test representative application data before removing the old package.

The [historical migration guide](https://github.com/longitude-one/wkb-parser/blob/main/MIGRATION.md)
compares 3.0.1 with Spatial Decoder 1.0.0-RC.0. Its prerelease installation commands are historical;
use the current Spatial Decoder documentation for installation.

## Implementation references

- [Parser 3.0.1](https://github.com/longitude-one/wkb-parser/blob/3.0.1/lib/LongitudeOne/Geo/WKB/Parser.php)
- [Reader 3.0.1](https://github.com/longitude-one/wkb-parser/blob/3.0.1/lib/LongitudeOne/Geo/WKB/Reader.php)
- [Parser 3.0.0](https://github.com/longitude-one/wkb-parser/blob/3.0.0/lib/LongitudeOne/Geo/WKB/Parser.php)
- [Support and migration choices](../index.md)
