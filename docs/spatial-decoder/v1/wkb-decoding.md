---
title: Decode WKB in PHP
description: Decode raw WKB with Spatial Decoder, choose the output model, and check supported types, dimensions and errors.
sidebar_position: 2
---

Well-known binary (WKB) stores a geometry as bytes. Use `WkbDecoderStrategy`
when your source supplies WKB and you need a Spatial Types object in PHP.
The examples and support matrix below describe Spatial Decoder `1.0.0-RC.0`.

## Decode a point

If your source supplies a PHP string containing raw bytes, pass it directly
to the decoder. If it supplies hexadecimal text, convert it with `hex2bin()`
first. Two hexadecimal characters represent one byte.

```text
Hexadecimal text ── hex2bin() ──► Raw WKB bytes
                                        │
                       Decoder + WkbDecoderStrategy
                                        │
                                        ▼
                                   Point object
```

Install Spatial Decoder with PHP 8.4 or later. Require Spatial Types
explicitly so Composer can select its release candidate in a project with
the default stable minimum.

```bash
composer require longitude-one/spatial-decoder:1.0.0-RC.0 'longitude-one/spatial-types:^1.0.0-RC.1'
```

Save and run this PHP script in the project directory.

```php
<?php

use LongitudeOne\SpatialDecoder\Decoder;
use LongitudeOne\SpatialDecoder\Strategy\WkbDecoderStrategy;

require __DIR__ . '/vendor/autoload.php';

$wkb = hex2bin('0101000000000000000000f03f00000000000000c0');
$decoder = new Decoder(new WkbDecoderStrategy());
$point = $decoder->decode($wkb);

echo json_encode($point->toArray()), PHP_EOL; // [1,-2]
echo $point->getSrid(), PHP_EOL;             // 0
```

The example uses a fixed valid hex literal. When converting external hex input,
check that it has an even number of characters and contains only hexadecimal
digits. Handle a `false` result from `hex2bin()` before calling the decoder.

## Choose Geometry or Geography

Pass options to the strategy constructor. The defaults produce immutable
Geometry objects.

| Option | Default | Values and effect |
| --- | --- | --- |
| `mode` | `SpatialModelEnum::GEOMETRY` | Use `SpatialModelEnum::GEOMETRY` for Geometry or `SpatialModelEnum::GEOGRAPHY` for Geography. |
| `mutable` | `false` | Use `true` for objects that support mutation or `false` for immutable objects. |

Both options apply throughout the result. For example, a Polygon inside a
GeometryCollection receives the same options as the collection, and so do its
rings and vertices.

```text
mode = GEOGRAPHY, mutable = true
  └─ GeometryCollection   [Geography, mutable]
     └─ Polygon            [Geography, mutable]
        └─ Ring            [Geography, mutable]
           └─ Point        [Geography, mutable]
```

Import the enum from `LongitudeOne\Core\Enum\SpatialModelEnum`. Use the enum
case and a boolean. Unknown options, strings in place of enum cases and
non-boolean mutability flags raise Symfony OptionsResolver exceptions at
construction. The options are local to the strategy.

WKB carries no embedded [spatial reference identifier](../../concepts/crs.md).
Each decoded object has SRID `0`, including nested members. Choosing Geography
selects an object family and leaves the coordinates and SRID as decoded.
There is no `srid` strategy option.

## Supported types and coordinate layouts

The matrix lists the accepted decimal WKB type identifiers. The type identifier
selects the [coordinate layout](../../concepts/dimensions.md). For example,
Point type `1001` stores X, Y, Z and type `2001` stores X, Y, M.

| Type | XY | XYZ | XYM | XYZM |
| --- | ---: | ---: | ---: | ---: |
| Point | 1 | 1001 | 2001 | 3001 |
| LineString | 2 | 1002 | 2002 | 3002 |
| Polygon | 3 | 1003 | 2003 | 3003 |
| MultiPoint | 4 | 1004 | 2004 | 3004 |
| MultiLineString | 5 | 1005 | 2005 | 3005 |
| MultiPolygon | 6 | 1006 | 2006 | 3006 |
| GeometryCollection | 7 | 1007 | 2007 | 3007 |
| CircularString | 8 | 1008 | 2008 | 3008 |
| CompoundCurve | 9 | 1009 | 2009 | 3009 |
| PolyhedralSurface | Unsupported | 1015 | Unsupported | 3015 |
| Triangle | 17 | 1017 | 2017 | 3017 |

A nested member must declare the same layout as its parent, including when
either is empty. The decoder preserves coordinate values, member order and
layout. GeometryCollection accepts any supported type, including another
GeometryCollection. MultiPoint, MultiLineString and MultiPolygon restrict
their members to Point, LineString and Polygon respectively. CompoundCurve
accepts LineString and CircularString components. PolyhedralSurface accepts
Polygon patches.

## Read nested byte order

Each complete geometry starts with its own byte-order marker. Marker `00`
means big-endian and `01` means little-endian. A nested geometry's marker controls
its own type identifier and body. When reading the next member, the decoder
reads that member's marker.

```text
01 04000000 02000000   MultiPoint header and member count (little-endian)
│  │        │
│  │        └─ 2 members
│  └─ Type 4
└─ Little-endian
   ├─ 00 00000001 [X bytes] [Y bytes]   Point (big-endian)
   └─ 01 01000000 [X bytes] [Y bytes]   Point (little-endian)
```

This applies to collection members, CompoundCurve components and
PolyhedralSurface patches. Inline coordinates, such as a LineString's
vertices or a Polygon's ring coordinates, use the containing geometry's
byte order.

## Decode empty values

A Point is empty when every ordinate in its declared layout is a NaN.
The LongitudeOne encoder writes quiet NaNs for this purpose. Mixing NaN
and non-NaN ordinates fails decoding. An XYM Point with three NaN ordinates
produces an empty XYM Point whose `toArray()` returns `[]`.

| Types | Empty representation |
| --- | --- |
| Point | Every ordinate is NaN. |
| LineString, CircularString | Zero point count. |
| Polygon, Triangle | Zero ring count. |
| MultiPoint, MultiLineString, MultiPolygon, GeometryCollection | Zero member count. |
| CompoundCurve | Zero component count. |
| PolyhedralSurface | Zero patch count, with an XYZ or XYZM type identifier. |

An empty geometry preserves its declared type and layout. An encoded empty
member also remains in its original position in the result.

## Handle decoding failures

Use `EwkbDecoderStrategy` for supported PostGIS EWKB. The WKB strategy
rejects EWKB flag bits. Use `MySQLDecoderStrategy` for supported MySQL
internal binary values, which start with a four-byte SRID prefix.
See the [format reference](../../concepts/formats.md) for the differences.

The WKB strategy excludes CurvePolygon, MultiCurve, MultiSurface and TIN.
It also rejects alternative SQL/MM curve identifiers `1000001` and `1000002`.

Malformed or unsupported WKB raises
`LongitudeOne\SpatialDecoder\Exception\InvalidArgumentException`, which
implements `DecoderExceptionInterface` in the same namespace. Catch the
exception type instead of matching its message.

| Check | Examples of rejected data |
| --- | --- |
| Header and type identifier | Empty input, invalid byte order or unsupported type identifier. |
| Length and counts | Truncated fields, a count that exceeds the available bytes, or bytes left over after one complete geometry. |
| Member structure | A LineString inside a MultiPoint, or an XYZ member inside an XY collection. |
| Coordinate layout | Mixed NaN and non-NaN ordinates, or PolyhedralSurface without Z. |

A failed call returns no partial object. A successful call confirms that
the decoder could read and construct the geometry. For example, it can read
a polygon with an unclosed ring while preserving its coordinates. Run
[Spatial Validator](../../spatial-validator/v1/index.md) when your application
requires geometric validity.

## Representation references

- [OGC Simple Feature Access 1.2.1, OGC 06-103r4](../../standards/ogc/ogc-06-103r4.md#geometry-representations),
  clause 8, is the WKB baseline used by the Decoder Epic. Clause 8.2.8 gives
  the byte layouts and includes dimensional type identifiers. Clause 8.2.9
  addresses the represented geometry's assertions.
- [ISO/IEC CD 13249-3:201x(E)](../../standards/iso/iso-iec-13249-3.md#representations)
  is the SQL/MM Spatial Committee Draft used for the implemented WKB
  representations. See clause 5.1.58 for the binary grammar and Table 15 for
  type identifiers, including the supported CircularString and CompoundCurve codes.
- The all-NaN Point and zero-count empty forms follow the LongitudeOne
  encoder contract. Triangle uses the Polygon ring layout and
  PolyhedralSurface uses a count followed by complete Polygon patches.
  These surface layouts follow the encoder contract because the SQL/MM
  draft's editor's note 4-406 leaves their WKB productions unspecified.

## Migration from 🔢 wkb-parser

See the [🔢 wkb-parser migration guide](https://github.com/longitude-one/wkb-parser/blob/main/MIGRATION.md)
for before-and-after examples, API changes and historical compatibility.
