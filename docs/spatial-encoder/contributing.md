---
title: Contributing to Spatial Encoder
description: Choose where to test an Encoder change, update integration scenarios and validate an Encoder release.
sidebar_label: Contributing
---

## Choose where to test

| Change | Repository |
| --- | --- |
| Encoder behavior | [Spatial Encoder](https://github.com/longitude-one/spatial-encoder/blob/main/CONTRIBUTING.md) |
| Interoperability with Decoder | [Spatial Integration Tests](https://github.com/longitude-one/spatial-integration-tests) |

Spatial Integration Tests is a standalone Composer project for testing Encoder and Decoder v1 together. It runs in a dedicated checkout outside application
dependencies. Each library stays independent of the other, including in its own tests.

## Two round trips

![Data round trip: decode POINT (15 20), then encode the point. assertSame requires an exact data match. Object round trip: encode a point, then decode the data. assertEquals checks that the original and rebuilt objects are equal by value.](../assets/diagrams/spatial-encoder-round-trips.svg)

## Update the integration suite

Edit the scenario or refresh dependency revisions with a targeted `composer update`. Commit `composer.lock` with dependency updates so `composer install`
reproduces the tested revisions. [Run `composer test-local`](https://github.com/longitude-one/spatial-integration-tests#local-execution) and follow the
[integration contribution guide](https://github.com/longitude-one/spatial-integration-tests/blob/main/CONTRIBUTING.md) to open the PR.

| [Scheduled campaign](https://github.com/longitude-one/spatial-integration-tests/blob/main/docs/integration-campaigns.md) | Encoder and Decoder versions |
| --- | --- |
| Nightly | Their current `main` commits |
| Weekly | Their latest published v1 versions, including prereleases |

## Publish Encoder

![Prepare the release commit, pass the mandatory integration gate on that commit, verify the generated tag points to the tested commit, then push the commit and its tag.](../assets/diagrams/spatial-encoder-release-gate.svg)

The gate tests the exact Encoder candidate with Decoder's latest published v1, including prereleases. If the run fails, is interrupted or has no result,
resolve the cause and rerun before tagging. Revalidate any new candidate commit.
[Follow Encoder's release procedure](https://github.com/longitude-one/spatial-encoder/blob/main/CONTRIBUTING.md#before-committing).
