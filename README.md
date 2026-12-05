# Manael Website

Source of [manael.org](https://manael.org/), the website of [Manael](https://github.com/manaelproxy/manael). It is a [Hugo](https://gohugo.io/) site using the [Docsy](https://www.docsy.dev/) theme, published in English and Japanese, together with a Cloudflare Worker that serves the `manael.org/x/manael` and `manael.org/x/image` Go vanity import paths.

## Development

Building needs Hugo, Go (for Hugo Modules), Node.js, and pnpm. The devcontainer provides them. Dart Sass, which Hugo needs to compile Docsy's styles, comes from the `sass-embedded` package that `pnpm install` installs; run Hugo through `pnpm build` or `pnpm dev`, which put it on `PATH`.

```console
pnpm install
pnpm build   # build the site into public/
pnpm test    # test the Worker and scripts
```

The site's search box reads an Algolia DocSearch index, which the DocSearch workflow rebuilds from the built pages on each push to `main`. To count the records it would send, page by page, without sending them (after `pnpm build`):

```console
pnpm docsearch --dry-run
```

To serve the site and the Worker locally:

```console
pnpm exec wrangler dev
```

## License

[MIT](LICENSE)
