---
title: Encode for SQL Server
description: Choose SQL Server constructor text or native binary output and understand their validity limits.
sidebar_position: 6
---

This guide describes Spatial Encoder 1.0.0. Start with the [overview](./index.md).

## Choose the representation

The application or Doctrine mapping chooses one representation for the entire
value. Check for an entirely empty value first. A collection may contain members
and still have no coordinate positions.

| First matching condition | Strategy | SQL Server operation |
| --- | --- | --- |
| No positions anywhere, including all-empty collections | Native Geometry or Geography V1 | `CAST` |
| A populated collection contains an empty Point at any depth, including in a MultiPoint | `SqlServerWktEncoderStrategy` | `STGeomFromText` |
| Any other populated value | `WkbBinaryStrategy` | `STGeomFromWKB` |

Handle SQL `NULL` separately. The caller supplies the SRID to both constructors
and checks SQL Server validity and native V1 eligibility independently.
The encoder does not select a format, bind parameters or certify topology.

## SQL Server constructor text

SQL Server rejects the NaN ordinates used by WKB for an empty Point.
Use `SqlServerWktEncoderStrategy::encode(SpatialInterface $spatial): string`
to preserve that member and the positions of its siblings. The same strategy
writes X before Y for both [Geometry](https://learn.microsoft.com/en-us/sql/t-sql/spatial-geometry/stgeomfromtext-geometry-data-type?view=sql-server-ver17)
and [Geography](https://learn.microsoft.com/en-us/sql/t-sql/spatial-geography/stgeomfromtext-geography-data-type?view=sql-server-ver17).

```php
require 'vendor/autoload.php';

use LongitudeOne\SpatialEncoder\Encoder;
use LongitudeOne\SpatialEncoder\Strategy\SqlServerWktEncoderStrategy;
use LongitudeOne\SpatialTypes\Types\Dimension3m\Geometry\GeometryCollectionImmutable;
use LongitudeOne\SpatialTypes\Types\Dimension3m\Geometry\PointImmutable;

$collection = new GeometryCollectionImmutable(4326, [
    new PointImmutable(srid: 4326),
    new PointImmutable(2, 48, 59, 4326),
]);

$encoder = new Encoder(new SqlServerWktEncoderStrategy());
echo $encoder->encode($collection);
// GEOMETRYCOLLECTION (POINT EMPTY, POINT (2 48 NULL 59))
```

The result contains only the text argument. Pass `$collection->getSrid()`
separately. This SQL Server dialect omits the ISO WKT dimension markers
at every nesting level. Compare ISO/IEC CD 13249-3:201x(E), § 5.1.57
(Committee Draft, 2009-01-16). Existing WKT, EWKT, WKB, EWKB and native
strategies keep their original formats.

| Dimension | SQL Server text |
| --- | --- |
| XY | `POINT (2 48)` |
| XYZ | `POINT (2 48 7)` |
| XYM | `POINT (2 48 NULL 59)` |
| XYZM | `POINT (2 48 7 59)` |

For XYM, `NULL` reserves the elevation slot so SQL Server reads the fourth
ordinate as a measure. A MultiPoint uses untyped member bodies, for example
`MULTIPOINT (EMPTY, (2 48), EMPTY)`. A value with no coordinates has no
textual indication of Z or M, so use native dimension flags to persist it.
The encoder retains negative zero. SQL Server may convert `-0.0` to `+0.0`
when parsing WKT. This is the only permitted loss of precision.

This dialect supports the seven types in the native profile. Unsupported
types raise `UnsupportedSpatialTypeException`. Mixed dimensions and missing
declared Z or M raise `UnsupportedDimensionException`. Incompatible family
or spatial reference, malformed structures, empty line or ring vertices
and coordinates that cannot fit in a finite double raise
`UnsupportedGeometryStructureException`.

## Native SQL Server V1

Use `SqlServerGeometryEncoderStrategy` for a `geometry` column and
`SqlServerGeographyEncoderStrategy` for a `geography` column. Each strategy
requires the spatial object to belong to the corresponding family.

```php
require 'vendor/autoload.php';

use LongitudeOne\SpatialEncoder\Encoder;
use LongitudeOne\SpatialEncoder\Strategy\SqlServerGeographyEncoderStrategy;
use LongitudeOne\SpatialTypes\Types\Dimension2\Geography\PointImmutable;

$point = new PointImmutable(2, 48, 4326);
$encoder = new Encoder(new SqlServerGeographyEncoderStrategy());
$binary = $encoder->encode($point);

echo bin2hex($binary);
// e6100000010c00000000000048400000000000000040
```

Pass the raw bytes to SQL Server as binary data. SQL Server exposes the native
format through `Serialize()` and `Deserialize()`. Use `bin2hex()` for display.
`STAsBinary()` returns WKB, which is a separate format.

Before encoding, the caller must reliably establish that the whole spatial value,
including every nested member, fits the supported SQL Server native V1 profile.
The encoder runs entirely in PHP and checks native structure and representability.

The native version 1 profile supports Point, LineString, Polygon and their
multi-geometries, plus geometry collections. It preserves member order,
nesting, polygon holes, and typed EMPTY values representable by Spatial Types.
A native value has one dimension (XY, XYZ, XYM or XYZM) and one SRID throughout.
Coordinates remain X/Y in PHP. Geography writes latitude before longitude on
the wire and performs no reprojection or coordinate normalization. Both formats
write little-endian coordinates and SRID, separate arrays for Z and M, and
compact payloads for a single point or a two-point line.

The Geometry strategy preserves SRIDs from 0 through 999999, inclusive, using
zero if the object was constructed without an SRID. Supply an explicit SRID
for Geography, such as 4326. Spatial Types exposes both omitted and explicit
zero as the same integer. Geography rejects zero in both cases. Supported
Geography SRIDs are the SQL Server 2017 entries in
`sys.spatial_reference_systems` within the MS-SSCLRT range 4120–4999.

The encoder sets `IsValid` for structurally validated non-empty points and empty
values. It leaves the bit at zero for polygons and other values of unknown validity.

For `GEOGRAPHY` V1, MS-SSCLRT specifies that the validity bit `V` (`0x04`) is
always set. The encoder deliberately deviates from that requirement by leaving
the bit clear when validity is unknown.
[MS-SSCLRT revision 9.0, § 2.1.1, p. 10](https://sqlprotocoldoc.z19.web.core.windows.net/MS-SSCLRT/%5BMS-SSCLRT%5D.pdf#page=10)

For example, SQL Server 2017 deserializes the V1 bytes for the valid Geography
polygon `POLYGON((2 48, 4 48, 4 50, 2 50, 2 48))` with SRID 4326 and
`IsValid = 0`. `AsTextZM()` recovers the coordinates, `STIsValid()` returns zero,
and `STArea()` fails. The current Spatial Decoder rejects the native bytes with
the bit cleared. See Microsoft’s
[invalid geography methods](https://learn.microsoft.com/en-us/sql/t-sql/spatial-geography/makevalid-geography-data-type?view=sql-server-ver17).

Curves and geometry types outside the seven supported types fail with
`UnsupportedSpatialTypeException`, as does a mismatched family. Mixed coordinate
dimensions or absent Z/M within a declared dimension raise
`UnsupportedDimensionException`. Invalid SRIDs, coordinates that cannot be
represented, and malformed primitive structures raise
`UnsupportedGeometryStructureException`.

For Geography, check that the interior selected by SQL Server's ring orientation
conventions fits within one hemisphere. Reversing the example ring to
`POLYGON((2 48, 2 50, 4 50, 4 48, 2 48))` selects an interior larger than a hemisphere.
SQL Server 2017 serializes this reversed polygon as V2. If the caller passes it
through, the PHP encoder emits V1 bytes without signalling that the polygon
falls outside the V1 profile.

SQL Server 2017 also emitted V2 for a self-intersecting ring. Version 2 and
FullGlobe are outside this encoder's wire profile.

See [MS-SSCLRT revision 9.0, §§ 2.1.1–2.1.7](https://learn.microsoft.com/en-us/openspecs/sql_server_protocols/ms-ssclrt/77460aa9-8c2f-4449-a65e-1d649ebd77fa).
