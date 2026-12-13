---
title: Geometry type capabilities v2
description: Spatial Core v2, GeometryTypeEnum classification, instantiability, component types and the boundary with concrete classes and serialization.
---

Spatial Core classifies geometry types for other LongitudeOne libraries.
A recognized enum case, an instantiable model type, a concrete PHP class and
a representation supported by a decoder are separate capabilities.

## GeometryTypeEnum

`GeometryTypeEnum` identifies geometry types and exposes their homogeneous component and topological
dimension. Its `isInstantiable()` method returns `false` for `GEOMETRY`, `CURVE`, `SOLID`, and `SURFACE`,
and `true` for every other case, including `MULTICURVE` and `MULTISURFACE`.

The additional types `BREPSOLID`, `CIRCLE`, `CLOTHOID`, `COMPOUNDSURFACE`, `ELLIPTICALCURVE`,
`GEODESICSTRING`, `NURBSCURVE`, and `SPIRALCURVE` are instantiable. `BREPSOLID` has volume dimension,
`COMPOUNDSURFACE` has surface dimension, and the remaining types have curve dimension. None is a
multi-geometry or a geometry collection. `CIRCLE` and `GEODESICSTRING` have `POINT` components.
The other additions have no single concrete component type exposed by this enum: compound surfaces
and solid shells can use different surface subtypes, while NURBS curves use weighted control points
and knots, and the other curves use constructive parameters.

These additions follow ISO/IEC DIS 13249-3, fifth-edition ballot text N2593 dated 2015-01-25,
clauses 4.2.7–4.2.12, 4.2.20, 4.2.22, 7.4.1–7.9.1, 8.7.1, and 9.2.1. Enum membership does not imply concrete geometry classes or support for encoding or decoding these types.

```php
use LongitudeOne\SpatialCore\Enum\GeometryTypeEnum;
use LongitudeOne\SpatialCore\Enum\TopologicalDimensionEnum;

$type = GeometryTypeEnum::MULTIPOLYGON;

assert($type->isMulti());
assert($type->isInstantiable());
assert(GeometryTypeEnum::POLYGON === $type->componentType());
assert(TopologicalDimensionEnum::SURFACE === $type->topologicalDimension());
```

## WKB base codes

`wkbCode()` returns a canonical WKB geometry base code, and
`tryFromWkbCode()` resolves an exact base code to a geometry type.

| Code | Geometry type | Code | Geometry type |
| ---: | --- | ---: | --- |
| `1` | `POINT` | `2` | `LINESTRING` |
| `3` | `POLYGON` | `4` | `MULTIPOINT` |
| `5` | `MULTILINESTRING` | `6` | `MULTIPOLYGON` |
| `7` | `GEOMETRYCOLLECTION` | `8` | `CIRCULARSTRING` |
| `9` | `COMPOUNDCURVE` | `10` | `CURVEPOLYGON` |
| `11` | `MULTICURVE` | `12` | `MULTISURFACE` |
| `15` | `POLYHEDRALSURFACE` | `16` | `TIN` |
| `17` | `TRIANGLE` | | |

```php
use LongitudeOne\SpatialCore\Enum\CoordinateDimensionEnum;
use LongitudeOne\SpatialCore\Enum\GeometryTypeEnum;

assert(1 === GeometryTypeEnum::POINT->wkbCode());
assert(GeometryTypeEnum::POINT === GeometryTypeEnum::tryFromWkbCode(1));
assert(3001 === GeometryTypeEnum::POINT->wkbCode() + CoordinateDimensionEnum::XYZM->wkbCode());
assert(null === GeometryTypeEnum::tryFromWkbCode(3001));
```

`wkbCode()` returns `null` for types without a defined base code. The reverse
lookup also returns `null` for reserved codes, legacy aliases, complete
dimensioned identifiers and EWKB flags. These mappings do not imply that a
decoder or encoder supports every listed geometry type.

## Classification is separate from implementation

| Question | Owning capability |
| --- | --- |
| Which geometry types can callers identify? | `GeometryTypeEnum` cases |
| Is the model type instantiable? | `GeometryTypeEnum::isInstantiable()` |
| Is a concrete spatial value implemented? | [Spatial Types implementation status](../../../spatial-types/v1/instantiable-spatial-types.md#geometrytypeenum-implementation-status) |
| Can a representation be read or written? | The selected decoder or writer strategy |

For example, `GEOMETRY` and `SURFACE` identify non-instantiable model types.
`MULTICURVE` and `MULTISURFACE` return `true` from this enum's
`isInstantiable()` method; that result does not promise concrete classes or
standalone WKT support in another package.

## Line and ring representations

The [geometry concepts](../../../concepts/geometries.md) and
[OGC SFA reference](../../../standards/ogc/ogc-06-103r4.md) distinguish
constrained line strings from standalone representation types. A line with
two positions uses a line-string representation:

```text
LINESTRING (0 0, 10 5)
```

A ring used as a polygon boundary appears inside the polygon representation:

```text
POLYGON ((0 0, 10 0, 10 10, 0 0))
```

These examples do not introduce standalone `LINE` or `LINEARRING` decoder
support. The enum's implementation classification does not select a decoder
grammar. In particular, codes reserved by a specification and geometry types
defined by its model are different evidence; support must be checked against
the exact representation and strategy.

For the normative model, editions and representation scope, consult the
[OGC SFA reference](../../../standards/ogc/ogc-06-103r4.md) and
[SQL/MM Spatial reference](../../../standards/iso/iso-iec-13249-3.md).
