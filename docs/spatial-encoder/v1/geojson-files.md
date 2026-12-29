---
title: "Example : GeoJson file"
description: Export a geometry and application properties to a GeoJSON Feature without Doctrine or a database.
sidebar_position: 4
---

Use this standalone script after [installing Spatial Encoder](./index.md).
The strategy produces a geometry object as JSON text. Your application adds a Feature wrapper for properties such as a place name.

```php
<?php
require 'vendor/autoload.php';

use LongitudeOne\SpatialEncoder\Strategy\GeoJsonStrategy;
use LongitudeOne\SpatialTypes\Types\Dimension2\Geometry\PointImmutable;

$point = new PointImmutable(2, 48, 4326);
$geometryJson = (new GeoJsonStrategy())->encode($point);
$feature = [
    'type' => 'Feature',
    'properties' => ['name' => 'Meeting point'],
    'geometry' => json_decode($geometryJson, false, 512, JSON_THROW_ON_ERROR),
];
$json = json_encode($feature, JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR);
if (false === file_put_contents('meeting-point.geojson', $json . PHP_EOL)) {
    throw new RuntimeException('Unable to write meeting-point.geojson.');
}
```

Run the script in a writable directory. It creates `meeting-point.geojson`:

```json
{
    "type": "Feature",
    "properties": {
        "name": "Meeting point"
    },
    "geometry": {
        "type": "Point",
        "coordinates": [2, 48]
    }
}
```

Decode the geometry JSON before placing it in the Feature: otherwise PHP would write a quoted string instead of a geometry object.
For multiple records, your application can collect Features in a `FeatureCollection` with a `features` array.
These wrappers are defined in [RFC 7946 §§3.2–3.3](https://www.rfc-editor.org/rfc/rfc7946.html#section-3.2).

## Prepare coordinates before exporting

Supply WGS 84 longitude first and latitude second, in degrees. An optional Z is ellipsoidal height in metres.
M is a measure, not height: XYM and XYZM are rejected. The encoder neither transforms coordinates nor verifies their reference from the SRID.
See [RFC 7946 §§3.1.1 and 4](https://www.rfc-editor.org/rfc/rfc7946.html#section-4).

A successful JSON conversion does not prove geometric validity. Polygon winding, EMPTY members and supported geometry types have
[specific restrictions](./strategies.md#geojson--geojsonstrategy). Validate coordinates and topology before exporting.
The application must also prepare any antimeridian cutting or collection simplification its consumer needs.

For an existing file, read it in your application, decode its geometry with Spatial Decoder, perform your processing, then encode the resulting object.
Keep Feature properties in the application: they are not part of a Spatial Types geometry.
