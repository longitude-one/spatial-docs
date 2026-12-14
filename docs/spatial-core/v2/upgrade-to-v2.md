---
title: Upgrade to ⚛️ Spatial Core 2.x
description: Update PHP requirements, Composer dependencies and public namespace references when migrating from Spatial Core 1.x to 2.x.
sidebar_label: Upgrade from 1.x
sidebar_position: 3
---

⚛️ Spatial Core 2.0.0 changes the PHP requirement and the public namespace. The package name remains `longitude-one/spatial-core`.
The enum cases and methods, diagnostic formatting and range exception behavior are the same as in 1.4.0.

| Requirement | 1.4.0 | 2.0.0 |
| --- | --- | --- |
| Composer PHP constraint | `^8.3` | `^8.4` |
| PHP extension | `mbstring` | `mbstring` |
| Public namespace prefix | `LongitudeOne\Core` | `LongitudeOne\SpatialCore` |

## Update the application

1. Run the application and its CI on PHP 8.4 or later in the PHP 8 series, with `mbstring` enabled.
2. Run `composer why longitude-one/spatial-core` to identify packages that depend on ⚛️ Spatial Core.
   Update each direct dependency to a compatible release if it still requires Core 1.x.
   Keep [⚛️ Spatial Core 1.x](../v1/index.md) while any installed package requires it.
3. Run `composer require 'longitude-one/spatial-core:^2.0.0'` if your application requires Core directly.
4. Update imports and fully qualified names, including exception types in `catch` clauses. Run the application’s tests with the resolved dependency set.

For example, replace `use LongitudeOne\Core\Enum\GeometryTypeEnum;` with the import below.
The call to `wkbCode()`, available since 1.4.0, stays the same.

```php
use LongitudeOne\SpatialCore\Enum\GeometryTypeEnum;

assert(1 === GeometryTypeEnum::POINT->wkbCode());
```

See the [2.0.0 release notes](https://github.com/longitude-one/spatial-core/releases/tag/2.0.0)
and the [⚛️ Spatial Core 2.x overview](./index.md).
