# Changelog

English | [简体中文](CHANGELOG.md)

## 0.1.0

### Added

- Initial `@licat/uni-app-a2ui` implementation: A2UI v1.0 session core (`createA2uiSession`) supporting `createSurface`, `updateComponents`, `updateDataModel`, `deleteSurface`, `callRendererFunction` and outbound `action`.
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
