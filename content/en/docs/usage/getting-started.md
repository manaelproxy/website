---
title: Getting Started
weight: 10
---

Start Manael by specifying the address to listen on and the upstream server URL:

```console
manael -http=:8080 -upstream_url=http://localhost:9000
```

| Flag            | Default                                                        | Description                       |
| --------------- | -------------------------------------------------------------- | --------------------------------- |
| `-http`         | `:8080`, or `:<PORT>` when `PORT` is set                       | Address to listen on.             |
| `-upstream_url` | The value of `MANAEL_UPSTREAM_URL`, or `http://localhost:9000` | URL of the upstream image server. |

After startup, Manael listens on the configured address and proxies every request to the upstream server, converting images on the way. The request path and query string are appended to the upstream URL, so with the command above a request for `http://localhost:8080/photos/cat.jpg` is fetched from `http://localhost:9000/photos/cat.jpg`.

To check that conversion works, request an image with an `Accept` header that includes `image/webp`:

```console
curl -s -o /dev/null -D - -H "Accept: image/webp" http://localhost:8080/photos/cat.jpg
```

The response headers include `Content-Type: image/webp` when the image was converted. See [Format Conversion](../format-conversion/) for the rules that decide when Manael converts an image, and [Configuration](../configuration/) for the environment variables that turn on AVIF, resizing, and the other features.
