---
title: ⚛️ Spatial Core 2.x
description: Installation, enum APIs, diagnostic formatting and development commands for LongitudeOne Spatial Core 2.x.
sidebar_label: Start here
pagination_label: ⚛️ Spatial Core 2.x
sidebar_position: 1
---

⚛️ Spatial Core 2.x supplies a common set of geometry type identifiers, coordinate layouts and geographic axis conventions.
Use them to pass the same spatial metadata between PHP libraries that read, write or validate geometry values.
Version 2 exposes these primitives through the `LongitudeOne\SpatialCore` namespace.

## Installation

```bash
composer require longitude-one/spatial-core:^2.0.0
```

## Runtime requirements

⚛️ Spatial Core 2.0.0 requires PHP `^8.4` and the `mbstring` extension. Use [⚛️ Spatial Core 1.x](../v1/index.md) on PHP 8.3.

Upgrading from 1.x? See [Upgrade to ⚛️ Spatial Core 2.x](./upgrade-to-v2.md).

## Describe an XYZM point

Imagine a marker on a route with coordinates `X = 10`, `Y = 20`, `Z = 5` and a distance along the route recorded as `M = 12`.
`XYZM` describes the four ordinates of the position. The geometry is a single point with topological dimension zero.

![One point has topological dimension 0. Its XYZM position stores three spatial ordinates and a measure.](../../assets/diagrams/spatial-core-xyzm-point.svg)

```php
use LongitudeOne\SpatialCore\Enum\CoordinateDimensionEnum;
use LongitudeOne\SpatialCore\Enum\GeometryTypeEnum;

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
use LongitudeOne\SpatialCore\Enum\AxisEnum;
use LongitudeOne\SpatialCore\Exception\RangeException;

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
use LongitudeOne\SpatialCore\Enum\CoordinateDimensionEnum;

$layout = CoordinateDimensionEnum::XYZM;

assert($layout->hasM());
assert($layout->hasZ());
assert(4 === $layout->coordinateDimension());
assert('ZM' === $layout->wktModifier());
```

`wkbCode()` returns the SQL/MM WKB dimension offset, and `tryFromWkbCode()`
resolves an exact offset back to a layout:

| Layout | WKB offset |
| --- | ---: |
| `XY` | `0` |
| `XYZ` | `1000` |
| `XYM` | `2000` |
| `XYZM` | `3000` |

```php
use LongitudeOne\SpatialCore\Enum\CoordinateDimensionEnum;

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
use LongitudeOne\SpatialCore\Enum\UnitTypeEnum;

$unitType = UnitTypeEnum::ANGULAR;

assert('ANGULAR' === $unitType->value);
```

### `CoordinateReferenceSystemKindEnum`

`CoordinateReferenceSystemKindEnum` identifies whether a spatial reference system is geographic,
projected, or geocentric. It classifies the reference system, while `SpatialModelEnum` identifies the spatial model.
See [Coordinate reference systems](../../concepts/crs.md) for how those concepts relate.

```php
use LongitudeOne\SpatialCore\Enum\CoordinateReferenceSystemKindEnum;

$kind = CoordinateReferenceSystemKindEnum::PROJECTED;

assert('PROJECTED' === $kind->value);
```

### `TopologicalDimensionEnum`

`TopologicalDimensionEnum` expresses what a geometry represents independently of its coordinate
layout. The enum represents an empty set (`-1`), a point (`0`), a curve (`1`), a surface (`2`), or a volume (`3`). It is useful when selecting
operations that apply to routes or areas, regardless of whether their coordinates include altitude or
measures: an `XYZM` point remains topologically zero-dimensional, while an `XY` curve remains
one-dimensional.

```php
use LongitudeOne\SpatialCore\Enum\TopologicalDimensionEnum;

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
use LongitudeOne\SpatialCore\Enum\ByteOrderEnum;

$byteOrder = ByteOrderEnum::LITTLE_ENDIAN;

assert(1 === $byteOrder->value);
```

### `SpatialModelEnum`

`SpatialModelEnum` distinguishes the `GEOMETRY` and `GEOGRAPHY` models.
`requiresGeographicCoordinateRanges()` returns `true` for `GEOGRAPHY` and `false` for `GEOMETRY`.
Callers perform any range checks.

```php
use LongitudeOne\SpatialCore\Enum\SpatialModelEnum;

$model = SpatialModelEnum::GEOGRAPHY;

assert($model->isGeography());
assert($model->requiresGeographicCoordinateRanges());
```

## Diagnostic value formatter

`DiagnosticValueFormatter` formats a string for use in diagnostic messages.
It renders control characters, Unicode format characters, line and paragraph separators, and malformed UTF-8 bytes as visible escapes.
The result is valid UTF-8 and limited to 2,048 characters including the truncation suffix. Use the escaping required by the output format when embedding diagnostics elsewhere.

```php
use LongitudeOne\SpatialCore\Diagnostic\DiagnosticValueFormatter;

$value = "POINT(2.3522 48.8566)\n";

assert('POINT(2.3522 48.8566)\\n' === DiagnosticValueFormatter::format($value));
```

Exception factories can use the formatter while retaining their package-specific exception hierarchy:

```php
use LongitudeOne\SpatialCore\Diagnostic\DiagnosticValueFormatter;
use LongitudeOne\SpatialCore\Exception\ExceptionInterface;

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

Use PHP 8.4.1 or later in the PHP 8 series and enable `dom` and `mbstring` when working on the library.
PHPUnit sets the PHP 8.4.1 minimum for development. Applications can use the library on PHP 8.4.0.

From a source checkout of [release 2.0.0](https://github.com/longitude-one/spatial-core/tree/2.0.0), install development dependencies with `composer install`. Then run the test suite:

```bash
composer test
```

Generate the coverage reports with PCOV enabled.

```bash
composer coverage
```

The coverage outputs are written to `build/coverage/`, including `clover.xml` and an HTML report at `html/index.html`.

## Related documentation

- [Geometry primitives](./geometry/index.md)
- [Spatial Types 1.x implementation coverage](../../spatial-types/v1/instantiable-spatial-types.md)
- [Library roadmap](../index.md)
