---
title: Production Guide
weight: 40
---

This guide covers best practices for running Manael safely and efficiently in production environments.

## Caching and CDN {#caching-and-cdn}

Manael is a stateless proxy and does not cache converted images internally. In production, place a CDN or caching layer in front of Manael to avoid redundant conversions and to reduce load on your origin server.

### The `Vary: Accept` header {#vary-accept-header}

Manael automatically includes the `Vary: Accept` header in every response. This header instructs CDNs and intermediate caches to store separate copies of the same URL for each unique `Accept` header value. Without this, a CDN might serve a cached WebP image to a client that only supports JPEG, or vice versa.

```http
HTTP/1.1 200 OK
Content-Type: image/webp
Vary: Accept
```

For a single image URL, a correctly configured CDN will maintain distinct cache entries for:

- Clients that accept `image/avif` (served as AVIF when enabled)
- Clients that accept `image/webp` (served as WebP)
- All other clients (served in the original format)

### Query parameters in the cache key {#cache-key}

Manael reads the `q` query parameter, and the `w`, `h`, and `fit` query parameters when resizing is enabled, and removes them before forwarding the request upstream. Make sure your CDN includes these parameters in its cache key; otherwise it serves one cached variant for every size and quality requested for the same path.

### CDN configuration {#cdn-configuration}

CDNs differ in how they handle `Vary: Accept`. Verify the following for your CDN:

| CDN               | Action required                                                                                                                                                                                                                                                                                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Cloudflare        | Cloudflare does not cache separate variants for `Vary: Accept` by default. Enable [Vary for Images](https://developers.cloudflare.com/cache/advanced-configuration/vary-for-images/) for the image extensions Manael serves, or a Cache Rule whose Vary setting normalizes `Accept`. Do not enable **Polish** on the same hostname, because it re-encodes images itself. |
| Fastly            | Respects `Vary` by default. Consider normalizing the `Accept` request header (for example to `image/avif`, `image/webp`, or empty) so that the cache does not split into one entry per browser.                                                                                                                                                                          |
| Amazon CloudFront | CloudFront does not vary its cache on `Vary: Accept` alone. Create a **cache policy** that includes the `Accept` header and the query strings Manael reads in the cache key.                                                                                                                                                                                             |
| Google Cloud CDN  | Honors `Vary: Accept` without additional configuration. The default cache mode, `CACHE_ALL_STATIC`, caches image responses.                                                                                                                                                                                                                                              |

Always test your CDN configuration by requesting the same URL with different `Accept` headers and confirming that each variant is cached independently.

## Security {#security}

### Upstream locking {#upstream-locking}

Manael locks the upstream target at startup using the `-upstream_url` flag (or the `MANAEL_UPSTREAM_URL` environment variable). All incoming requests are proxied exclusively to that single upstream origin. It is not possible to redirect Manael to a different host at request time.

This design prevents Manael from being exploited as an open proxy. Attackers cannot craft requests that cause Manael to fetch arbitrary URLs from internal networks or third-party services, which eliminates the class of vulnerabilities known as Server-Side Request Forgery (SSRF).

**Recommendations:**

- Point `-upstream_url` at an origin that serves only the images you want to expose, such as a dedicated bucket or a path prefix, rather than a host that also serves other content. A path in the upstream URL is prepended to every request path.
- Run Manael in a network environment where outbound traffic is restricted to the upstream origin only, using firewall rules or a service mesh egress policy.

## Resource tuning {#resource-tuning}

Image conversion—especially AVIF encoding—is CPU- and memory-intensive. Without appropriate resource limits, a single Manael instance can exhaust node resources and affect other workloads running on the same host.

### Kubernetes {#kubernetes}

Always set resource `requests` and `limits` in your `Deployment` manifest:

```yaml
resources:
    requests:
        cpu: "250m"
        memory: "256Mi"
    limits:
        cpu: "1000m"
        memory: "1Gi"
```

Increase the memory limit to `2Gi` when AVIF conversion (`MANAEL_ENABLE_AVIF=true`) is enabled under sustained traffic. Prefer horizontal scaling (increasing `replicas`) over increasing per-pod limits.

### Amazon ECS {#amazon-ecs}

Set `cpu` and `memory` in your task definition:

```json
{
    "cpu": "1024",
    "memory": "1024"
}
```

`cpu` is expressed in CPU units (1024 = 1 vCPU) and `memory` in MiB. For AVIF workloads, a value of `2048` MiB or higher is recommended.

### Maximum image size {#maximum-image-size}

Manael converts only upstream responses no larger than the size, in bytes, set by the `MANAEL_MAX_IMAGE_SIZE` environment variable (default: `20971520`, 20 MiB). Larger responses are not rejected: they are passed through unchanged, in their original format and size. Lowering this value reduces peak memory usage per conversion and limits the impact of unexpectedly large images from the upstream origin.

```console
MANAEL_MAX_IMAGE_SIZE=10485760 manael -http=:8080 -upstream_url=https://storage.example.com
```

## Health checks and monitoring {#monitoring}

### Health check endpoint {#health-check}

Manael answers `GET /_health` with `200 OK` and the body `OK` without contacting the upstream server. Use it for load balancer health checks and for Kubernetes liveness and readiness probes. Because Manael handles this path itself, an upstream path `/_health` cannot be reached through Manael.

### Metrics {#metrics}

Set `MANAEL_METRICS_PORT` to serve Prometheus metrics, collected through OpenTelemetry, at `/metrics` on a separate port:

```console
MANAEL_METRICS_PORT=9090 manael -http=:8080 -upstream_url=https://storage.example.com
```

The metrics server listens on all interfaces. Keep the port reachable only from your monitoring system.

### Logs {#logs}

Manael writes its own messages as JSON lines and an access log in the Combined Log Format, both to standard output.

### Graceful shutdown {#graceful-shutdown}

On `SIGTERM` or `SIGINT`, Manael stops accepting new connections and waits up to 5 seconds for in-flight requests to finish before it exits.
