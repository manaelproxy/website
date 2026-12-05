---
title: FAQ
weight: 90
---

## Why doesn't Manael convert PNGs to AVIF? {#png-avif}

AVIF encoding for PNGs is intentionally disabled to prioritize compatibility, encoding speed, and alpha channel handling. PNGs will still be converted to WebP when the client supports it.

See the [Supported Formats]({{< relref "supported-formats" >}}) page for more details on the conversion table.

## Can I use an Amazon S3 bucket URL as the `-upstream_url`? {#s3-upstream}

Yes, as long as Manael can read the objects without signing its requests: the bucket must allow anonymous reads, either publicly or through a bucket policy that admits the network Manael runs in. Manael does not sign requests to the upstream server, so a bucket that requires AWS credentials cannot be used directly.

## Does Manael cache the converted images? {#caching}

No. Manael acts purely as a stateless processing proxy. Please use a CDN in front of Manael for caching.

## Why does `curl -I` show the original format? {#curl-head}

`curl -I` sends a `HEAD` request, and Manael converts only `GET` requests. Use `curl -s -o /dev/null -D -` (or `curl -sI -X GET`) to see the headers of a converted response. See [Format Conversion]({{< relref "format-conversion#conversion-conditions" >}}) for every condition that has to hold for a conversion.

## Why is my image not resized? {#not-resized}

Check that `MANAEL_ENABLE_RESIZE=true` is set and that the request is one Manael converts: a `GET` request whose `Accept` header includes `image/webp` or `image/avif`, for a JPEG, PNG, or static GIF image. Manael resizes only while it converts, so a client that accepts neither WebP nor AVIF receives the image at its original size. See [Image Resizing]({{< relref "image-resizing#resizing-and-conversion" >}}).
