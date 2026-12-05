# Manael Website

Source of [manael.org](https://manael.org/), the website of [Manael](https://github.com/manaelproxy/manael). It is a [Hugo](https://gohugo.io/) site using the [Docsy](https://www.docsy.dev/) theme, published in English and Japanese, together with a Cloudflare Worker that serves the `manael.org/x/manael` and `manael.org/x/image` Go vanity import paths.

## Development

Building needs Hugo (extended edition), Go (for Hugo Modules), Node.js, and pnpm. The devcontainer provides them.

```console
pnpm install
pnpm build   # build the site into public/
pnpm test    # test the Worker
```

To serve the site and the Worker locally:

```console
pnpm exec wrangler dev
```

## License

[MIT](LICENSE)
