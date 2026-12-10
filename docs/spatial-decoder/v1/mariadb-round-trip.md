---
title: Round-trip a MariaDB geometry in PHP
description: Write and read raw spatial bytes with Spatial Encoder and Decoder on MariaDB 11.8, then verify the coordinates and SRID.
sidebar_position: 4
---

Use `MariaDbDecoderStrategy` when you select a MariaDB spatial column directly. It reads the bytes produced by
[`MariaDbEncoderStrategy`](../../spatial-encoder/v1/strategies.md#internal-mariadb-format), including the spatial reference identifier (SRID).
An SRID identifies the coordinate system associated with the geometry.

## Set up the example

Use PHP 8.4 or newer with `pdo_mysql`, Composer, and MariaDB 11.8. In an empty PHP project, install the tested releases.
Require Spatial Types explicitly so Composer can select its prerelease in a project that otherwise requires stable packages.

```bash
composer require longitude-one/spatial-encoder:1.0.0-RC.2 longitude-one/spatial-decoder:1.0.0-RC.1 'longitude-one/spatial-types:^1.0.0-RC.1'
```

For a local test database, start MariaDB with Docker. The port is exposed only on your machine.
If you already have MariaDB 11.8, use a test database and adjust the connection details in the script.

```bash
docker run --rm -d --name mariadb-round-trip -p 127.0.0.1:33365:3306 \
  -e MARIADB_DATABASE=spatial_example -e MARIADB_USER=spatial \
  -e MARIADB_PASSWORD=spatial -e MARIADB_RANDOM_ROOT_PASSWORD=1 mariadb:11.8
```

Wait until `docker exec mariadb-round-trip healthcheck.sh --connect --innodb_initialized` succeeds.

## Write and read the spatial column

Save this script as `round-trip.php` in the Composer project and run `php round-trip.php`. The table is temporary and belongs to this connection.

```php
<?php

use LongitudeOne\SpatialDecoder\Decoder;
use LongitudeOne\SpatialDecoder\Strategy\MariaDbDecoderStrategy;
use LongitudeOne\SpatialEncoder\Encoder;
use LongitudeOne\SpatialEncoder\Strategy\MariaDbEncoderStrategy;
use LongitudeOne\SpatialTypes\Types\Dimension2\Geometry\PointImmutable;

require __DIR__ . '/vendor/autoload.php';

$pdo = new PDO('mysql:host=127.0.0.1;port=33365;dbname=spatial_example', 'spatial', 'spatial');
$pdo->exec('CREATE TEMPORARY TABLE places (location GEOMETRY NOT NULL)');

$original = new PointImmutable(2.5, 48.75, 4326);
$encoder = new Encoder(new MariaDbEncoderStrategy());
$bytes = $encoder->encode($original);

$insert = $pdo->prepare('INSERT INTO places (location) VALUES (UNHEX(?))');
$insert->execute([bin2hex($bytes)]);

$row = $pdo->query('SELECT location, ST_SRID(location) AS srid FROM places')->fetch(PDO::FETCH_ASSOC);
if ($row === false || $row['location'] !== $bytes) {
    throw new RuntimeException('The spatial column did not return the original bytes.');
}

$decoder = new Decoder(new MariaDbDecoderStrategy());
$point = $decoder->decode($row['location']);
$sqlSrid = (int) $row['srid'];

if (!$point instanceof PointImmutable || $point->toArray() !== $original->toArray()
    || $point->getSrid() !== $original->getSrid() || $point->getSrid() !== $sqlSrid) {
    throw new RuntimeException('The point or SRID changed during the round trip.');
}

printf("Point: (%.2f, %.2f)\n", ...$point->toArray());
printf("SRID: original %d, PHP %d, SQL %d\n", $original->getSrid(), $point->getSrid(), $sqlSrid);
```

The script prints the point and the three matching SRIDs.

```text
Point: (2.50, 48.75)
SRID: original 4326, PHP 4326, SQL 4326
```

`UNHEX(?)` converts the hexadecimal parameter back to bytes for storage. Selecting `location` reads those bytes directly.
The script checks their equality, then compares the decoded point's ordered X and Y coordinates and its SRID with both the original and the SQL result.

## Choose the decoder from the SQL expression

MariaDB's internal format puts the SRID in a four-byte little-endian prefix, with the least significant byte first. The remaining bytes are little-endian
well-known binary (WKB). For SRID 4326, the prefix is `e6100000` in hexadecimal.

| SQL expression | Returned bytes | PHP strategy |
| --- | --- | --- |
| `location` | Internal geometry bytes with the SRID prefix | `MariaDbDecoderStrategy` |
| `ST_AsWKB(location)` or `ST_AsBinary(location)` | Standard WKB, with the SRID available separately through `ST_SRID(location)` | [`WkbDecoderStrategy`](./wkb-decoding.md) |

See [MariaDB's WKB export reference](https://mariadb.com/docs/server/reference/sql-statements/geometry-constructors/wkb/st_asbinary)
and [OGC Simple Feature Access 1.2.1, § 8.2](https://docs.ogc.org/is/06-103r4/06-103r4.pdf) for the standard WKB layout.

## Supported values

Both strategies support XY Point, LineString, Polygon, MultiPoint, MultiLineString, MultiPolygon, and GeometryCollection, including nested collections.
Only GeometryCollection may be empty. Use an SRID that fits in an unsigned 32-bit integer. The prefix preserves zero, and encoding or decoding leaves the
coordinate values and order unchanged.
