---
title: ⚛️ Spatial Core 1.x
description: Installation, enum APIs, diagnostic formatting and development commands for LongitudeOne Spatial Core 1.x.
sidebar_label: Start here
pagination_label: ⚛️ Spatial Core 1.x
sidebar_position: 1
---

⚛️ Spatial Core 1.x supplies the enums and helpers that LongitudeOne libraries share when interpreting spatial data.
For example, a parser can use the same coordinate layouts and geographic axis limits as the library that consumes its output.
Use these primitives in your PHP code through the `LongitudeOne\Core` namespace.

## Installation

```bash
composer require longitude-one/spatial-core:^1.4.0
```

## Runtime requirements

⚛️ Spatial Core 1.4.0 requires PHP `^8.3` and the `mbstring` extension. The extension has been required since 1.1.0.

## Describe an XYZM point

Imagine a marker on a route with coordinates `X = 10`, `Y = 20`, `Z = 5` and a distance along the route recorded as `M = 12`.
`XYZM` describes the four ordinates of the position. The geometry is a single point with topological dimension zero.

![One point has topological dimension 0. Its XYZM position stores three spatial ordinates and a measure.](../../assets/diagrams/spatial-core-xyzm-point.svg)

```php
use LongitudeOne\Core\Enum\CoordinateDimensionEnum;
use LongitudeOne\Core\Enum\GeometryTypeEnum;

$position = [10, 20, 5, 12];
$type = GeometryTypeEnum::POINT;
$layout = CoordinateDimensionEnum::XYZM;

printf("%s %s (%s)\n", $type->value, $layout->name, implode(', ', $position));
printf("Coordinate dimension: %d\n", $layout->coordinateDimension());
printf("Topological dimension: %d\n", $type->topologicalDimension()->value);
```

```text
Point XYZM (10, 20, 5, 12)
Coordinate dimension: 4
Topological dimension: 0
```

The array holds the sample position. ⚛️ Spatial Core supplies its type and layout metadata.
Next, [check which libraries implement or serialize a geometry type](./geometry/geometry-types.md).

## Geographic axes

`AxisEnum` supplies the abbreviations, cardinal directions and limits for latitude and longitude.

| Axis | `abbreviation()` | `positiveCardinal()` | `negativeCardinal()` | Valid range (inclusive) |
| --- | --- | --- | --- | --- |
| Latitude | `lat` | North (`N`) | South (`S`) | −90° to 90° |
| Longitude | `lon` | East (`E`) | West (`W`) | −180° to 180° |

`rangeLimit()` returns the positive bound in degrees. Use `other()` to switch between the two axes.

### Range exceptions

The caller checks the coordinate. For a latitude of 91°, the absolute value exceeds the limit of 90°.
The caller then throws the exception created by `RangeException::forAxis()`.

```php
use LongitudeOne\Core\Enum\AxisEnum;
use LongitudeOne\Core\Exception\RangeException;

$axis = AxisEnum::LATITUDE;
$latitude = 91;

try {
    if (abs($latitude) > $axis->rangeLimit()) {
        throw RangeException::forAxis($axis, (string) $latitude);
    }
} catch (RangeException $exception) {
    echo $exception->getMessage(), PHP_EOL;
}
```

```text
[RangeException] Latitude must be between -90 and 90, got "91".
```

The absolute value check also rejects latitudes below −90°. A latitude of exactly −90° or 90° passes.
Use `ExceptionInterface` to catch library exceptions through a common type.

## Enumerations

### `CoordinateDimensionEnum`

`CoordinateDimensionEnum` describes the ordinates stored for every position in a geometry. It follows
the layouts `XY`, `XYZ`, `XYM`, and `XYZM`. `Z` is a third spatial ordinate and `M` is a measure.
The WKT modifiers for the last three layouts are `Z`, `M`, and `ZM`, respectively. See
[Coordinate layouts and dimensions](../../concepts/dimensions.md) for their meaning.

```php
use LongitudeOne\Core\Enum\CoordinateDimensionEnum;

$layout = CoordinateDimensionEnum::XYZM;

assert($layout->hasM());
assert($layout->hasZ());
assert(4 === $layout->coordinateDimension());
assert('ZM' === $layout->wktModifier());
```

Since 1.4.0, `wkbCode()` returns the SQL/MM WKB dimension offset, and
`tryFromWkbCode()` resolves an exact offset back to a layout:

| Layout | WKB offset |
| --- | ---: |
| `XY` | `0` |
| `XYZ` | `1000` |
| `XYM` | `2000` |
| `XYZM` | `3000` |

```php
use LongitudeOne\Core\Enum\CoordinateDimensionEnum;

assert(3000 === CoordinateDimensionEnum::XYZM->wkbCode());
assert(CoordinateDimensionEnum::XYZM === CoordinateDimensionEnum::tryFromWkbCode(3000));
assert(null === CoordinateDimensionEnum::tryFromWkbCode(3001));
```

These offsets are added to a WKB geometry base code. The reverse lookup accepts only the offsets in the table.
EWKB uses separate bit flags. See the [SQL/MM Spatial WKB reference](../../standards/iso/iso-iec-13249-3.md#representations).

### `UnitTypeEnum`

`UnitTypeEnum` classifies the unit of measure of a spatial reference system as angular or linear. Callers can use
this classification to distinguish angular values from linear distances. The enum performs no unit conversion.

```php
use LongitudeOne\Core\Enum\UnitTypeEnum;

$unitType = UnitTypeEnum::ANGULAR;

assert('ANGULAR' === $unitType->value);
```

### `CoordinateReferenceSystemKindEnum`

`CoordinateReferenceSystemKindEnum` identifies whether a spatial reference system is geographic,
projected, or geocentric. It classifies the reference system, while `SpatialModelEnum` identifies the spatial model.
See [Coordinate reference systems](../../concepts/crs.md) for how those concepts relate.

```php
use LongitudeOne\Core\Enum\CoordinateReferenceSystemKindEnum;

$kind = CoordinateReferenceSystemKindEnum::PROJECTED;

assert('PROJECTED' === $kind->value);
```

### `TopologicalDimensionEnum`

`TopologicalDimensionEnum` expresses what a geometry represents independently of its coordinate
layout. The enum represents an empty set (`-1`), a point (`0`), a curve (`1`), a surface (`2`), or a volume (`3`).
`VOLUME` and `isVolume()` are available since 1.2.0. It is useful when selecting
operations that apply to routes or areas, regardless of whether their coordinates include altitude or
measures: an `XYZM` point remains topologically zero-dimensional, while an `XY` curve remains
one-dimensional.

```php
use LongitudeOne\Core\Enum\TopologicalDimensionEnum;

$dimension = TopologicalDimensionEnum::SURFACE;

assert($dimension->isSurface());
assert(!$dimension->isCurve());
```

### `GeometryTypeEnum`

See [Geometry type capabilities](./geometry/geometry-types.md) for enum
classification, instantiability, components and topological dimensions.

### `ByteOrderEnum`

`ByteOrderEnum` provides the standard byte-order marker for a Well-Known Binary (WKB) serializer or
parser. Big endian is encoded as `0`; little endian is encoded as `1`.

```php
use LongitudeOne\Core\Enum\ByteOrderEnum;

$byteOrder = ByteOrderEnum::LITTLE_ENDIAN;

assert(1 === $byteOrder->value);
```

### `SpatialModelEnum`

`SpatialModelEnum` distinguishes the `GEOMETRY` and `GEOGRAPHY` models.
`requiresGeographicCoordinateRanges()` returns `true` for `GEOGRAPHY` and `false` for `GEOMETRY`.
Callers perform any range checks.

```php
use LongitudeOne\Core\Enum\SpatialModelEnum;

$model = SpatialModelEnum::GEOGRAPHY;

assert($model->isGeography());
assert($model->requiresGeographicCoordinateRanges());
```

## Diagnostic value formatter

Available since 1.1.0, `DiagnosticValueFormatter` formats a string for use in diagnostic messages.
It renders control characters, Unicode format characters, line and paragraph separators, and malformed UTF-8 bytes as visible escapes.
The result is valid UTF-8 and limited to 2,048 characters including the truncation suffix. Use the escaping required by the output format when embedding diagnostics elsewhere.

```php
use LongitudeOne\Core\Diagnostic\DiagnosticValueFormatter;

$value = "POINT(2.3522 48.8566)\n";

assert('POINT(2.3522 48.8566)\\n' === DiagnosticValueFormatter::format($value));
```

Exception factories can use the formatter while retaining their package-specific exception hierarchy:

```php
use LongitudeOne\Core\Diagnostic\DiagnosticValueFormatter;
use LongitudeOne\Core\Exception\ExceptionInterface;

final class InvalidValueException extends \InvalidArgumentException implements ExceptionInterface
{
    public static function invalidCoordinate(string $coordinate): self
    {
        return new self(sprintf(
            'Invalid coordinate "%s".',
            DiagnosticValueFormatter::format($coordinate),
        ));
    }
}
```

## Development

From a source checkout of [release 1.4.0](https://github.com/longitude-one/spatial-core/tree/1.4.0), install development dependencies with `composer install`. Then run the test suite:

```bash
composer test
```

Generate the coverage reports with PCOV enabled (the Composer command was added in 1.4.0).

```bash
composer coverage
```

The coverage outputs are written to `build/coverage/`, including `clover.xml` and an HTML report at `html/index.html`.

## Related documentation

- [Geometry primitives](./geometry/index.md)
- [Spatial Types 1.x implementation coverage](../../spatial-types/v1/instantiable-spatial-types.md)
- [Upgrade to ⚛️ Spatial Core 2.x](../v2/upgrade-to-v2.md)
- [Library roadmap](../index.md)
