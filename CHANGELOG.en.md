# Changelog

English | [简体中文](CHANGELOG.md)

## 0.1.3

### Added

- The demo now displays all 18 Basic Catalog components from static messages: added a media/divider card with local `Video` (MP4 + poster), `AudioPlayer` (MP3) and `Divider`, plus a full 18-component list card; local media lives under `examples/demo-app/src/static/a2ui-*`.
- Added a live real-LLM A2UI generation panel and `examples/demo-app/src/demo/llm-agent.js`: calls an OpenAI-compatible `/chat/completions` endpoint, parses and normalizes model output into a `createSurface` message rendered on a dedicated `ai` surface; default public endpoint `https://text.pollinations.ai/openai` / `openai-fast`, overridable via `window.__A2UI_LLM_CONFIG__`.
- Added `tests/demo-llm.test.mjs`, `scripts/verify-h5-ai.mjs`, live LLM screenshots and `docs/evidence/llm-results.json`; refreshed bilingual README, docs 10/11/13 and VitePress screenshots (media / full catalog / real LLM).

### Changed

- Native `<video>` in `a2ui-video` now sets `preload="none"` to avoid automatic media requests on first paint or while hidden.
- Updated Alipay artifact test paths for the new `npm-scope-keliyxyz` package scope.

### Verification

- `node --test tests/*.test.mjs`: 32/32 passed.
- H5 production build + headless-Chrome E2E passed; `docs/assets/h5-*.png` re-captured.
- Live real-LLM H5 call passed: `openai-fast` (actual model `accounts/fireworks/models/nemotron-lightning-3p5-30b-a3b`) produced 9 components / one `createSurface` message; evidence in `docs/evidence/llm-results.json`.
- `npm run type-check`, four-target production builds and VitePress docs build passed.

## 0.1.2

- Published `@keliyxyz/uni-app-a2ui@0.1.2` to the public npm registry (`latest`); corrected the README version, release status and installation notes, and synced demo/docs status. Functionality is identical to `0.1.1`.

## 0.1.1

- npm package scope switched to `@keliyxyz/uni-app-a2ui` (new npm account `keliyxyz`).

### Added

- Built-in component i18n: `createMessages` / `MESSAGES` / `normalizeLocale`, supporting `zh-CN` (default) and `en-US`; `a2ui-surface` provides the dictionary from `session.locale`, so built-in hints, placeholders, accessibility labels and fallbacks are no longer hard-coded Chinese.
- Async Agent functions: `action.functionCall` automatically dispatches `callAgentFunction` when no local function exists, and `dispatchAction` returns a Promise; supports `agentFunctionResponse` success/error settlement, `getPendingAgentCalls()`, `agentTimeout` (default 15s), timeout and `deleteSurface`/`dispose` cancellation, late-response diagnostics and an `onAgentFunctionResponse` callback.
- Basic strict envelope validation: rejects unsupported `version`, multiple message types and unknown message types.
- Engineering and distribution: GitHub Actions CI (type-check, four-target builds, tests, H5 interaction smoke, packaging and docs build), npm Trusted Publishing + provenance release workflow and GitHub Pages docs deployment; `publishConfig.registry` points to the official npm registry and the repository URL uses HTTPS.
- Docs and community: `docs/` now lives inside the repository with a VitePress bilingual docs site; added `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md` and issue/PR templates.
- Demo theme panel: added "Compact / Standard / Round" radius presets and a one-click copy of the current theme CSS variables.
- Added `lib/i18n.js` type declarations, `tests/i18n.test.mjs` and `tests/protocol.test.mjs`.

### Changed

- Repository documentation links now point to in-repo `docs/`; README screenshots use absolute GitHub raw URLs so they also load on the npm page.
- `tsconfig.json` allows the demo's JS page to participate in `vue-tsc --noEmit`; App-Vue build dependency and scripts were added.

### Verification

- Vendored official A2UI v1.0 JSON Schemas (`schemas/upstream/`, pinned upstream commit `f89363b1`), Basic Catalog, the official Basic Catalog validation schema and schema-level official fixtures; added `tests/official-schema.test.mjs` validating inbound `agentFunctionResponse`, outbound `action` / `callAgentFunction` / `rendererFunctionResponse` / `error` envelopes against the official schema, and all 117 demo components against the official Basic Catalog validation schema.
- Strict mode now enforces Basic Catalog component property allowlists, `@checks` structure and non-empty Tabs validation; official catalog-aware fixtures (Button checks / Tabs checks) match runtime validation results.
- Demo messages now cover all 18 components: added Video / AudioPlayer / Divider cards with local MP4, MP3 and poster assets, plus a full Basic Catalog component-list card.
- Added real-LLM A2UI generation: the demo panel calls an OpenAI-compatible `/chat/completions` endpoint (public default `https://text.pollinations.ai/openai` / `openai-fast`, overridable via `window.__A2UI_LLM_CONFIG__`), normalizes model output and renders it into an `ai` surface; added `verify-h5-ai.mjs`, LLM unit tests and live screenshots.
- `node --test tests/*.test.mjs`: 32/32 passed.
- `npm run type-check`: passed.
- `npm run build:app` (App-Vue): `DONE Build complete.`; HBuilderX / real-device runtime still pending.
- `npm run docs:build`: VitePress site build passed.

### Known limitations

- Full official JSON Schema strict mode, custom Catalog registration/codegen and the full official conformance suite remain incomplete.
- The leftover `0.0.0-stage` placeholder version on npm must be deleted in the npm UI or unpublished with a 6-digit OTP.
- 0.1.1 has been re-verified with H5 and real WeChat DevTools simulator E2E (the verification script handles the new radius preset and ChoicePicker compiled data keys); Alipay simulator re-verification, real-device and physical-touch verification are still pending.

## 0.1.0

### Added

- Initial `@keliyxyz/uni-app-a2ui` implementation: A2UI v1.0 session core (`createA2uiSession`) supporting `createSurface`, `updateComponents`, `updateDataModel`, `deleteSurface`, `callRendererFunction` and outbound `action`.
- 18 A2UI Basic Catalog components: Text, Image, Icon, Video, AudioPlayer, Row, Column, List, Card, Tabs, Modal, Divider, Button, TextField, CheckBox, ChoicePicker, Slider, DateTimeInput.
- Static dispatch + self-referencing `a2ui-node` render tree; the compiled output registers the recursive component automatically for WeChat/Alipay mini-program builds.
- RFC 6901 JSON Pointer, template List scopes, `@index`, and a `formatString` interpreter (no `eval` / `new Function`).
- 14 Basic Catalog functions + `@index`, `@checks` aggregated validation, Button disable/unlock.
- Theme Token system: `createTheme`, `themeToCssVars`, `withTheme`, with three presets "Aurora" (云境蓝), "Jade" (松石青) and "Midnight" (曜石黑); `theme/tokens.css`.
- 59 A2UI named icons (Lucide outline paths, ISC license in `NOTICE`) and dynamic `svgPath` icons.
- uni-app Vue 3 + Vite demo app (`examples/demo-app`): live theme switching, scene experience, component gallery, validated booking form and offline mock Agent.
- Unit tests and compiled mini-program artifact structure tests (`tests/`).
- Verification scripts for H5, WeChat DevTools and Alipay simulator (`scripts/verify-h5.mjs`, `scripts/verify-wechat.mjs`, `scripts/verify-alipay.mjs`).

### Changed

- Project code license changed from `GPL-3.0-only` to `MIT` (rights-holder decision, 2026-12-23; `LICENSE` replaced, third-party `NOTICE` attribution retained).

### Fixed

- WeChat simulator rendered Icons as solid squares: uni-app compiled `WebkitMaskImage` into the invalid `webkit-mask-image`; switched to an explicit CSS string emitting `-webkit-mask-image` / `mask-image` and added artifact regression assertions.
- Button label computed ref was not unwrapped with `.value`, leaving H5 button text empty.
- Markdown quote/code-block container styles leaked into inline segments, causing double borders/clipping; separated block styles from text styles.
- Theme font sizes/weights were missing the component-facing `--a2ui-font-size-*` / `--a2ui-font-weight-*` aliases; aliases and override assertions added.
- H5 native `uni-input` inner white background caused a double frame; transparent background rules added for field/search inputs.
- `formatDate` now supports the `EEE` alias with corrected replacement order.

### Verification

- `node --test tests/*.test.mjs`: 13/13 passed.
- H5 production build and headless-Chrome interaction verification: theme switching, Tabs, Modal, form validation, submit action → Agent write-back, reset form passed.
- WeChat Mini Program production build + real WeChat DevTools simulator runtime verification passed: three themes / Tabs / Modal / List / TextField / ChoicePicker / DateTimeInput / Slider / CheckBox / submit write-back / reset (compiled event handlers driven in the real AppService + simulator screenshots).
- Alipay Mini Program production build passed; recursive self-registration, 18-component dependency graph and icon mask prefix static checks passed.
- Alipay Mini Program simulator runtime verification passed (official `minicli simulator dom` real tap/fill + screenshots): three themes / List / Modal / Tabs / TextField / ChoicePicker / CheckBox / submit write-back / reset. First project open and compile are slow (about two minutes); wait for the `Project` state.

### Known limitations

- Async Agent function pending/resume, full JSON Schema strict mode and custom Catalog codegen remain for later versions.
- Remote media requires valid host domains and permissions; the demo includes no remote media source.
- iOS/Android real-device and physical-touch verification has not been executed; automated coverage for Alipay's native date/time picker and Slider dragging is limited; the `uni_modules` package has not been generated.
- The Alipay Demo uses placeholder AppID `2021000000000000` for local simulator verification only; replace it with an authorized AppID before publish or real-device preview.
