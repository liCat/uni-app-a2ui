# Contributing to uni-app-a2ui

Thanks for helping improve `@keliyxyz/uni-app-a2ui`. Issues, bug reports, docs fixes and pull requests are welcome.

## Development setup

```bash
cd union-app-a2ui
npm ci
npm --prefix examples/demo-app ci
npm test
npm run type-check
npm run build:demo
```

`npm run build:demo` builds H5, WeChat Mini Program, Alipay Mini Program and App-Vue demo outputs under `examples/demo-app/dist/`. Simulator-specific verification scripts require WeChat DevTools or the Alipay Mini Program IDE and are documented in [docs/13-verification-report.md](docs/13-verification-report.md).

## Pull request expectations

- Keep components generic and host-friendly; avoid Demo-specific copy or one-off styling inside `components/`.
- Use `lib/theme.js` tokens and `var(--a2ui-*, fallback)` rather than hard-coded brand colors in component CSS.
- Put user-facing built-in copy in `lib/i18n.js` (`zh-CN` and `en-US`); components read it through `inject('a2uiMessages', DEFAULT_MESSAGES)`.
- Add or update tests in `tests/` for core/session/i18n changes. Protocol changes should cover both success and error/timeout paths.
- Update the bilingual README/CHANGELOG and `docs/10`–`docs/13` (Chinese and English) when behavior changes.
- Do not commit npm tokens, AppIDs, private keys, generated `node_modules/` or `dist/` outputs.

## Commit and release flow

- Normal changes land through pull requests with CI passing.
- Releases use semantic tags such as `v0.1.1`; the tag must match `package.json` version.
- `.github/workflows/release.yml` publishes with npm Trusted Publishing / OIDC and provenance; no long-lived npm token is stored in the repository.
- Before tagging, confirm the npm Trusted Publisher is configured for repository `liCat/uni-app-a2ui`, workflow `release.yml`.

## Documentation site

```bash
DOCS_BASE=/uni-app-a2ui/ npm run docs:build
npm run docs:preview
```

The VitePress site builds from `docs/`. Documentation is included in this repository; when adding a page, update `docs/.vitepress/config.mts` navigation and language links.

## License

By contributing, you agree that your contributions are licensed under the MIT License in [LICENSE](LICENSE). Third-party icon and protocol attribution is recorded in [NOTICE](NOTICE).
