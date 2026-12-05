---
title: Supported Formats
weight: 20
---

This page describes the image formats that Manael can accept as input and the output formats it produces.

Manael identifies the input format from the `Content-Type` header of the upstream response, not from the file extension. Responses of any other type, including images that are already WebP or AVIF, are passed through unchanged.

## Conversion table {#conversion-table}

| Input format | Output format                | Notes                                            |
| ------------ | ---------------------------- | ------------------------------------------------ |
| JPEG         | WebP / AVIF (if enabled)     |                                                  |
| PNG          | WebP                         | AVIF output is intentionally disabled for PNG    |
| APNG         | Pass-through (original APNG) | Conversion is skipped to preserve animation data |
| Animated GIF | Pass-through (original GIF)  | Conversion is skipped to preserve animation data |
| Static GIF   | WebP                         | AVIF output is intentionally disabled for GIF    |

## Notes {#notes}

### AVIF for JPEG only {#avif-jpeg-only}

AVIF conversion is supported for JPEG source images only. PNG and GIF images are intentionally excluded from AVIF conversion to preserve transparency and maintain broad compatibility. They are still converted to WebP when the client supports it.

### Pass-through for animated formats {#pass-through-animated}

Manael automatically detects animated images — both Animated PNG (APNG) and Animated GIF — and returns them to the client unchanged. This behavior prevents losing animation data that would occur if an animated image were converted to a single static frame in WebP or AVIF. The original file is returned regardless of the `Accept` header sent by the client.
