# @keliyxyz/uni-app-a2ui

English | [简体中文](README.md)

An A2UI v1.0 renderer and component library for **uni-app (Vue 3)**. It renders native interfaces on H5, WeChat Mini Program, Alipay Mini Program and App-Vue from declarative A2UI messages, with a restrained, versatile and polished Theme Token system that hosts can customize deeply.

- npm package: `@keliyxyz/uni-app-a2ui`
- Repository: <https://github.com/liCat/uni-app-a2ui>
- Protocol target: A2UI v1.0 (Basic Catalog: 18 components / 14 catalog functions + `@index`)
- Current version: `0.1.1` (iterating)

## Screenshots

The screenshots below come from production builds and real simulator verification (H5 headless Chrome, WeChat DevTools simulator and Alipay Mini Program simulator).

### H5

| Default theme (Aurora) | Gallery · typography and icons |
| --- | --- |
| ![H5 default theme](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/h5-aurora-home.png) | ![H5 typography and icons](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/h5-gallery-typography.png) |

| Booking Modal | Form submitted successfully |
| --- | --- |
| ![H5 booking modal](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/h5-booking-modal.png) | ![H5 form submitted](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/h5-form-submitted.png) |

### WeChat Mini Program (WeChat DevTools simulator)

| Default theme | Midnight theme |
| --- | --- |
| ![WeChat default theme](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/wechat-aurora-home.png) | ![WeChat midnight theme](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/wechat-midnight-home.png) |

| Booking Modal | Form submitted successfully |
| --- | --- |
| ![WeChat booking modal](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/wechat-modal.png) | ![WeChat form submitted](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/wechat-form-submitted.png) |

### Alipay Mini Program (Alipay simulator)

| Default theme | Midnight theme |
| --- | --- |
| ![Alipay default theme](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/alipay-aurora-home.png) | ![Alipay midnight theme](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/alipay-midnight-home.png) |

| Gallery · inputs and selection | Form submitted successfully |
| --- | --- |
| ![Alipay gallery](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/alipay-gallery-filled.png) | ![Alipay form submitted](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/alipay-form-submitted.png) |

> These are simulator verification screenshots; real-device screenshots will be added after device testing.

## Features

- **Message-driven**: `createA2uiSession()` handles `createSurface`, `updateComponents`, `updateDataModel`, `deleteSurface`, `callRendererFunction`, outbound `action` events and async Agent functions (`callAgentFunction` / `agentFunctionResponse` with pending, timeout and surface-deletion cancellation).
- **Official schema alignment**: vendored official A2UI v1.0 JSON Schemas at a pinned upstream commit with schema-level conformance tests validating inbound `agentFunctionResponse` and outbound `action` / `callAgentFunction` / `rendererFunctionResponse` / `error` envelopes; attribution and hashes are in `schemas/upstream/SOURCE.lock.json`.
- **Reactive data binding**: RFC 6901 JSON Pointer, absolute and relative paths, template List scopes, `@index`, and a `formatString` expression interpreter that does not use `eval` or `new Function`.
- **Validation and actions**: `@checks` (required / regex / length / numeric / email / and / or / not), `action.event`, `action.functionCall`, automatic Button disable/unlock based on checks.
- **18 A2UI components**: Text, Image, Icon, Video, AudioPlayer, Row, Column, List, Card, Tabs, Modal, Divider, Button, TextField, CheckBox, ChoicePicker, Slider, DateTimeInput.
- **Theme Token system**: default "Aurora" (云境蓝), presets "Jade" (松石青) and "Midnight" (曜石黑); colors, typography, radii, spacing, sizes, shadows and motion are all overridable.
- **Built-in i18n**: `createA2uiSession({ locale: 'en-US' })` switches built-in component copy (`zh-CN` default, `en-US` supported); components no longer hard-code Chinese-only hints.
- **Cross-platform by design**: static dispatch + recursive `a2ui-node` (self-reference is automatically registered in compiled mini-program output); no DOM or browser APIs; Text renders natively as `<view>/<text>` segments with no HTML injection.
- **Recursion and templates**: `a2ui-node` self-registration is injected into `usingComponents` for both WeChat and Alipay builds; dynamic List templates, nested lists and relative paths are covered by unit tests and H5 interaction verification.

## Documentation

Detailed bilingual documentation now lives inside this repository under `docs/`, with a VitePress bilingual documentation site (`npm run docs:dev` / `npm run docs:build`):

- 中文：[文档索引](https://github.com/liCat/uni-app-a2ui/blob/main/docs/README.md) · [快速开始](https://github.com/liCat/uni-app-a2ui/blob/main/docs/11-quickstart.md) · [实施进展](https://github.com/liCat/uni-app-a2ui/blob/main/docs/10-implementation-status.md) · [Theme Token](https://github.com/liCat/uni-app-a2ui/blob/main/docs/12-theme-tokens.md) · [验证报告](https://github.com/liCat/uni-app-a2ui/blob/main/docs/13-verification-report.md)
- English: [Documentation Index](https://github.com/liCat/uni-app-a2ui/blob/main/docs/en/README.md) · [Quickstart](https://github.com/liCat/uni-app-a2ui/blob/main/docs/en/11-quickstart.md) · [Implementation Status](https://github.com/liCat/uni-app-a2ui/blob/main/docs/en/10-implementation-status.md) · [Theme Tokens](https://github.com/liCat/uni-app-a2ui/blob/main/docs/en/12-theme-tokens.md) · [Verification Report](https://github.com/liCat/uni-app-a2ui/blob/main/docs/en/13-verification-report.md)

## Installation and Setup

> The npm package is now named `@keliyxyz/uni-app-a2ui`; v0.1.1 is **not yet published** on the public npm registry. The install command below will work once it is released (see below for local/source usage in the meantime).

```bash
npm install @keliyxyz/uni-app-a2ui
```

Configure easycom in `pages.json` (the recursive node must resolve through the same rule; do not map only the surface component):

```json
{
  "easycom": {
    "autoscan": true,
    "custom": {
      "^a2ui-(.*)": "@keliyxyz/uni-app-a2ui/components/a2ui-$1/a2ui-$1.vue"
    }
  }
}
```

Use it in a page:

```html
<a2ui-surface :session="session" surface-id="showcase" :theme="activeTheme" />
```

> `<a2ui-renderer :session="session" :theme="theme" />` is also available to render all surfaces in a session.

### Minimal Example

```js
import { createA2uiSession, createTheme } from '@keliyxyz/uni-app-a2ui'

const session = createA2uiSession({ locale: 'zh-CN' })

session.ingest([
  {
    version: '1.0',
    createSurface: {
      surfaceId: 'showcase',
      components: [
        { id: 'root', component: 'Column', children: ['card'] },
        { id: 'card', component: 'Card', child: 'body' },
        { id: 'body', component: 'Column', children: ['title', 'form'] },
        { id: 'title', component: 'Text', text: '# Hello, A2UI' },
        {
          id: 'form',
          component: 'TextField',
          label: 'Name',
          placeholder: 'Enter your name',
          value: { '@path': '/profile/name' },
          '@checks': [
            { condition: { '@call': 'required', args: { value: { '@path': '/profile/name' } } }, message: 'Name is required' }
          ]
        }
      ],
      dataModel: { profile: { name: '' } }
    }
  }
])

const activeTheme = createTheme('aurora')
```

Hosts receive `action` / `functionResponse` via `session.onOutbound((envelope, metadata) => ...)` and write back with `session.ingest(...)` using `updateDataModel` / `updateComponents`. `examples/demo-app/src/demo/mock-agent.js` contains a roughly 70-line offline mock Agent example.

## Theme Token Customization

`theme` accepts a preset name, a partial tokens object or `{ key, overrides }`:

```js
import { createTheme, themeToCssVars } from '@keliyxyz/uni-app-a2ui'

const brandTheme = createTheme({
  color: {
    primary: '#0f766e',
    primaryStrong: '#115e59',
    primarySoft: '#e3f5f1',
    background: '#f1f7f4',
    surface: '#ffffff',
    text: '#102a2a'
  },
  typography: { sizeMd: '28rpx', weightSemibold: '600' },
  radius: { lg: '32rpx', xl: '40rpx' },
  spacing: { lg: '30rpx' },
  shadow: { card: '0 16rpx 44rpx rgba(16, 42, 42, 0.08)' }
})

// Provide the same tokens to host page chrome (custom header, background, etc.)
const pageStyle = themeToCssVars(brandTheme)
```

```html
<view :style="pageStyle">
  <a2ui-surface :session="session" surface-id="showcase" :theme="brandTheme" />
</view>
```

### Token Groups

| Group | Example keys | Generated CSS variables |
| --- | --- | --- |
| `color` | `primary`, `background`, `surface`, `text`, `textSecondary`, `border`, `success`, `warning`, `danger`, `overlay`, `shadow` | `--a2ui-color-primary`, etc. |
| `typography` | `fontFamily`, `monoFamily`, `sizeXs`–`size3xl`, `weightRegular`–`weightBold`, `lineTight/Normal/Relaxed` | `--a2ui-typography-*`, `--a2ui-font-size-*`, `--a2ui-font-weight-*` |
| `radius` | `xs`, `sm`, `md`, `lg`, `xl`, `pill`, `full` | `--a2ui-radius-lg`, etc. |
| `spacing` | `xxs`, `xs`, `sm`, `md`, `lg`, `xl`, `xxl`, `section` | `--a2ui-spacing-md`, etc. |
| `size` | `controlSm/Md/Lg`, `tabBar`, `iconSm/Md/Lg`, `avatar`, `hero` | `--a2ui-size-control-md`, etc. |
| `shadow` | `card`, `floating`, `button`, `inset` | `--a2ui-shadow-card`, etc. |
| `motion` | `fast`, `normal`, `easing` | `--a2ui-motion-fast`, etc. |

A static stylesheet is also provided at [`theme/tokens.css`](theme/tokens.css), containing CSS variables for all three presets and `.a2ui-theme-*` classes. Every CSS variable used by components has a default fallback; Agent messages cannot inject arbitrary colors or CSS strings.

## A2UI Support Scope (v0.1.1)

| Capability | Status |
| --- | --- |
| `createSurface` (inline components/dataModel), `updateComponents`, `updateDataModel`, `deleteSurface` | ✅ Implemented |
| Data binding `@path`, template List, relative/absolute scopes, `@index` | ✅ Implemented and covered by unit tests / H5 interaction checks |
| 14 Basic Catalog functions + `@index` | ✅ Implemented (`openUrl` calls host `host.openUrl`; `regex` has basic safety checks) |
| `@checks` aggregation, Button disable/unlock | ✅ Implemented |
| `action.event` outbound, bound context resolution, timestamp | ✅ Implemented |
| `action.functionCall` local execution, unknown function falls back to `callAgentFunction` | ✅ Implemented (local functions are synchronous; unknown functions return a Promise and are dispatched as an Agent call) |
| `callRendererFunction` local response | ✅ Basic implementation |
| `agentFunctionResponse` async resume / pending state | ✅ Basic implementation: pending query, success/error response, timeout (default 15s, configurable `agentTimeout`), surface deletion/dispose cancellation, late-response ignore and callback |
| Full runtime JSON Schema validation / strict Catalog extension | 🚧 Planned for v0.2 (basic validation and tolerance included) |
| Custom Catalog component codegen | 🚧 Planned (currently extend the source registry and rebuild) |
| Text Markdown | Headings, paragraphs, bold/italic, inline code, lists, quotes, code blocks, dividers (safe plain-text rendering) |
| Icon | 59 named icons (Lucide outline paths + CSS mask coloring), dynamic `svgPath` icons and fallback |
| Video / AudioPlayer | Basic playback, events, errors and unmount cleanup implemented; no remote media in the default demo |
| `openUrl` platform bridge | Unified host adapter; per-host allowlisting/fallback still needs configuration |

## Verification Status

| Check | Result |
| --- | --- |
| `node --test tests/*.test.mjs` | ✅ 28/28 passed (core, functions, Markdown, themes, both compiled artifact graphs, i18n, async protocol, official schemas and catalog-aware validation) |
| Demo `vue-tsc --noEmit` | ✅ Passed (`npm run type-check`) |
| App-Vue production build `build:app` | ✅ `DONE Build complete.` (HBuilderX / real-device runtime still pending) |
| VitePress bilingual docs `npm run docs:build` | ✅ Build passed (GitHub Pages workflow configured) |
| H5 production build + headless-Chrome interaction E2E | ✅ Passed: three themes and tokens, Tabs, Modal, ChoicePicker, Slider, TextField, CheckBox, `@checks` disable/unlock, `submit_booking` action → mock Agent → `updateDataModel` → status text, reset form |
| WeChat Mini Program production build (`build:mp-weixin`) | ✅ Built; `a2ui-node` self-registration, 18-component dependency graph and icon `-webkit-mask-image` static checks passed |
| **WeChat DevTools simulator run/interaction** | ✅ Passed: 248 real component nodes in the WeChat runtime; three themes, template List, Tabs, Modal, TextField, ChoicePicker, DateTimeInput, Slider, CheckBox, submit action → mock Agent write-back, reset form (compiled event handlers driven in real AppService + simulator screenshots; `scripts/verify-wechat.mjs`) |
| Alipay Mini Program production build (`build:mp-alipay`) | ✅ Built; `a2ui-node` self-registration, 18-component dependency graph and icon `-webkit-mask-image` static checks passed |
| **Alipay Mini Program simulator run/interaction** | ✅ Passed: official `minicli simulator dom` real tap/fill; three themes, template List, Modal, Tabs, TextField, ChoicePicker, CheckBox, submit action → mock Agent write-back, reset form (`scripts/verify-alipay.mjs`; screenshot/result evidence in docs/13) |
| `npm pack` tarball installed in a clean project and rebuilt for both mini programs | ✅ Passed (633 dependencies installed; `DONE Build complete` for both; recursive self-registration preserved) |
| iOS / Android real-device verification | ⏳ Not executed |

### Local Build and Preview

```bash
cd examples/demo-app
npm install
npm run build:h5
npm run build:mp-weixin
npm run build:mp-alipay
```

- H5: `dist/build/h5` (open with `npx serve` or any static server)
- WeChat: import `examples/demo-app/dist/build/mp-weixin` in WeChat DevTools
- Alipay: import `examples/demo-app/dist/build/mp-alipay` in Alipay Mini Program DevTools
- The root package includes verification `devDependencies` (`puppeteer-core`, `miniprogram-automator`); run `npm install` to use the verification scripts.
- H5 verification: build H5, serve it locally, then run `SHOT_DIR=/tmp/a2ui-shots/h5 node scripts/verify-h5.mjs`.
- WeChat simulator verification: open `dist/build/mp-weixin` in WeChat DevTools with automation port `9421` enabled, then run `WECHAT_AUTO_PORT=9421 node scripts/verify-wechat.mjs`; the script drives compiled runtime event handlers and captures screenshots (see script header and docs/13).
- Alipay simulator verification: open `dist/build/mp-alipay` in Alipay DevTools, wait for `project status` to become `Project` and the simulator to start (first open/compile can take about two minutes), then run `SHOT_DIR=/tmp/a2ui-shots/alipay node scripts/verify-alipay.mjs`; the script uses official `minicli simulator dom` real taps/fills and screenshots.

> The Demo sets `mp-alipay.appid` in `src/manifest.json` to the local verification placeholder `2021000000000000`; **replace it with an authorized Alipay Mini Program AppID before publishing or real-device preview**.

If npm installation runs into cache permission errors, point npm at a writable cache directory, for example `npm_config_cache=/tmp/a2ui-npm-cache npm install`.

## Directory Structure

```text
components/                 A2UI components (easycom path components/a2ui-*/a2ui-*.vue)
  a2ui-surface/             surface entry (theme provide, session subscription)
  a2ui-renderer/            multi-surface renderer entry
  a2ui-node/                static dispatch + recursive node + child composition
  a2ui-*/                   Text / Image / Icon / Row / Column / Card / Tabs / Modal / ...
lib/
  session.js                protocol core, message handling, scopes, bindings, checks, actions
  functions.js              Basic Catalog functions and formatString expression interpreter
  json-pointer.js           RFC 6901 JSON Pointer
  markdown.js               safe Markdown subset
  icons.js                  Lucide path mapping (generated; see scripts/generate-icons.mjs)
  theme.js                  token definitions, presets, CSS variable generation
  index.js / index.d.ts     public exports and types
theme/tokens.css            static CSS tokens for the three presets
examples/demo-app/          uni-app Vue 3 + Vite demo (themes, scene, gallery, validated form)
tests/                      unit tests and compiled mini-program artifact graph tests
scripts/generate-icons.mjs  regenerate icons.js from @iconify-json/lucide
scripts/verify-h5.mjs       H5 headless-Chrome interaction verification
scripts/verify-wechat.mjs   WeChat DevTools simulator real-runtime verification
scripts/verify-alipay.mjs   Alipay simulator official minicli DOM automation verification
```

## Design Principles

- **Do not hand styling to the Agent**: colors, type, radii and shadows come only from Theme Tokens and host configuration; dynamic component styles are limited to enumerated layout values and token variables.
- **Restrained and universal**: neutral background, light card hierarchy, restrained accent color and generous spacing; dark theme support without depending on any third-party UI library.
- **Cross-platform first**: no DOM dependency; static dispatch and self-registered recursive nodes are present in compiled output; component styles use `rpx` with CSS variable fallbacks.

## License and Acknowledgments

- Project code: MIT (see `LICENSE`).
- Official A2UI v1.0 JSON Schemas, Basic Catalog and selected schema-level conformance fixtures are vendored unmodified under `schemas/upstream/` (Apache-2.0; see `schemas/upstream/LICENSE` and `SOURCE.lock.json`).
- Icon paths from [Lucide](https://lucide.dev) (ISC License; portions derived from Feather, MIT); see `NOTICE`.
- The A2UI protocol specification and Basic Catalog are maintained by the A2UI project (Apache-2.0). This repository does not include upstream source code or runtime; it implements protocol semantics and reference functions only.

## Known Limitations

- Core flows pass on H5, WeChat simulator and Alipay simulator; **iOS/Android real-device and physical-touch verification has not been executed**. Automated coverage for Alipay's native date/time picker and Slider dragging is limited; use the checklist in docs/13 for manual and device regression.
- App-Vue passes the production build check (`npm run build:app`) but has not yet been run in HBuilderX or on a real device; runtime/device verification remains.
- WeChat verification drives compiled event handlers in the real AppService and captures simulator screenshots; it is not a physical-touch automation. Alipay verification uses official `minicli simulator dom` real input events (tap/fill) and screenshots.
- The Alipay Demo uses placeholder AppID `2021000000000000` for local simulator verification only; replace it with an authorized AppID before publishing or real-device preview.
- `Video` / `AudioPlayer` require valid media domains and permissions configured by the host; the current demo does not include remote media.
- CSS mask icons, `backdrop` and `clip-path` depend on the mini-program base library version; named icons use SVG mask + letter fallback. The WeChat-only issue where `WebkitMaskImage` compiled to invalid `webkit-mask-image` has been fixed and verified.
- A basic async Agent function implementation (`callAgentFunction` / `agentFunctionResponse`, pending, timeout, cancellation) is now included; full official JSON Schema strict mode and custom Catalog codegen remain planned for 0.2.0.

## Contributing and Security

- [Contributing](CONTRIBUTING.md) · [Security Policy](SECURITY.md) · [Code of Conduct](CODE_OF_CONDUCT.md)
