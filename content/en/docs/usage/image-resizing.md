---
title: Image Resizing
weight: 40
---

Manael can resize images on-the-fly using the `w`, `h`, and `fit` query parameters.

## Enabling resizing {#enabling}

Image resizing is disabled by default and must be explicitly opted in by setting the `MANAEL_ENABLE_RESIZE` environment variable to `true`:

```console
MANAEL_ENABLE_RESIZE=true manael -http=:8080 -upstream_url=http://localhost:9000
```

When `MANAEL_ENABLE_RESIZE` is not set to `true`, Manael ignores the `w`, `h`, and `fit` query parameters, forwards them to the upstream server as they are, and converts the image at its original dimensions. When resizing is enabled, Manael removes these parameters before forwarding the request upstream.

## Usage {#usage}

When resizing is enabled, append `w` and/or `h` query parameters to the image URL to specify the target dimensions:

```console
curl -s -o /dev/null -D - -H "Accept: image/webp" "http://localhost:8080/image.jpg?w=800&h=600"
```

Use a `GET` request as above: Manael does not convert or resize the response to a `HEAD` request, which is what `curl -I` sends.

| Parameter | Description                                                              |
| --------- | ------------------------------------------------------------------------ |
| `w`       | Target width in pixels (positive integer).                               |
| `h`       | Target height in pixels (positive integer).                              |
| `fit`     | Resize mode: `cover`, `contain`, or `scale-down`. Defaults to `contain`. |

A `w` or `h` that is not a positive integer, or an unknown `fit` value, is rejected with a `400 Bad Request` response.

### Resizing happens together with conversion {#resizing-and-conversion}

Manael resizes an image only while it converts it to WebP or AVIF. A response that Manael does not convert, for example because the client's `Accept` header includes neither format or because the image is animated, is returned at its original dimensions. See [Format Conversion](../format-conversion/#conversion-conditions) for the full list of conditions.

## Aspect ratio {#aspect-ratio}

Manael preserves the aspect ratio of the original image when only one dimension is specified.

- **Width only (`?w=300`):** The image is scaled so that its width equals 300 px. The height is adjusted automatically to maintain the original aspect ratio. With the default `fit`, an image narrower than 300 px is enlarged; `fit=scale-down` prevents that.
- **Height only (`?h=300`):** The image is scaled so that its height equals 300 px. The width is adjusted automatically to maintain the original aspect ratio. With the default `fit`, an image shorter than 300 px is enlarged; `fit=scale-down` prevents that.
- **Both dimensions (`?w=300&h=300`):** The behavior is controlled by the `fit` parameter:
    - `contain` (default): The image is scaled to fit within the target box while preserving the aspect ratio. One side of the result may be shorter than requested, and an image smaller than the box is enlarged.
    - `cover`: The image is scaled and cropped to fill the entire target box while preserving the aspect ratio.
    - `scale-down`: Like `contain`, but the image is never enlarged beyond its original dimensions.

## Security limits {#security-limits}

To prevent excessive resource usage, you can restrict the dimensions that clients may request.

### Maximum dimensions

Set `MANAEL_MAX_RESIZE_WIDTH` and `MANAEL_MAX_RESIZE_HEIGHT` to cap the values accepted for `w` and `h`. Requests that exceed the configured limit are rejected with a `400 Bad Request` response.

```console
MANAEL_ENABLE_RESIZE=true \
MANAEL_MAX_RESIZE_WIDTH=2048 \
MANAEL_MAX_RESIZE_HEIGHT=2048 \
manael -http=:8080 -upstream_url=http://localhost:9000
```

### Allowed dimension lists

For stricter control, `MANAEL_ALLOWED_WIDTHS` and `MANAEL_ALLOWED_HEIGHTS` accept a comma-separated list of permitted pixel values. When set, only the listed values are accepted for the corresponding parameter; any other value results in a `400 Bad Request` response.

```console
MANAEL_ENABLE_RESIZE=true \
MANAEL_ALLOWED_WIDTHS=320,640,1280 \
MANAEL_ALLOWED_HEIGHTS=240,480,720 \
manael -http=:8080 -upstream_url=http://localhost:9000
```

> **Note:** Image resizing is a CPU- and memory-intensive operation. Enable it only when needed and always configure dimension limits in production environments.
