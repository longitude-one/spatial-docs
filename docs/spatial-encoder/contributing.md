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

![Prepare a release commit, pass the integration gate and verify the tag, land the exact commit on main, then publish the tag and release.](../assets/diagrams/spatial-encoder-release-gate.svg)

Install Git, Node.js, `commit-and-tag-version`, PHP 8.4 or newer with `pdo_mysql`, Composer, and Docker with Buildx. You need network access and release permissions.

1. **Prepare the candidate.** In a clean checkout based on current `main`, set `version` to the intended release version. Preview the changes, then prepare the commit.
   [Release commands](https://github.com/longitude-one/spatial-encoder/blob/main/CONTRIBUTING.md#before-committing)

   ```bash
   commit-and-tag-version --config quality/commit-and-tag-version/.versionrc.cjs --release-as "$version" --skip.tag --dry-run
   commit-and-tag-version --config quality/commit-and-tag-version/.versionrc.cjs --release-as "$version" --skip.tag
   candidate_repository="$PWD"
   candidate_sha=$(git rev-parse HEAD)
   ```

2. **Check the candidate.** To test without tagging or publishing, run the command below from a checkout of the integration suite's current `main`. Set `report_file` to an
   absolute path for the JSON report. The integration gate tests the exact local commit with Decoder's highest published v1 version on Packagist, including prereleases.
   [Integration campaign guide](https://github.com/longitude-one/spatial-integration-tests/blob/main/docs/integration-campaigns.md#release-candidates)

   ```bash
   php campaigns/release.php "$candidate_repository" "$candidate_sha" "$version" "$report_file"
   ```

3. **Create and verify the tag.** Back in the unchanged library checkout, run `node quality/commit-and-tag-version/tag-release.cjs`. It reruns the gate and creates an
   annotated local tag only after success. Open the JSON report under `build/release/`. Check for `success`, the candidate version and SHA, and the versions and SHAs
   Composer resolved for both libraries. Check that `git rev-parse "refs/tags/$version^{commit}"` prints `$candidate_sha`. Stop if the run fails, is interrupted, or
   has no successful report. Revalidate any new candidate commit.

4. **Land the candidate and publish.** On protected `main`, open a release preparation PR, wait for required CI and independent review, then use a merge commit to
   preserve the tested SHA. Fetch `origin/main` and check that `git merge-base --is-ancestor "$candidate_sha" origin/main` succeeds. Push only the release tag with
   `git push origin "refs/tags/$version"`, then publish a GitHub release for that tag. Mark release candidates as prereleases.

### When both libraries change together

The MariaDB rollout started with Encoder. Either library can go first if its candidate passes with the other library's currently published version.

1. On the [integration PR branch](https://github.com/longitude-one/spatial-integration-tests/pull/14), validate the new tests with both `dev-main` revisions.
   Keep the PR open so the release gate can still use the existing suite from `main` with the older published counterpart.
2. Publish [Encoder 1.0.0-RC.2](https://github.com/longitude-one/spatial-encoder/releases/tag/1.0.0-RC.2) first. Wait until
   [Composer's Packagist metadata](https://repo.packagist.org/p2/longitude-one/spatial-encoder.json) lists that version with the expected `source.reference` SHA.
3. Validate and publish [Decoder 1.0.0-RC.1](https://github.com/longitude-one/spatial-decoder/releases/tag/1.0.0-RC.1). Check that its report used the newly published Encoder.
4. Once both releases appear on Packagist, merge the integration PR. On its GitHub **Actions → Integration campaigns** page, run `weekly` on `main` with
   **Run tests even when inputs match the last success** enabled. Verify success and both published versions and SHAs in the `campaign-weekly` report.
   [Completed MariaDB weekly run](https://github.com/longitude-one/spatial-integration-tests/actions/runs/48403357916)
