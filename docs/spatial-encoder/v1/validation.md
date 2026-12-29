---
title: Validate before encoding
description: Understand format errors, geometry validation and the limits of successful serialization.
sidebar_position: 3
---

Encoding changes the representation of a geometry. It does not prove that the geometry is valid.
Validate coordinates, ring closure and topology before encoding, and repeat validation after changing a mutable object.
A polygon with crossing edges may serialize successfully while remaining invalid for your application.

The encoder applies format-specific checks, such as rejecting measured GeoJSON coordinates or unsupported database types.
Those checks do not replace general validation. Spatial Validator is a separate optional component; choose a version compatible with your installed Spatial Types.

## Handle supported-format failures

```php
use LongitudeOne\SpatialEncoder\Exception\ExceptionInterface;
use LongitudeOne\SpatialEncoder\Strategy\GeoJsonStrategy;
use LongitudeOne\SpatialTypes\Types\Dimension3m\Geometry\PointImmutable;

try {
    echo (new GeoJsonStrategy())->encode(new PointImmutable(1, 2, 5));
} catch (ExceptionInterface $exception) {
    echo $exception->getMessage();
}
// GeoJSON does not support measured coordinates.
```

| Failure | Meaning |
| --- | --- |
| `UnsupportedSpatialTypeException` | The strategy cannot represent this geometry type or family. |
| `UnsupportedDimensionException` | The selected format cannot represent the declared dimensions. |
| `UnsupportedGeometryStructureException` | A checked structure is incompatible with the format. |
| `JsonEncodingException` | GeoJSON conversion failed; the original `JsonException` is available through `getPrevious()`. |

These exceptions live under `LongitudeOne\SpatialEncoder\Exception`.
Invalid configuration raises Symfony OptionsResolver exceptions at construction, before encoding.
Malformed objects can also trigger PHP errors or produce invalid output; catching encoder exceptions is not input validation.
WKT numeric encoding can propagate a `JsonException` for non-finite numbers.

For example, partial coordinates such as `(1, null)` are not an EMPTY point and must be rejected before encoding.
Keep PHP's default `serialize_precision=-1` for floating-point text round trips; formatting does not repair missing ordinates.

See the [strategy reference](./strategies.md) for each format's dimensions, supported EMPTY values and collection restrictions.
