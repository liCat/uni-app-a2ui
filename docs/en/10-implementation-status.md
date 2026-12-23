# Implementation Status: v0.1.0 Runnable Implementation

English | [简体中文](../10-implementation-status.md)

> Updated: 2026-12-23
> Repository: `/Users/keli/Documents/a2ui/union-app-a2ui` (remote `git@github.com:liCat/uni-app-a2ui.git`)
> Version: `@keliyxyz/uni-app-a2ui@0.1.3`
> Relationship to the plan: docs `01`–`09` are the research/planning baseline; this document and `11`, `12`, `13` record what is actually implemented and verified. The complete v1.0 scope planned in `01`–`09` is not all delivered; use this support matrix for the current version.

## 1. Summary

The project has moved from planning documents to a **runnable, installable v0.1.0 preview**:

- Implemented a pure JS protocol core, Theme Token system, 18 A2UI Basic Catalog components, static recursive renderer and a uni-app Vue 3 demo application.
- Both WeChat and Alipay Mini Program production builds pass. The compiled output automatically registers the recursive `a2ui-node` self-reference and resolves all 18 child components.
- H5 production build passed headless-Chrome interaction verification: theme switching, Tabs, Modal, ChoicePicker, Slider, TextField, CheckBox, `@checks`, form submit action → mock Agent write-back → status update → reset.
- **WeChat DevTools simulator passed real-runtime verification**: 248 real component nodes rendered; three themes, template List, Tabs, Modal, TextField, ChoicePicker, DateTimeInput, Slider, CheckBox, submit action/write-back and reset all passed; simulator screenshots are in §5.4 and [Verification Report](13-verification-report.md) §4.
- **Alipay Mini Program simulator passed real-runtime verification**: official `minicli simulator dom` real tap/fill drove themes, template List, Modal, Tabs, TextField, ChoicePicker, CheckBox, submit action/write-back and reset; screenshots are in §5.5 and [Verification Report](13-verification-report.md) §5. First project open/compile can take about two minutes and must reach the `Project` state.
- `npm pack` tarball was installed in a clean project; both mini-program builds succeeded from that tarball.
- **0.1.x engineering additions**: built-in component i18n (zh-CN / en-US), async Agent functions (`callAgentFunction` / `agentFunctionResponse` with pending, timeout and cancellation), envelope validation, App-Vue production build and `vue-tsc` type-check, VitePress bilingual docs site, CI / Trusted Publishing workflows, demo radius presets and CSS token copy.
- **Not yet completed / next**: iOS/Android real-device and physical-touch verification (App-Vue has a production build only); automated coverage for Alipay's native date/time picker and Slider dragging is limited; `uni_modules` package; full official JSON Schema strict mode and custom Catalog codegen remain future work.

## 2. Implemented Code Map

| Location | Contents | Status |
| --- | --- | --- |
| [`lib/session.js`](../../lib/session.js) | `createA2uiSession`: message ingest, surface lifecycle, bindings/template scopes, `@checks`, outbound actions, `callRendererFunction`, diagnostics | ✅ |
| [`lib/functions.js`](../../lib/functions.js) | Non-eval `formatString` expression interpreter, 14 Basic Catalog functions, validation/token helpers | ✅ |
| [`lib/json-pointer.js`](../../lib/json-pointer.js) | RFC 6901 Pointer read/write/upsert/delete, ~0/~1, prototype-pollution protection | ✅ |
| [`lib/i18n.js`](../../lib/i18n.js) | Built-in component message dictionaries (zh-CN / en-US), locale normalization and `createMessages` | ✅ |
| [`lib/markdown.js`](../../lib/markdown.js) | Safe Markdown subset → blocks + inline segments; no injected HTML | ✅ |
| [`lib/icons.js`](../../lib/icons.js) | 59 A2UI named icons → Lucide SVG bodies; data URI generation; rebuildable with `scripts/generate-icons.mjs` | ✅ |
| [`lib/theme.js`](../../lib/theme.js) | `DEFAULT_THEME`, `PRESET_THEMES`, `createTheme`, `withTheme`, `themeToCssVars` | ✅ |
| [`lib/index.js`](../../lib/index.js) / [`index.d.ts`](../../lib/index.d.ts) | Public exports and type declarations | ✅ |
| [`theme/tokens.css`](../../theme/tokens.css) | Static `--a2ui-*` variables and `.a2ui-theme-*` classes for the three presets | ✅ |
| [`components/a2ui-surface/`](../../components/a2ui-surface/a2ui-surface.vue) | easycom entry: session subscription, theme provide, root node | ✅ |
| [`components/a2ui-renderer/`](../../components/a2ui-renderer/a2ui-renderer.vue) | Entry that renders all surfaces | ✅ |
| [`components/a2ui-node/`](../../components/a2ui-node/a2ui-node.vue) | Static dispatch for 18 components, recursion, List/Tabs/Modal/Card/Button child composition | ✅ |
| [`components/a2ui-*/`](../../components/) | 18 component implementations; easycom rule `^a2ui-(.*)` matches them directly | ✅ |
| [`examples/demo-app/`](../../examples/demo-app/src/pages/index/index.vue) | Full demo: theme switching, scene, full 18-component gallery (local Video / AudioPlayer / Divider), booking form, offline mock Agent and **live real-LLM A2UI generation panel** | ✅ |
| [`examples/demo-app/src/demo/llm-agent.js`](../../examples/demo-app/src/demo/llm-agent.js) | Real-LLM integration: OpenAI-compatible `/chat/completions` call, A2UI extraction/normalization and `/status` write-back | ✅ |
| [`tests/`](../../tests/) | core / functions / markdown / compiled artifact graphs / i18n / async protocol / official schema & catalog-aware / demo LLM tests | ✅ 32/32 |
| [`README.md`](../../README.md), [`README.en.md`](../../README.en.md), [`CHANGELOG.md`](../../CHANGELOG.md), [`CHANGELOG.en.md`](../../CHANGELOG.en.md), [`NOTICE`](../../NOTICE) | Integration docs, changelogs, attribution | ✅ |
| [`docs/`](README.md) | Bilingual implementation/quickstart/theme/verification docs, planning baseline and VitePress config | ✅ |
| [`.github/workflows/`](../../.github/workflows/) | CI (tests/type-check/four-target builds/H5 E2E/pack/docs), Trusted Publishing release, GitHub Pages docs deploy | ✅ Configured |
| [`CONTRIBUTING.md`](../../CONTRIBUTING.md), [`SECURITY.md`](../../SECURITY.md), [`CODE_OF_CONDUCT.md`](../../CODE_OF_CONDUCT.md) | Contribution guide, security policy, code of conduct and issue/PR templates | ✅ |

> Note: component directories moved from the early draft `components/internal/a2ui-*` to `components/a2ui-*`, so consumers do not need an extra internal easycom rule for `a2ui-node`. The compiler writes the self-reference into `usingComponents` (`"a2ui-node": "./a2ui-node"`), verified in both builds.

## 3. Basic Catalog Component Support Matrix (v0.1.0)

| # | A2UI component | uni-app implementation | Main capabilities and notes |
| --- | --- | --- | --- |
| 1 | `Text` | [`a2ui-text`](../../components/a2ui-text/a2ui-text.vue) | `text` binding, semantic variants, safe Markdown subset (headings/paragraphs/bold-italic/inline code/lists/quotes/code blocks/dividers); theme colors via CSS variables |
| 2 | `Image` | [`a2ui-image`](../../components/a2ui-image/a2ui-image.vue) | `url`, `fit`, `variant`, rounded corners and load-failure fallback; local `/static/...` works |
| 3 | `Icon` | [`a2ui-icon`](../../components/a2ui-icon/a2ui-icon.vue) | 59 named icons (CSS mask coloring), dynamic `svgPath` icons, size/color tokens, fallback |
| 4 | `Video` | [`a2ui-video`](../../components/a2ui-video/a2ui-video.vue) | Native `<video>`; `url`, poster, controls, `preload="none"`; demo gallery shows local `a2ui-showcase.mp4` + poster |
| 5 | `AudioPlayer` | [`a2ui-audio-player`](../../components/a2ui-audio-player/a2ui-audio-player.vue) | `uni.createInnerAudioContext` playback/pause, progress, duration, error state and unmount cleanup; demo shows local `a2ui-tone.mp3` |
| 6 | `Row` | [`a2ui-row`](../../components/a2ui-row/a2ui-row.vue) | `justify`, `align`, `gap`, cell `weight` and `minWidth`; no percentage-width requirement |
| 7 | `Column` | [`a2ui-column`](../../components/a2ui-column/a2ui-column.vue) | `align`, `gap`; vertical by default |
| 8 | `List` | [`a2ui-list`](../../components/a2ui-list/a2ui-list.vue) + [`a2ui-node`](../../components/a2ui-node/a2ui-node.vue) | Template List (data path + child id), relative scope, `@index`, horizontal/vertical |
| 9 | `Card` | [`a2ui-card`](../../components/a2ui-card/a2ui-card.vue) | Light border/radius/shadow; top highlight is a real element (no pseudo-element dependency); nested Cards work |
| 10 | `Tabs` | [`a2ui-tabs`](../../components/a2ui-tabs/a2ui-tabs.vue) + node | Header component, `tabs` definitions (`title`/`child`), `v-show` panels, controlled/local switching, runtime `updateComponents` sync |
| 11 | `Modal` | [`a2ui-modal`](../../components/a2ui-modal/a2ui-modal.vue) + node | In-page fixed bottom sheet (not `uni.showModal`); `trigger`/`content` named slots; overlay, close button, safe-area padding |
| 12 | `Divider` | [`a2ui-divider`](../../components/a2ui-divider/a2ui-divider.vue) | Horizontal/vertical dividers with spacing tokens |
| 13 | `Button` | [`a2ui-button`](../../components/a2ui-button/a2ui-button.vue) | `primary`/`default`/`borderless`; default/disabled/loading states; label from Text child; action dispatch; disabled and action blocked when `@checks` fail |
| 14 | `TextField` | [`a2ui-text-field`](../../components/a2ui-text-field/a2ui-text-field.vue) | One-way display + local write-back, single/multiline, clear, error message, focus state, per-field disabled |
| 15 | `CheckBox` | [`a2ui-check-box`](../../components/a2ui-check-box/a2ui-check-box.vue) | Boolean binding, label, disabled, error message, full-row tap |
| 16 | `ChoicePicker` | [`a2ui-choice-picker`](../../components/a2ui-choice-picker/a2ui-choice-picker.vue) | `mutuallyExclusive` / `multipleSelection`, `chips` / `checkbox`, `filterable` search, error/disabled/read-only |
| 17 | `Slider` | [`a2ui-slider`](../../components/a2ui-slider/a2ui-slider.vue) | Native `<slider>` wrapper, min/max/steps, value token display, write-back |
| 18 | `DateTimeInput` | [`a2ui-date-time-input`](../../components/a2ui-date-time-input/a2ui-date-time-input.vue) | Native date/time `<picker>` composition, ISO split/write-back, required check display |

Notes:

- "Implemented" means code is in place and covered by H5 interaction/unit tests; WeChat and Alipay have additionally passed simulator runtime verification (see §1), while real-device behavior still needs follow-up.
- `Video`/`AudioPlayer` are now shown in the demo "Gallery → Media & divider" section using local static media files, avoiding remote media domains; hosts still configure media sources and platform permissions for production.

## 4. Protocol Core Coverage

| Capability | Status | Evidence/notes |
| --- | --- | --- |
| `createSurface` (inline `components`/`dataModel`/`catalogId`) | ✅ | [`tests/core.test.mjs`](../../tests/core.test.mjs) |
| `updateComponents` (incremental/upsert) and `updateDataModel` | ✅ | Unit tests + H5 form submit write-back |
| `deleteSurface` | ✅ | Unit tests |
| `callRendererFunction` | ✅ Basic | Local synchronous/return path; not a full renderer-function host bridge |
| `action.event` outbound | ✅ | metadata (surfaceId/componentId/scopePath/index), context binding expansion, timestamp |
| `action.functionCall` local invocation | ✅ | Local functions are synchronous; unknown functions automatically fall back to `callAgentFunction` |
| Async `agentFunctionResponse` / pending resume | ✅ Basic implementation | `dispatchAction` returns a Promise; `getPendingAgentCalls`, `agentTimeout`, timeout/cancel/late-response diagnostics and `onAgentFunctionResponse` callback |
| Template List scope / `@index` | ✅ | Unit tests + demo `/destinations` |
| `@checks` aggregation and validation errors | ✅ | required/email/…; Button disable/unlock; reset re-disables submit |
| UI status properties (loading/error etc.) | Partial | Components show loading/error where applicable; not every protocol state is covered |
| Strict JSON Schema / unknown component diagnostics | Basic | Built-in envelope validation (version, single message type), Basic Catalog component property allowlists, `@checks` structure, non-empty Tabs validation and diagnostics; official schema and Button/Tabs catalog-aware fixtures pass |
| Custom Catalog / external component registration | 🚧 Planned | Currently extend source registry and rebuild; no runtime external registration |
| Transport | Host-injected | `session.ingest` input, `session.onOutbound` output; demo includes both an offline mock Agent and a real-LLM panel (public OpenAI-compatible endpoint by default, configurable) |

## 5. Visuals and Theme Tokens

### 5.1 Visual Direction

- Default "Aurora" preset: neutral cool gray-blue canvas + white cards + a single brand blue accent, clear heading hierarchy and generous whitespace.
- "Jade": warmer light preset for content/reading scenarios; "Midnight": immersive dark preset.
- Demo header uses large typography + platform pills + a Theme Tokens switch panel; main surfaces use metric cards, list cards, a bottom-sheet Modal and a form.
- All colors/typography/radii/spacing/shadows/motion come from Tokens; **A2UI messages cannot pass arbitrary CSS**.

### 5.2 Theme Capabilities

- Component CSS reads `var(--a2ui-*, fallback)`. Key variables were checked for all three presets; see [Theme Tokens](12-theme-tokens.md).
- `createTheme(partial)` deep-merges with defaults; presets can be passed by name, and `{ key, overrides }` / `withTheme(base, patch)` are supported.
- `themeToCssVars(theme)` flattens tokens into CSS custom properties and additionally emits `--a2ui-font-size-*` / `--a2ui-font-weight-*` aliases consumed by component CSS.
- Switching theme in the demo updates `<a2ui-surface :theme>` and the page wrapper CSS variables, then writes the theme name back through `updateDataModel` to demonstrate data + token coupling.

### 5.3 Preview Screenshots

H5 production build (390×844 viewport at 2x):

| Default theme home | Midnight theme home |
| --- | --- |
| ![H5 aurora](../assets/h5-aurora-home.png) | ![H5 midnight](../assets/h5-midnight-home.png) |

| Gallery typography/icons | Gallery inputs/buttons |
| --- | --- |
| ![H5 typography](../assets/h5-gallery-typography.png) | ![H5 inputs](../assets/h5-gallery-inputs.png) |

| Booking Modal | Submit success |
| --- | --- |
| ![H5 modal](../assets/h5-booking-modal.png) | ![H5 submitted](../assets/h5-form-submitted.png) |

| Full gallery · media & divider (Video / AudioPlayer / Divider) | All 18 Basic Catalog components |
| --- | --- |
| ![H5 media and divider](../assets/h5-gallery-media.png) | ![H5 all components](../assets/h5-catalog-matrix.png) |

| Live real-LLM A2UI panel | Interface generated by the real model |
| --- | --- |
| ![H5 real LLM panel](../assets/h5-ai-panel.png) | ![H5 real LLM output](../assets/h5-ai-generated.png) |

### 5.4 WeChat Simulator Screenshots (Real Runtime)

| Default | Jade | Midnight |
| --- | --- | --- |
| ![WeChat aurora](../assets/wechat-aurora-home.png) | ![WeChat jade](../assets/wechat-jade-home.png) | ![WeChat midnight](../assets/wechat-midnight-home.png) |

| Scene (template List/Card/Icon) | Gallery | Modal |
| --- | --- | --- |
| ![WeChat scene](../assets/wechat-scene.png) | ![WeChat gallery](../assets/wechat-gallery.png) | ![WeChat modal](../assets/wechat-modal.png) |

| Filled form | Submit write-back |
| --- | --- |
| ![WeChat form filled](../assets/wechat-form-filled.png) | ![WeChat form submitted](../assets/wechat-form-submitted.png) |

Method: `miniprogram-automator` connected to WeChat DevTools; compiled real event handlers were invoked in the AppService with mini-program-shaped event payloads and real component data was read. DOM `page.$`/`page.data` timed out on the compiled uni-app page in this DevTools version, so this is real-runtime event driving + screenshots, not physical-touch DOM automation. Script: [`scripts/verify-wechat.mjs`](../../scripts/verify-wechat.mjs); results: [`evidence/wechat-results.json`](../evidence/wechat-results.json).

### 5.5 Alipay Simulator Screenshots (Real Runtime)

| Default | Jade | Midnight |
| --- | --- | --- |
| ![Alipay aurora](../assets/alipay-aurora-home.png) | ![Alipay jade](../assets/alipay-jade-home.png) | ![Alipay midnight](../assets/alipay-midnight-home.png) |

| Scene | Modal | Modal confirmed |
| --- | --- | --- |
| ![Alipay scene](../assets/alipay-scene.png) | ![Alipay modal](../assets/alipay-modal.png) | ![Alipay modal confirmed](../assets/alipay-modal-confirmed.png) |

| Gallery | Gallery entered/selected | Filled form | Submit write-back |
| --- | --- | --- | --- |
| ![Alipay gallery](../assets/alipay-gallery.png) | ![Alipay gallery filled](../assets/alipay-gallery-filled.png) | ![Alipay form filled](../assets/alipay-form-filled.png) | ![Alipay form submitted](../assets/alipay-form-submitted.png) |

Method: start Alipay DevTools, run `minicli project open --recreate`, wait for `Created → OpeningProject → Project` (~60s), then `simulator start` and wait for `devServerState: DONE` (~50s); after `simulator restart`, use `minicli simulator dom tree/tap/fill/scroll/screenshot` for real page interaction and assertions. Script: [`scripts/verify-alipay.mjs`](../../scripts/verify-alipay.mjs); results: [`evidence/alipay-results.json`](../evidence/alipay-results.json).

## 6. Key Issues Found and Fixed

1. **Recursive node was not registered**: compiled `a2ui-node.wxml/axml` used `<a2ui-node>` without self-entry in `usingComponents`, so subtrees would not render in mini programs. Moving components out of `internal/` to `components/a2ui-*` with a unified easycom rule made both builds emit `"a2ui-node": "./a2ui-node"`; `tests/artifacts.test.mjs` guards this.
2. **Button label computed ref not unwrapped**: `buttonChild = computed(() => cardChild)` returned the ref itself; fixed to `cardChild.value`. H5 interaction verification now passes.
3. **Markdown block styles leaked into inline segments**: quote/code-block borders, backgrounds and padding were duplicated onto inline spans, causing double borders and clipped code blocks; block container and text styles are now separated and unit-tested.
4. **Missing theme font-size/weight aliases**: `typography.sizeMd` generated `--a2ui-typography-size-md` while CSS used `--a2ui-font-size-md`; aliases were added and override tests assert they take effect.
5. **H5 native input inner white background**: `uni-input` wrapper default white caused a double frame; prefix-limited unscoped transparent rules were added for `.a2ui-field-input` / `.a2ui-choice-search`.
6. **`formatDate` `EEE` repeated replacement**: added the `EEE` alias in the correct token replacement order to avoid `MonMonMon`.
7. **WeChat Icon rendered as blue solid squares**: `a2ui-icon` used style-object `WebkitMaskImage`/`maskImage`, which uni-app compiled into the invalid `webkit-mask-image` (missing leading `-`), so only background color showed. Switched to an explicit CSS string with `-webkit-mask-image`/`mask-image`; WeChat simulator screenshots confirm all icons render. Both builds have a regression assertion.
8. **Alipay AppID and startup timing**: the early artifact inherited WeChat's `touristappid`, and Alipay IDE initialization/login took about two minutes; killing it at ~24s caused a false "stalled" conclusion. The demo now configures `mp-alipay.appid: "2021000000000000"` as a local verification placeholder. After waiting for `state: Project`, compilation and simulator startup, official `minicli simulator dom` verification passed. **Replace with an authorized Alipay AppID before publishing or real-device preview.**

## 7. Next Steps (Priority Order)

1. **Real-device and manual-touch verification**: follow the checklist in [Verification Report](13-verification-report.md) §8 on iOS/Android, especially Alipay native picker, Slider dragging, safe areas, keyboard and media.
2. **v0.2 protocol core**: full official JSON Schema strict validation, custom Catalog registration and codegen, and broader official conformance coverage (basic async Agent calls are now implemented).
3. **`uni_modules` distribution**: confirm author/plugin IDs and generate an HBuilderX/plugin-market package from the same source (v0.1.0 has npm and local tarball verification only).
4. **Real device and base-library matrix**: lower WeChat base library versions and Alipay client versions for CSS variables, mask icons, fixed sheet safe areas, native picker/slider behavior.
5. **Engineering hardening**: CI now covers tests, type-check, four-target builds, H5 interaction smoke and docs build; next add media component E2E, real-device matrix and screenshot regression baselines.

## 8. Related Documents

- [Quickstart](11-quickstart.md)
- [Theme Tokens](12-theme-tokens.md)
- [Verification Report](13-verification-report.md)
- [Planning Overview](planning-overview.md)
- [中文原文](../10-implementation-status.md)
