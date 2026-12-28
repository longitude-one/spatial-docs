---
title: 🧩 Geo Parser 5.x
description: Installation, usage, return values and exceptions for LongitudeOne 🧩 Geo Parser 5.x.
sidebar_label: Overview
pagination_label: 🧩 Geo Parser 5.x
sidebar_position: 1
---
🧩 Geo Parser converts a coordinate typed by a person, such as `40:26:46 N`, into decimal degrees.
This guide describes **5.0.0**. Use it when your application depends on version 5.
It does not read WKT, WKB or GeoJSON, create Spatial Types geometries, assign an SRID, or transform a coordinate reference system.

## Installation

```bash
composer require longitude-one/geo-parser:^5.0.0
```

PHP **8.4 or later within PHP 8.x** is required. Composer installs Doctrine Lexer `^3.0.2`
and Spatial Core `^2.0.1` automatically. These are runtime requirements, not development-tool requirements.

## Your first conversion

Save this as `example.php` beside `composer.json`, then run `php example.php`:

```php
<?php
require __DIR__ . '/vendor/autoload.php';

use LongitudeOne\GeoParser\Parser;

$value = (new Parser())->parse('40:26:46 N');
printf("%.6f\n", $value); // 40.446111
```

Degrees, minutes and seconds describe one angle: 40 + 26/60 + 46/3600 degrees.
North and east are positive; south and west are negative.
The formatted output rounds for display; it does not change the stored value.

## Usage

The parser supports two usage patterns. Pass the value to parse to the constructor, then call `parse()` on the
resulting `Parser` object:

```php
use LongitudeOne\GeoParser\Parser;

$input  = '79°56′55″W, 40°26′46″N';

$parser = new Parser($input);

$value = $parser->parse(); // [-79.948611111111, 40.446111111111]
```

When parsing many values, reuse a single `Parser` instance:

```php
use LongitudeOne\GeoParser\Parser;

$input1 = '56.242 E';
$input2 = '40:26:46 S';

$parser = new Parser();

$value1 = $parser->parse($input1); //56.242
$value2 = $parser->parse($input2); //-40.446111111111
```

### Typed coordinates

Use `parseAsCoordinates()` when the parsed value should retain its coordinate structure. It returns a `Coordinate` for a single value and a `Point` for a pair.
An axis is set only when the input contains a cardinal direction; otherwise `getAxis()` returns `null`.

```php
use LongitudeOne\SpatialCore\Enum\AxisEnum;
use LongitudeOne\GeoParser\Coordinate;
use LongitudeOne\GeoParser\Parser;
use LongitudeOne\GeoParser\Point;

$coordinate = (new Parser('40°26\'46"N'))->parseAsCoordinates();

assert($coordinate instanceof Coordinate);
assert(40.44611111111111 === $coordinate->getValue());
assert(AxisEnum::LATITUDE === $coordinate->getAxis());

$point = (new Parser('79°56\'55"W, 40°26\'46"N'))->parseAsCoordinates();

assert($point instanceof Point);
assert(-79.94861111111111 === $point->getFirst()->getValue());
assert(AxisEnum::LONGITUDE === $point->getFirst()->getAxis());
assert(AxisEnum::LATITUDE === $point->getSecond()->getAxis());
```

For example, `(new Parser('40, 79'))->parseAsCoordinates()` returns a `Point` whose two coordinates both have a `null` axis.

## Coordinate order and responsibilities

The parser preserves input order. `40N, 79W` produces `[40, -79]`, while
`79W, 40N` produces `[-79, 40]`. Neither result is automatically reordered for a database or map API.

![The first input coordinate remains first in the parsed pair.](../../assets/images/geo-parser-coordinate-order.svg)

Without cardinal directions, `40, 79` supplies no axis information. Decide the order in your input form,
then explicitly map the values to the destination API. A GeoParser `Point` is a pair of parsed coordinates,
not a Spatial Types geometry. It carries no SRID, altitude (Z), or measure (M).

## Supported Formats

Both single values and coordinate pairs are supported. The following examples illustrate the supported formats; they
are not exhaustive.

A numeric sign may accompany a cardinal direction when both agree: `+40N`, `+75E`, `-40S`, and `-75W`
are accepted. The direction is applied once (`-75W` returns `-75`); conflicting combinations such as `-40N`
or `+75W` throw `UnexpectedValueException`. This also applies to DDM/DMS formats and coordinate pairs,
for both parsing methods. These examples describe the verified 5.0.0 behavior.

1. Simple single-signed values

   - 40
   - -40
   - -8.543
   - +132
   - +77.2

2. Simple single signed values with degree symbol

   - 40°
   - -40°
   - -5.234°
   - +43°
   - +38.43°

3. Single unsigned values with or without degree symbol, and cardinal direction

   - 40° N
   - 40 S
   - 56.242 E

4. Single values of signed integer degrees with degree symbol, and decimal minutes with apostrophe

   - 40° 26.222'
   - -65° 32.22'
   - +165° 52.22'

5. Single values of unsigned integer degrees with degree symbol, decimal minutes with apostrophe, and cardinal direction

   - 40° 26.222' E
   - 65° 32.22' S

6. Single values of signed integer degrees with degree symbol, integer minutes with apostrophe, and optional integer or decimal seconds with quote

   - 40° 26' 46"
   - -79° 58' 56"
   - 93° 19' 25.8"
   - +120° 19' 25.8"

7. Single values of signed integer degrees with colon symbol, integer minutes, and optional colon and integer or decimal seconds

   - +40:26:46
   - -79:58:56
   - 93:19:25.8

8. Single values of unsigned integer degrees with degree symbol, integer minutes with apostrophe, optional integer or decimal seconds with quote, and cardinal direction

   - 40° 26' 46" S
   - 99° 58' 56" W
   - 44° 58' 53.9" N

9. Single values of unsigned integer degrees with a colon, integer minutes, optional integer or decimal seconds, and a cardinal direction

   - 40:26:46 S
   - 99:58:56 W
   - 44:58:53.9 N

10. Two of any one format separated by whitespace

11. Two of any one format separated by a comma

## Return

The parser returns an integer or float for a single value, or an array containing a coordinate pair.

String inputs are tokenized and parsed as geographic coordinates. Native integer and float inputs are returned unchanged,
including their type, without passing through the lexer or geographic range validation.

Calling either parsing method without a new value reuses the last input. Passing `null` does not clear it.
Calling a fresh parser without any input throws `InvalidArgumentException`.

## Validation and common mistakes

| Input | Result or problem |
| --- | --- |
| `100N` | `RangeException`: latitude exceeds 90 degrees |
| `181E` | `RangeException`: longitude exceeds 180 degrees |
| `+75W` | `UnexpectedValueException`: sign conflicts with west |
| `40N, 79N` | `UnexpectedValueException`: the second axis must differ |
| `40,79` | Two coordinates, not the decimal number 40.79 |
| Native integer `1000` | Returned unchanged; no geographic validation |

Use a decimal point for fractions. Cardinal directions enable axis-specific range checks.
Without an axis, successful parsing does not prove that a value is a valid latitude.
Native numbers passed to `parseAsCoordinates()` become axis-free `Coordinate` objects without range validation.
Application code remains responsible for required axes, destination coordinate order and business constraints.

## Exceptions

Untrusted values in exception messages are formatted by ⚛️ Spatial Core’s `DiagnosticValueFormatter`:
control characters and invalid UTF-8 bytes are escaped, and each value is limited to 2,048 characters.

Library exceptions thrown by the `Lexer` and `Parser` implement the
`LongitudeOne\GeoParser\Exception\ExceptionInterface` interface:

```php
use LongitudeOne\GeoParser\Exception\ExceptionInterface;
use LongitudeOne\GeoParser\Parser;

try {
    $value = (new Parser('100N'))->parse();
} catch (ExceptionInterface $exception) {
    // Handle a library parsing exception.
}
```

## Upgrading from version 4

1. Upgrade the application runtime to PHP 8.4 or later within PHP 8.x.
2. Require `longitude-one/geo-parser:^5.0.0`; resolve any dependencies still requiring Spatial Core 1.x.
3. Replace `LongitudeOne\Core\Enum\AxisEnum` imports and type declarations with `LongitudeOne\SpatialCore\Enum\AxisEnum`.
4. Run your application's tests, especially code that reads or constructs typed coordinates.

The `Parser`, `Coordinate` and `Point` namespaces stay under `LongitudeOne\GeoParser`.
The parsing methods and coordinate order remain the same.

## Compatibility policy

Version 5 preserves the public APIs of `Lexer`, `Parser`, `Coordinate` and `Point` across minor and patch releases.
For typed results, this includes constructors, accessors and accepted/returned types.
Classes under `LongitudeOne\GeoParser\Internal` remain implementation details.

## Related documentation

- [Choose a version and view support dates](../index.md)
- [Version 4 guide](../v4/index.md)
- [Version 5.0.0 source](https://github.com/longitude-one/geo-parser/tree/5.0.0)
