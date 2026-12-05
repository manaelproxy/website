# Manael Website Agent Guide

Repository-specific conventions for agents working on the source of [manael.org](https://manael.org/). This file is the source of truth for implementation and review. Claude Code reads it directly, as other coding agents do, so every line here is loaded in every session; keep it to norms and the reasons behind them. Do not add a `CLAUDE.md` or `CLAUDE.local.md`: while either exists, Claude Code reads that file instead of this one.

## Output language

Respond to the user in the language they wrote in, even though this guide and the rest of this repository's documentation are written in English. A Japanese message is answered in Japanese, an English one in English.

Judge the language from the user's own prose, not from what the prompt quotes: a log line, an error message, or a snippet of code pasted into an English question does not make the question Japanese. Respond in **English** when no user prose has settled the language, such as a run started from CI or a scheduled run.

Code, identifiers, commit messages, and quoted technical terms stay as-is in either direction; only the explanations, summaries, and questions to the user follow the user's language.

## Documentation and GitHub: English

Every Markdown document this repository owns outside `content/` (`README.md`, this file) is written in English. There are no translated copies, because a translation nothing checks drifts from its original.

`content/ja/` is the exception: it is the Japanese locale of the site, not a translation of a repository document. Every page exists in both `content/en/` and `content/ja/`, and a change to one comes with the matching change to the other.

What is filed on GitHub is English too: Issue titles and bodies, pull request titles and bodies, and commit messages, whatever language the session is held in. They outlive the session and are read by contributors who never saw it.

## Accuracy against Manael

The documentation describes [manaelproxy/manael](https://github.com/manaelproxy/manael). Flags, environment variables, defaults, and behaviour written here must match `cmd/manael` and the root package there; check the code of the release being documented rather than recalling it.

## Issue references in documentation and code comments

Long-lived documentation and code comments state the rule or decision and the reason for it, and do not cite the Issue it came out of; provenance belongs in the commit message and the pull request body (`Closes #NNN`). A reference to an **open** Issue describing something not done yet may stay, like a TODO, and is removed when that Issue closes.

Commits before this repository was split back out of manaelproxy/manael refer to that repository's pull requests as `manaelproxy/manael#NNN`; a bare `#NNN` in an older commit refers to this repository.

## Git commits and pull requests

- Commit subjects follow [Conventional Commits](https://www.conventionalcommits.org/); `commitlint` checks them in the `commit-msg` hook.
- Disclose AI assistance with a single trailer in the form `Assisted-by: <tool>:<model>`, for example `Assisted-by: Claude Code:claude-opus-5-5`. Do not add `Co-Authored-By:` lines for an agent, or a "Generated with" footer to a pull request; `.claude/settings.json` turns Claude Code's own attribution off for this reason.
- Fill in the pull request template (Description / Related Issue / Checklist) and link the Issue the pull request closes. The issue and pull request templates, `FUNDING.yml`, and the code of conduct are shared across the organization from [manaelproxy/.github](https://github.com/manaelproxy/.github); this repository does not keep its own copies, because GitHub uses a repository's own file in place of the shared one.
- Pull requests are squash-merged and the merge commit message is the pull request body, so the per-commit trailers do not survive the merge. End the body with the same `Assisted-by:` trailer as its last paragraph.
- Commit or push only when asked, and branch off `main` first.

### Verification before a push

Run the checks for what changed, from the repository root, and do not describe an unrun command as passing.

| Changed area                          | Command                                    |
| ------------------------------------- | ------------------------------------------ |
| Site content, layouts, Hugo config    | `pnpm build`                               |
| Worker (`src/`), scripts (`scripts/`) | `pnpm test`                                |
| Markdown, JSON, YAML, TypeScript      | `pnpm format-check` (`pnpm format` to fix) |

## Build requirements

The site is built with [Hugo](https://gohugo.io/) and the [Docsy](https://www.docsy.dev/) theme, which Hugo fetches as a Hugo Module through Go; building needs Hugo, Go, Node.js, and pnpm. The devcontainer installs them. Dart Sass comes from the `sass-embedded` devDependency, so Hugo finds it only when run through a pnpm script, which puts `node_modules/.bin` on `PATH`.

Workers Builds takes the Hugo version from its own `HUGO_VERSION` environment variable, not from this repository; when the Hugo version in CI and the devcontainer changes, that variable has to be changed by hand to match. The built site and the vanity import path Worker in `src/` are deployed together to Cloudflare Workers by `wrangler.toml`.
