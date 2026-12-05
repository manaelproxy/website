---
title: Configuration
weight: 60
---

Manael is configured with two command-line flags and a set of environment variables.

## Command-line flags {#flags}

| Flag            | Environment variable  | Default                 | Description                                        |
| --------------- | --------------------- | ----------------------- | -------------------------------------------------- |
| `-http`         | `PORT`                | `:8080`                 | Address to listen on. `PORT` is used as `:<PORT>`. |
| `-upstream_url` | `MANAEL_UPSTREAM_URL` | `http://localhost:9000` | URL of the upstream image server.                  |

A flag takes precedence over its environment variable when both are provided.

## Environment variables {#environment-variables}

| Environment variable       | Default             | Description                                                                                                                  |
| -------------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `MANAEL_ENABLE_AVIF`       | Disabled            | Set to `true` to enable AVIF conversion for JPEG images. See [Format Conversion](../format-conversion/#converting-to-avif).  |
| `MANAEL_ENABLE_RESIZE`     | Disabled            | Set to `true` to enable resizing with the `w`, `h`, and `fit` query parameters. See [Image Resizing](../image-resizing/).    |
| `MANAEL_MAX_IMAGE_SIZE`    | `20971520` (20 MiB) | Largest upstream response, in bytes, that Manael converts. Larger responses are passed through unchanged.                    |
| `MANAEL_MAX_RESIZE_WIDTH`  | No limit            | Largest value accepted for `w`.                                                                                              |
| `MANAEL_MAX_RESIZE_HEIGHT` | No limit            | Largest value accepted for `h`.                                                                                              |
| `MANAEL_ALLOWED_WIDTHS`    | Any width           | Comma-separated list of the only values accepted for `w`.                                                                    |
| `MANAEL_ALLOWED_HEIGHTS`   | Any height          | Comma-separated list of the only values accepted for `h`.                                                                    |
| `MANAEL_DEFAULT_QUALITY`   | WebP 90, AVIF 60    | Encoding quality used when a request does not set one with `q`. See [Quality Control](../quality-control/#default-behavior). |
| `MANAEL_METRICS_PORT`      | Disabled            | Port on which to serve Prometheus metrics at `/metrics`. See [Production Guide](../../production-guide/#monitoring).         |

`MANAEL_ENABLE_AVIF` and `MANAEL_ENABLE_RESIZE` are enabled only by the exact value `true`; any other value leaves the feature disabled.

Manael refuses to start when `MANAEL_MAX_RESIZE_WIDTH`, `MANAEL_MAX_RESIZE_HEIGHT`, or `MANAEL_DEFAULT_QUALITY` is not a positive integer, or when `MANAEL_ALLOWED_WIDTHS` or `MANAEL_ALLOWED_HEIGHTS` contains anything other than positive integers, so that a typo does not silently disable a limit. A `MANAEL_DEFAULT_QUALITY` above `100` is treated as `100`. An invalid `MANAEL_MAX_IMAGE_SIZE` is ignored and the default is used.
