---
title: Geometry type capabilities v2
description: Spatial Core v2, GeometryTypeEnum classification, instantiability, component types and the boundary with concrete classes and serialization.
sidebar_label: Check geometry type support
sidebar_position: 2
---

⚛️ Spatial Core classifies geometry types for other LongitudeOne libraries.
A recognized enum case, an instantiable model type, a concrete PHP class and
a representation supported by a decoder are separate capabilities.

## Classification is separate from implementation

| Question | Owning capability |
| --- | --- |
| Which geometry types can callers identify? | `GeometryTypeEnum` cases |
| Is the model type instantiable? | `GeometryTypeEnum::isInstantiable()` |
| Is a concrete spatial value implemented? | [Spatial Types 1.x implementation status](../../../spatial-types/v1/instantiable-spatial-types.md#geometrytypeenum-implementation-status) |
| Can a representation be read or written? | The selected [decoder](../../../spatial-decoder/index.md) or [encoder](../../../spatial-encoder/index.md) strategy |

Consider `MULTICURVE`. ⚛️ Spatial Core recognizes it as a case of `GeometryTypeEnum`, and `GeometryTypeEnum::MULTICURVE->isInstantiable()` returns `true`.
That answers a question about the geometry model. The Spatial Types 1.x catalogue lists MultiCurve among the types without a concrete PHP implementation.
To decide whether you can read or write one in WKT, check the WKT strategy of the decoder or encoder you use.

The Spatial Types 1.x page describes that library’s class inventory.
Check the dependency constraints of your chosen Spatial Types release before combining it with ⚛️ Spatial Core 2.x.

## GeometryTypeEnum

`GeometryTypeEnum` identifies geometry types and exposes their homogeneous component and topological
dimension. Its `isInstantiable()` method returns `false` for `GEOMETRY`, `CURVE`, `SOLID`, and `SURFACE`,
and `true` for every other case, including `MULTICURVE` and `MULTISURFACE`.

The enum includes eight types drawn from ISO/IEC DIS 13249-3, fifth-edition ballot text N2593 (2015-01-25),
clauses 4.2.7–4.2.12, 4.2.20, 4.2.22, 7.4.1–7.9.1, 8.7.1, and 9.2.1. These are the classifications returned by the enum.

| Geometry type | Topological dimension | `componentType()` |
| --- | --- | --- |
| `BREPSOLID` | `VOLUME` | `null` |
| `COMPOUNDSURFACE` | `SURFACE` | `null` |
| `CIRCLE`, `GEODESICSTRING` | `CURVE` | `POINT` |
| `CLOTHOID`, `ELLIPTICALCURVE`, `NURBSCURVE`, `SPIRALCURVE` | `CURVE` | `null` |

All eight return `true` from `isInstantiable()` and `false` from both `isMulti()` and `isCollection()`.
Use the implementation status of the concrete types and the selected serializer to check which are available to your application.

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

The mapping follows ISO/IEC CD 13249-3:201x(E), clause 5.1.58, Table 15,
with the Simple Features base codes described in OGC 06-103r4, clause 8.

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
