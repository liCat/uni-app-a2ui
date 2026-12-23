# Verification Report: v0.1.1 (2026-12-23)

English | [简体中文](../13-verification-report.md)

> This report records only verification that was actually executed and observed.  
> Verified version: `@keliyxyz/uni-app-a2ui@0.1.1`; latest npm release: `@keliyxyz/uni-app-a2ui@0.1.2` (docs and publish metadata only; functionality unchanged)
> Code: `/Users/keli/Documents/a2ui/union-app-a2ui`

## 1. Summary

| Verification | Status | Result / notes |
| --- | --- | --- |
| Unit and integration tests (Node) | ✅ Passed | 32/32 (core, functions, markdown, themes, both artifact graphs, i18n, async protocol, official schemas and catalog-aware validation, demo LLM) |
| Demo type-check (`vue-tsc`) | ✅ Passed | `npm run type-check` (`vue-tsc --noEmit`) |
| H5 production build | ✅ Passed | `uni build`, compiler 5.39 (Vue 3), DONE; rebuilt for 0.1.1 |
| H5 headless-Chrome interaction E2E | ✅ Passed | Re-run for 0.1.1: themes, Tabs, Modal, ChoicePicker, TextField, CheckBox, Slider, validation, action/write-back, reset; no console errors, failed requests or horizontal overflow |
| WeChat Mini Program production build | ✅ Passed | `uni build -p mp-weixin`, DONE; rebuilt for 0.1.1 |
| **WeChat DevTools simulator runtime/interaction** | ✅ **Passed (re-verified for 0.1.1)** | Real WeChat runtime (AppService event handlers driven + simulator screenshots): three themes, template List, Tabs, Modal, TextField, ChoicePicker, DateTimeInput, Slider, CheckBox, submit action → mock Agent write-back and reset all passed; script updated for new radius presets/ChoicePicker compiled data keys |
| Alipay Mini Program production build | ✅ Passed | `uni build -p mp-alipay`, DONE; rebuilt for 0.1.1 |
| **Alipay Mini Program simulator runtime/interaction** | ✅ **Passed (0.1.0 baseline)** | Official `minicli simulator dom` real tap/fill: three themes, template List, Modal, Tabs, TextField, ChoicePicker, CheckBox, submit action → mock Agent write-back, reset; real simulator screenshots in §5; 0.1.1 UI/protocol additions have not yet been re-run through this simulator E2E |
| App-Vue production build | ✅ Passed | `uni build -p app`, DONE; HBuilderX / real-device runtime pending |
| VitePress bilingual docs build | ✅ Passed | `DOCS_BASE=/uni-app-a2ui/ npm run docs:build` completed |
| WeChat/Alipay artifact structure checks | ✅ Passed | `a2ui-node` self-reference, 18-component dependency graph, named slots, CSS Tokens, icon `-webkit-mask-image` regression assertion |
| npm pack and clean-project install/build | ✅ Passed | 0.1.1 tarball has 50 files; installed in a clean project and built both WeChat and Alipay mini programs |
| iOS/Android real-device and physical-touch verification | ⏳ Not executed | Simulator automation verified runtime rendering and event logic; see manual checklist in §8 |

**Conclusion**: 0.1.0 completes production builds for H5, WeChat Mini Program and Alipay Mini Program and passes real-runtime verification in both WeChat DevTools and Alipay Mini Program simulators (core scenarios + Theme Tokens + form loop). The repository adds i18n, basic async Agent calls, official schema alignment and catalog-aware validation, App-Vue production build, type-check, VitePress docs site, CI/release workflows and theme editor controls; the new demo showcases all 18 components (including local Video/AudioPlayer/Divider) and integrates live real-LLM A2UI generation (H5 live 9-component evidence in `evidence/llm-results.json`). It passes 32/32 tests, H5 E2E, real-LLM generation, four-target builds and clean tarball installation builds; Alipay simulator re-verification, real-device testing and full official Schema / custom catalog codegen remain future work.

## 2. Environment and Automated Tests

| Item | Value |
| --- | --- |
| Date | 2026-12-23 (Asia/Shanghai) |
| OS | macOS (Apple Silicon) |
| Node / npm / pnpm | Node v24.11.0 / npm 11.6.1 / pnpm 11.7.0 |
| uni-app compiler | 5.39 (Vue 3), `@dcloudio/*` `3.0.0-5030920261208003` |
| Vue / Vite / TS | `^3.4.21` / `5.2.8` / `^4.9.4` |
| H5 verification browser | Google Chrome (headless, 390×844, DPR 2, mobile touch emulation) |
| WeChat DevTools | 2.01.2510290, simulator `iPhone 12/13 (Pro)` 390×844, SDK `3.15.1` |
| Alipay DevTools | 3.11.0, simulator page 307×653, official `minicli` |
| npm cache | `npm_config_cache=/tmp/a2ui-npm-cache` |

### 2.1 Unit/integration tests

```bash
cd /Users/keli/Documents/a2ui/union-app-a2ui
node --test tests/*.test.mjs
```

```text
✔ mp-weixin builds a complete recursive component graph
✔ mp-alipay builds a complete recursive component graph
✔ theme tokens flatten to CSS custom properties and deep-merge overrides
✔ JSON Pointer resolves, upserts, and deletes with prototype-pollution protection
✔ formatString handles paths, nested function calls and escaped interpolation
✔ data bindings, relative scopes and @index work in a template list
✔ inputs write the local data model and checks aggregate validation errors
✔ surface lifecycle handles progressive creation, updates, errors and deletion
✔ validation functions return structured results
✔ boolean combinators coerce A2UI validation results and literals
✔ number, currency, date and plural formatting are deterministic
✔ every preset theme exposes valid CSS custom properties
✔ markdown blocks keep container styles out of inline text segments
ℹ tests 32
ℹ pass 32
ℹ fail 0
```

Test files: [`tests/core.test.mjs`](../../tests/core.test.mjs), [`tests/functions.test.mjs`](../../tests/functions.test.mjs), [`tests/artifacts.test.mjs`](../../tests/artifacts.test.mjs), [`tests/i18n.test.mjs`](../../tests/i18n.test.mjs), [`tests/protocol.test.mjs`](../../tests/protocol.test.mjs), [`tests/official-schema.test.mjs`](../../tests/official-schema.test.mjs), [`tests/demo-llm.test.mjs`](../../tests/demo-llm.test.mjs). Official schema and fixture provenance: [`schemas/upstream/SOURCE.lock.json`](../../schemas/upstream/SOURCE.lock.json). The official `conformance/test_v10_basic_validation_schema.json` validates all 117 demo components against the Basic Catalog validation schema; strict runtime validation matches all official catalog-aware fixtures `button_checks.json` (8 cases) and `tabs_checks.json` (2 cases); demo LLM tests cover all-18-component coverage, model-output normalization, config override and `/status` write-back.

## 3. H5 Verification

### 3.1 Build and script

```bash
cd examples/demo-app
npm_config_cache=/tmp/a2ui-npm-cache npm run build:h5
cd dist/build/h5 && python3 -m http.server 8765 --bind 127.0.0.1
# repository root:
SHOT_DIR=/tmp/a2ui-shots/h5 node scripts/verify-h5.mjs
```

Script: [`scripts/verify-h5.mjs`](../../scripts/verify-h5.mjs). Re-run for 0.1.1 exited 0; log: [`evidence/h5-verify.log`](../evidence/h5-verify.log). Result summary:

```json
{
  "ok": true,
  "layout": { "innerWidth": 390, "scrollWidth": 390 },
  "results": {
    "jadeBackground": "rgb(241, 247, 244)",
    "midnightBackground": "rgb(10, 17, 32)",
    "midnightCard": "rgb(18, 28, 48)",
    "quickStatus": "已为你保留 2026-12-29 15:00 的深度体验名额，稍后将收到确认信息。",
    "wishlistNotify": "已将这份清单加入心愿单 · 当前主题：云境蓝",
    "nickname": "星野",
    "brandChip": "true",
    "submitDisabledBefore": "true",
    "submitDisabledAfter": "false",
    "bookingStatus": "预约已提交 · 已为 林知夏 保留 2026-12-28 14:30 的标准体验名额，确认邮件将发送至 lin@a2ui.dev。",
    "afterReset": { "values": ["", ""], "resetMessage": true, "submitDisabled": "true" }
  },
  "consoleIssues": [],
  "failedRequests": []
}
```

### 3.2 H5 screenshots

| Default theme home | Midnight theme |
| --- | --- |
| ![H5 aurora](../assets/h5-aurora-home.png) | ![H5 midnight](../assets/h5-midnight-home.png) |

| Gallery typography | Gallery inputs/buttons | Booking Modal | Submitted |
| --- | --- | --- | --- |
| ![H5 typography](../assets/h5-gallery-typography.png) | ![H5 inputs](../assets/h5-gallery-inputs.png) | ![H5 modal](../assets/h5-booking-modal.png) | ![H5 submitted](../assets/h5-form-submitted.png) |

| Media & divider (Video / AudioPlayer / Divider) | All 18 Basic Catalog components |
| --- | --- |
| ![H5 media and divider](../assets/h5-gallery-media.png) | ![H5 all components](../assets/h5-catalog-matrix.png) |

| Live real-LLM A2UI panel | Interface generated by the real model |
| --- | --- |
| ![H5 real LLM panel](../assets/h5-ai-panel.png) | ![H5 real LLM output](../assets/h5-ai-generated.png) |

> The real-LLM screenshots come from a live H5 call in this round: public OpenAI-compatible endpoint `https://text.pollinations.ai/openai`, model `openai-fast` (actual model `accounts/fireworks/models/nemotron-lightning-3p5-30b-a3b`), producing 9 components / one `createSurface` message rendered directly; evidence: [`evidence/llm-results.json`](../evidence/llm-results.json), script: [`scripts/verify-h5-ai.mjs`](../../scripts/verify-h5-ai.mjs).

## 4. WeChat Mini Program Simulator Verification (Passed)

### 4.1 Startup and automation method

- WeChat DevTools 2.01.2510290 opened `examples/demo-app/dist/build/mp-weixin`:
  - `printf 'y\n' | cli open --project ... --port 9420` confirmed the service port and started the IDE; logs showed `IDE server started successfully, listening on http://127.0.0.1:9420` and `✔ open`.
  - `cli auto --project <dist> --auto-port 9421 --trust-project` enabled automation on port 9421 (listening in ~6–9s; occasionally needed a retry).
  - `miniprogram-automator@0.13.0` connected to `ws://127.0.0.1:9421`; if the page did not auto-route, `reLaunch('/pages/index/index')` opened it.
- In this DevTools version, `page.$` / `page.$$` / `page.data` timed out on the compiled uni-app page. The verification script therefore uses `mp.evaluate` in the **real mini-program AppService runtime** to:
  1. traverse the real component tree under `getCurrentPages()[0].$vm`;
  2. invoke the compiled real event handlers (themes, Tabs, buttons, inputs, Checkbox, etc.) with mini-program-shaped event payloads;
  3. read real component `$scope.data` to assert data write-back;
  4. capture simulator images with `mp.screenshot`.
- This is real-runtime event driving + simulator screenshots, not physical-touch DOM automation, and does not replace real-device testing.
- Script: [`scripts/verify-wechat.mjs`](../../scripts/verify-wechat.mjs); results: [`evidence/wechat-results.json`](../evidence/wechat-results.json); re-run for 0.1.1 exited 0 (updated for the new radius preset page-style data key and ChoicePicker options data key; screenshots in `../assets/wechat-*.png`).

### 4.2 Observed results

| Check | Observed result |
| --- | --- |
| Page load | `pageStack = ["pages/index/index"]`; home screen rendered completely, no blank screen |
| Real component tree | 248 nodes: `a2ui-surface`×1, `A2uiNode`×123, `a2ui-column`×20, `a2ui-card`×12, `a2ui-row`×11, `a2ui-text`×44, `a2ui-tabs`×1, `a2ui-icon`×11, `a2ui-list`×1, `a2ui-modal`×1, `a2ui-button`×8, `a2ui-date-time-input`×2, `a2ui-choice-picker`×4, `a2ui-image`×1, `a2ui-text-field`×3, `a2ui-slider`×2, `a2ui-check-box`×2 |
| Recursion and template List | `a2ui-node` self-reference chain works; Text data contains 松间温泉 / 云上书房 / 港湾晚宴; screenshot shows three trips, Cards, Icons and Buttons |
| Theme Tokens | `jade` → `--a2ui-color-primary:#0f766e`, theme-name text 松石青; `midnight` → `#8aa7ff`; `aurora` restores. All three simulator screenshots look correct |
| Tabs | Real handlers switch to Gallery and Form tabs; corresponding panels and screenshots work |
| Modal | `modal.open=true`; sheet renders; selecting 深度体验 and confirming → `已为你保留 2026-12-29 15:00 的深度体验名额，稍后将收到确认信息。` |
| Button actions | Wishlist button → action → mock Agent write-back: `已将这份清单加入心愿单 · 当前主题：云境蓝` |
| TextField | Nickname → `星野`; form name/email → `林知夏` / `lin@a2ui.dev` |
| ChoicePicker | Gallery interest selects 品牌视觉: `aria-pressed` changes false → true |
| DateTimeInput | Date change event `2026-12-30` updates component data to `2026-12-30` |
| Slider | Budget change event `3000` updates component data `2400` → `3000` |
| CheckBox + validation | Submit `aria-disabled=true` before; becomes `false` after filling fields and checking agreement |
| Submit loop | `预约已提交 · 已为 林知夏 保留 2026-12-30 14:30 的标准体验名额，确认邮件将发送至 lin@a2ui.dev。` |
| Reset form | Name/email empty, submit restored to `aria-disabled=true`, status shows 表单已重置 |

### 4.3 WeChat simulator screenshots

| Default | Jade | Midnight |
| --- | --- | --- |
| ![WeChat aurora](../assets/wechat-aurora-home.png) | ![WeChat jade](../assets/wechat-jade-home.png) | ![WeChat midnight](../assets/wechat-midnight-home.png) |

| Scene (List/Card/Icon) | Gallery | Modal |
| --- | --- | --- |
| ![WeChat scene](../assets/wechat-scene.png) | ![WeChat gallery](../assets/wechat-gallery.png) | ![WeChat modal](../assets/wechat-modal.png) |

| Filled form | Submit write-back |
| --- | --- |
| ![WeChat form filled](../assets/wechat-form-filled.png) | ![WeChat form submitted](../assets/wechat-form-submitted.png) |

### 4.4 Issues found and fixed on WeChat

- **Icons rendered as solid blue squares**: `a2ui-icon` used `WebkitMaskImage` / `maskImage` in a style object; uni-app compiled it into the invalid `webkit-mask-image` (missing leading `-`), so the mask failed and only background color showed.
- **Fix**: `iconStyle` is now an explicit CSS string emitting `-webkit-mask-image` / `mask-image` plus repeat/position/size; the compiled output retains `-webkit-mask-image`.
- **Verification**: after rebuilding and restarting the simulator, all icons in the header, list, icon gallery and form render correctly (see WeChat screenshots). `tests/artifacts.test.mjs` asserts the prefix in both platform outputs.

## 5. Alipay Mini Program Simulator Verification (Passed)

### 5.1 Startup and caveats

- Alipay Mini Program DevTools 3.11.0 started; `minicli ping` returned `ok`.
- After `minicli -p <dist> project open --recreate --verbose`, the project window went through:
  - ~15s: `opened: yes / state: Created`
  - ~30–45s: `state: OpeningProject`
  - ~60s: `state: Project`
  - then `simulator start`: `devServerState` went `INIT → COMPILING → DONE` in ~50s; after `simulator restart`, `snapshot` showed `appWorker: true`, `regions: ["page","toolbar"]`, `navigation: /pages/index/index`.
- **Wait patiently**: early verification saw `state: Guide` around 24s, assumed failure and killed the IDE; in fact startup/login initialization was not finished. The IDE WebView auto-refreshed its session (`checkLogin` returned account info) and entered `Project`. Do not terminate early.
- `auth status` reported `logged: no` during early checks, but the IDE's WebView session auto-restored login (`checkLogin` succeeded in logs). If the session expires long-term, sign in by QR in the IDE once.
- AppID: `touristappid` is WeChat's test AppID. The demo now configures the valid-format Alipay placeholder `2021000000000000` in `examples/demo-app/src/manifest.json` (`mp-alipay.appid`), so `mini.project.json` uses it. **Replace it with an authorized Alipay Mini Program AppID before publishing or real-device preview.** The placeholder is for local simulator verification only.
- `minicli` path: `/Applications/小程序开发者工具.app/Contents/Resources/app/global-kits/minicli`. Automation uses official `simulator dom tree/tap/fill/scroll/screenshot` commands, which dispatch real input events.

### 5.2 Script and results

Script: [`scripts/verify-alipay.mjs`](../../scripts/verify-alipay.mjs). It calls `minicli simulator restart` to reset the page, then uses official DOM automation for real taps, fills, scrolling and screenshots, with assertions. Latest run exited 0; result JSON: [`evidence/alipay-results.json`](../evidence/alipay-results.json).

| Check | Observed result (from ali-results.json + screenshots) |
| --- | --- |
| Page load | `snapshot` `appWorker=true`, page `/pages/index/index`, real AXML rendered (669 DOM nodes with uid) |
| Theme Tokens | Tap 松石青 → page `--a2ui-color-primary: #0f766e`, active state correct; 曜石黑 → `#8aa7ff`; 云境蓝 → `#2563eb`; screenshots of all three themes look correct |
| Scene and List | Text includes 松间温泉 / 云上书房 / 港湾晚宴; screenshots show metric Cards, trip Cards/Icons and buttons |
| Modal | Tap 预订体验名额 → `a2ui-modal-sheet` appears with title, plan options and 确认预订; select 深度体验 and confirm → `已为你保留 2026-12-29 15:00 的深度体验名额，稍后将收到确认信息。` |
| Tabs | Tap 组件画廊 → active tab is Gallery and panel shows 输入与选择; tap 表单校验 → active tab is Form |
| TextField | Gallery nickname filled with `星野` (`fill`, visible in screenshot); form name/email filled with `林知夏` / `lin@a2ui.dev` |
| ChoicePicker | Gallery 品牌视觉 chip gets `aria-pressed=true` (others false), selected state visible in screenshot |
| CheckBox | Form agreement `aria-checked=false` before tap, `true` after tap (polled in DOM) |
| Validation and submit | Initial submit `aria-disabled=true`; after filling name/email and checking agreement `aria-disabled=false`; tap submit → `预约已提交 · 已为 林知夏 保留 2026-12-28 14:30 的标准体验名额，确认邮件将发送至 lin@a2ui.dev。` (full text visible in screenshot) |
| Reset form | Tap 重置表单 → `表单已重置，请重新填写。`; submit restored to `aria-disabled=true` |
| Icons/media/visual | Named icons mask-colored correctly, local cover PNG loads, no horizontal overflow or input double frames in screenshots |

Not driven by Alipay automation: confirming the native `DateTimeInput` date/time picker (initial display `2026-12-29` / `15:00` and layout verified) and dragging `Slider` (rendering verified; `minicli fill` on slider was unreliable and not counted as passed). Both are verified in H5 and WeChat runtime; include them in real-device/manual review per §8.

### 5.3 Alipay simulator screenshots

| Default | Jade | Midnight |
| --- | --- | --- |
| ![Alipay aurora](../assets/alipay-aurora-home.png) | ![Alipay jade](../assets/alipay-jade-home.png) | ![Alipay midnight](../assets/alipay-midnight-home.png) |

| Scene | Modal | Modal confirmed |
| --- | --- | --- |
| ![Alipay scene](../assets/alipay-scene.png) | ![Alipay modal](../assets/alipay-modal.png) | ![Alipay modal confirmed](../assets/alipay-modal-confirmed.png) |

| Gallery | Gallery entered/selected | Filled form | Submit write-back |
| --- | --- | --- | --- |
| ![Alipay gallery](../assets/alipay-gallery.png) | ![Alipay gallery filled](../assets/alipay-gallery-filled.png) | ![Alipay form filled](../assets/alipay-form-filled.png) | ![Alipay form submitted](../assets/alipay-form-submitted.png) |

### 5.4 Alipay notes

- `project open` plus compile can take about two minutes. The `project open` command often times out before the window is truly open, but the window continues starting; poll `project status` until `state: Project`, then start the simulator.
- Never use WeChat's `touristappid` as the Alipay AppID; use the local placeholder `2021000000000000` or an authorized Alipay AppID.
- `minicli simulator dom` dispatches real input events, but native `picker`/`slider` automation is limited; review those controls manually on a real device.
- `minicli auth status` may report `logged: no` while the IDE has a refreshable WebView session; use `project status = Project` and whether the simulator runs as the practical indicators.

## 6. Build Artifact Structure Checks

```bash
cd examples/demo-app
npm_config_cache=/tmp/a2ui-npm-cache npm run build:mp-weixin
npm_config_cache=/tmp/a2ui-npm-cache npm run build:mp-alipay
cd ../.. && node --test tests/artifacts.test.mjs
```

Both platforms passed:

- Page `usingComponents["a2ui-surface"]` targets have all `.json/.js/.wxml|.axml/.wxss|.acss` files.
- Component JSON graph resolves recursively with no missing component files.
- `a2ui-node` `usingComponents` includes all 18 child components and self-reference:
  - WeChat: `"a2ui-node": "./a2ui-node"` (`node-modules/@keliyxyz/uni-app-a2ui/components/a2ui-node/a2ui-node.json`)
  - Alipay: `"a2ui-node": "./a2ui-node"` (`node-modules/npm-scope-keliyxyz/uni-app-a2ui/components/a2ui-node/a2ui-node.json`)
- WXML/AXML contains `<a2ui-node>` recursive tags; `a2ui-modal`'s `trigger`/`content` produce `<view slot="trigger">` / `<view slot="content">` on both platforms.
- Card output contains the real `a2ui-card-highlight` element style (no `::before` dependency); component CSS contains `--a2ui-color-*` tokens.
- `a2ui-icon` compiled output keeps `-webkit-mask-image:url(` and has no `WebkitMaskImage` object key that would lose the prefix.
- All 18 component outputs exist (Text, Image, Icon, Video, AudioPlayer, Row, Column, List, Card, Tabs, Modal, Divider, Button, TextField, CheckBox, ChoicePicker, Slider, DateTimeInput).

## 7. npm Packaging and Clean-Project Build

### 7.1 Package contents

```bash
npm pack --dry-run --json
```

- Package: `@keliyxyz/uni-app-a2ui@0.1.2`
- File count: 54 (includes `README.md`, `README.en.md`, `CHANGELOG.md`, `CHANGELOG.en.md`, the 16 screenshots used by README and `lib/i18n.js`)
- Tarball size: 2,408,942 bytes (about 2.41 MB); unpacked size: 2,645,714 bytes (about 2.65 MB)
- Included: README/CHANGELOG in Chinese and English, `assets/screenshots/` (16 screenshots including media / full-catalog / real-LLM captures), `LICENSE`, `NOTICE`, `lib/index.js`, `lib/index.d.ts`, `lib/i18n.js`, `theme/tokens.css`, all `components/a2ui-*` (including `a2ui-surface`, `a2ui-renderer`)
- Excluded: `examples/`, `tests/`, `scripts/`, `node_modules/`
- Root `devDependencies` (`puppeteer-core`, `miniprogram-automator`) are only for verification scripts and are not packed.

### 7.2 Clean project installation and build

1. `npm pack --pack-destination /tmp/a2ui-pack-011` produced `licat-uni-app-a2ui-0.1.1.tgz`.
2. Demo source (without `node_modules`/`dist`) was copied to `/tmp/a2ui-consumer-011`, with dependency `file:/tmp/a2ui-pack-011/licat-uni-app-a2ui-0.1.1.tgz`.
3. `npm install`: 650 packages installed; `node_modules/@keliyxyz/uni-app-a2ui` was a real directory (not a symlink).
4. `npm run build:mp-weixin`: `DONE Build complete.`; output `a2ui-node.json` contains `"a2ui-node": "./a2ui-node"`.
5. `npm run build:mp-alipay`: `DONE Build complete.`; output `a2ui-node.json` contains `"a2ui-node": "./a2ui-node"`.

The tarball is self-contained for its source, types and theme files; consumers can build both mini programs with easycom alone.

## 8. Real-Device / Manual-Touch Follow-up Checklist

Simulator automation covers core rendering and interactions; still recommended on real devices/manual touch:

1. WeChat and Alipay real devices (iOS/Android): safe areas, keyboard rise, inertial scrolling, touch feedback, Modal overlay/close-button taps.
2. Native controls: DateTimeInput native picker selection/write-back, Slider drag, ChoicePicker filterable search/IME composition, CheckBox touch target.
3. Long lists and performance: 50+ `/destinations` entries, first-screen package size and memory.
4. Media: connect `Video`/`AudioPlayer` to real HTTPS domains, configure allowlists and permissions per platform.
5. Theme: custom host tokens (brand color/fonts/radii) in light and dark modes for contrast and readability.
6. Page back/re-entry and `session.dispose()` + audio context cleanup on unload.

## 9. Known Risks and Follow-up

1. **0.1.x is still a preview**: basic async Agent functions (`callAgentFunction` / `agentFunctionResponse`, pending, timeout, cancellation) are implemented; official A2UI v1.0 schemas, the Basic Catalog validation schema and selected official fixtures are vendored; basic inbound/outbound envelopes, all 117 demo components and strict runtime validation against the Button/Tabs catalog-aware fixtures pass. Full official JSON Schema strict mode (remaining Catalog constraints and the full conformance suite) and custom Catalog registration/codegen remain incomplete; see [Implementation Status](10-implementation-status.md).
2. **Real devices not yet tested**: simulators passed both platforms' core E2E, but real-device WebView/base-library differences still need testing, especially CSS variable inheritance, mask icons and safe areas.
3. **Media components**: the demo includes no remote media; configure valid domains/permissions in the host and retest.
4. **Bundle/performance**: package size and first-screen timings were not recorded in this round.
5. **`uni_modules` distribution**: not generated yet; author/plugin IDs need confirmation.
6. **AppID**: the Alipay demo AppID is the local placeholder `2021000000000000`; replace it with a real AppID before release.
7. **Verification script coupling to the demo**: `verify-wechat.mjs` calls compiled real event handlers and depends on the demo's compiled handler structure; `verify-alipay.mjs` depends on demo text labels and `minicli` DOM output. Update scripts when the demo changes.
8. **npm page and placeholder version**: the npm registry still has the `0.0.0-stage` placeholder; delete it in the npm UI or unpublish it with a 6-digit OTP. 0.1.1 metadata/README display fixes take effect after publication.
9. **CI and Pages not yet executed on GitHub**: workflows are committed, but Actions/Pages must be enabled on the GitHub repository and an npm Trusted Publisher (repository `liCat/uni-app-a2ui`, workflow `release.yml`) configured on npmjs.com before they can run.

## 10. Reproduction Commands

```bash
cd /Users/keli/Documents/a2ui/union-app-a2ui
node --test tests/*.test.mjs
npm ci                                  # root dependencies (verification scripts and VitePress)
npm run type-check
npm run docs:build

cd examples/demo-app
export npm_config_cache=/tmp/a2ui-npm-cache
npm run build:h5
npm run build:mp-weixin
npm run build:mp-alipay
npm run build:app

# H5
cd dist/build/h5 && python3 -m http.server 8765 --bind 127.0.0.1 &
cd /Users/keli/Documents/a2ui/union-app-a2ui
SHOT_DIR=/tmp/a2ui-shots/h5 node scripts/verify-h5.mjs

# WeChat (open logged-in DevTools with automation port 9421 first; see §4.1)
WECHAT_AUTO_PORT=9421 SHOT_DIR=/tmp/a2ui-shots/wechat node scripts/verify-wechat.mjs

# Alipay (wait for IDE to open the project and simulator; see §5.1)
SHOT_DIR=/tmp/a2ui-shots/alipay node scripts/verify-alipay.mjs

# Package
npm pack --dry-run --json
```
