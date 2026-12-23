# Quickstart: Installation, Integration and Three-Platform Builds

English | [简体中文](../11-quickstart.md)

> Version: `@keliyxyz/uni-app-a2ui@0.1.0` (uni-app Vue 3 + Vite)
> Updated: 2026-12-23
> Package: `@keliyxyz/uni-app-a2ui`
> Distribution status: published on the public npm registry; latest version `@keliyxyz/uni-app-a2ui@0.1.2`, installable with `npm install @keliyxyz/uni-app-a2ui`.

## 1. Requirements

- Node.js ≥ 18 (verified on Node 24.11.0 / npm 11.6.1).
- A uni-app Vue 3 project. The demo uses `@dcloudio/*` `3.0.0-5030920261208003`, Vue `^3.4.21`, Vite `5.2.8`, TypeScript `^4.9.4`.
- For mini programs: WeChat DevTools and Alipay Mini Program DevTools, with a usable simulator/login session.
- If npm hits cache permission errors, point npm at a writable cache: `export npm_config_cache=/tmp/a2ui-npm-cache` (used in all commands below).

## 2. Installation

### 2.1 After publishing (recommended)

```bash
npm install @keliyxyz/uni-app-a2ui
```

### 2.2 Local tarball (verified method for this release)

```bash
cd /Users/keli/Documents/a2ui/union-app-a2ui
npm pack --pack-destination /tmp/a2ui-pack
# In your uni-app project:
npm install /tmp/a2ui-pack/licat-uni-app-a2ui-0.1.0.tgz
```

This release was installed from the tarball into a clean temporary project (only the demo source copied). The installed package directory was a real unpacked directory, not a symlink; `npm run build:mp-weixin` and `npm run build:mp-alipay` both succeeded, and recursive `a2ui-node` self-registration was present in both outputs.

## 3. Configure easycom

In `src/pages.json`:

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

Key points:

- Use the wildcard `^a2ui-(.*)` so `a2ui-surface`, `a2ui-node`, `a2ui-text`, etc. resolve to `components/a2ui-*/a2ui-*.vue` inside the package.
- Do not map only `a2ui-surface` / `a2ui-renderer`: the `a2ui-node` template recursively uses `<a2ui-node>`, and the compiler must recognize it through easycom to write the self-reference into compiled `usingComponents`; otherwise child subtrees are silently lost at runtime.
- Never use the old `internal/` path; v0.1.0 has no `components/internal/` directory.

## 4. Minimal Integration

### 4.1 Page template

```html
<template>
  <view :style="pageStyle">
    <a2ui-surface :session="session" surface-id="showcase" :theme="activeTheme" />
  </view>
</template>

<script setup>
import { computed, onBeforeUnmount } from 'vue'
import { createA2uiSession, createTheme, themeToCssVars } from '@keliyxyz/uni-app-a2ui'

const session = createA2uiSession({ locale: 'zh-CN' }) // Built-in copy supports 'zh-CN' (default) and 'en-US'
const activeTheme = createTheme('aurora')
const pageStyle = computed(() => themeToCssVars(activeTheme))

session.ingest([
  {
    version: '1.0',
    createSurface: {
      surfaceId: 'showcase',
      components: [
        { id: 'root', component: 'Column', children: ['card'] },
        { id: 'card', component: 'Card', child: 'body' },
        { id: 'body', component: 'Column', children: ['title', 'name'] },
        { id: 'title', component: 'Text', text: '# Hello, A2UI' },
        { id: 'name', component: 'TextField', label: 'Name', placeholder: 'Enter your name', value: { '@path': '/profile/name' } }
      ],
      dataModel: { profile: { name: '' } }
    }
  }
])

onBeforeUnmount(() => session.dispose())
</script>
```

For multiple surfaces use:

```html
<a2ui-renderer :session="session" :theme="activeTheme" />
```

### 4.2 Handling outbound actions and writing back

```js
const off = session.onOutbound((envelope, metadata) => {
  if (!envelope.action) return
  const { name, surfaceId, context } = envelope.action
  if (name === 'submit_booking') {
    session.ingest({
      version: '1.0',
      updateDataModel: {
        surfaceId,
        path: '/booking/status',
        value: `Reserved for ${context.name}.`
      }
    })
  }
})
// On page unmount: off(); session.dispose()
```

A full runnable example is in [`demo-data.js`](../../examples/demo-app/src/demo/demo-data.js) and [`mock-agent.js`](../../examples/demo-app/src/demo/mock-agent.js).

## 5. Running the Demo

```bash
cd /Users/keli/Documents/a2ui/union-app-a2ui/examples/demo-app
export npm_config_cache=/tmp/a2ui-npm-cache
npm install

# Four build targets
npm run build:h5
npm run build:mp-weixin
npm run build:mp-alipay
npm run build:app
```

Outputs:

| Platform | Command | Output directory |
| --- | --- | --- |
| H5 | `npm run build:h5` | `examples/demo-app/dist/build/h5` |
| WeChat Mini Program | `npm run build:mp-weixin` | `examples/demo-app/dist/build/mp-weixin` |
| Alipay Mini Program | `npm run build:mp-alipay` | `examples/demo-app/dist/build/mp-alipay` |
| App-Vue | `npm run build:app` | `examples/demo-app/dist/build/app` (open in HBuilderX; real-device verification pending) |

### 5.1 H5 local preview

```bash
cd examples/demo-app/dist/build/h5
python3 -m http.server 8765 --bind 127.0.0.1
# Open http://127.0.0.1:8765/#/
```

Demo contents:

- Hero header + three themes (Aurora / Jade / Midnight, live Theme Tokens).
- **Scene**: data-bound greeting, metric Cards, template List trips, booking Modal, wishlist button, action → mock Agent notification.
- **Gallery**: Markdown typography, icons, local cover art, **Media & divider (local Video MP4 + poster / local AudioPlayer MP3 / Divider)**, a full 18-component Basic Catalog list, TextField / ChoicePicker (chips + filterable) / Slider / CheckBox, three Button variants.
- **Form validation**: name, email (required + email), experience plan, DateTimeInput, CheckBox agreement; submit stays disabled until all checks pass; after submit the mock Agent updates the status; reset restores defaults and disables submit again.
- **Live real LLM**: the panel at the top sends a prompt to an OpenAI-compatible `/chat/completions` endpoint (public default `https://text.pollinations.ai/openai` / `openai-fast`; override endpoint/model/key via `window.__A2UI_LLM_CONFIG__`) and renders normalized A2UI messages into a dedicated `ai` surface.

### 5.2 WeChat DevTools

1. Open WeChat DevTools and sign in.
2. Import `examples/demo-app/dist/build/mp-weixin`.
3. AppID uses the test value `touristappid` (or replace `mp-weixin.appid` in `src/manifest.json` and rebuild).
4. Confirm compilation and walk through the demo in the simulator/real-device preview.

> Verified locally on WeChat DevTools 2.01.2510290: simulator real-runtime verification passed (248 component nodes, three themes, Tabs, Modal, List, form submit/write-back/reset; screenshots and results in [Verification Report](13-verification-report.md) §4). Automated method: open with `cli open --project ... --port 9420` (confirm service port when prompted), enable automation with `cli auto --project ... --auto-port 9421 --trust-project`, then run `WECHAT_AUTO_PORT=9421 SHOT_DIR=/tmp/a2ui-shots/wechat node scripts/verify-wechat.mjs`. The script drives compiled real event handlers and captures screenshots; manual physical touch and real-device regression are still recommended.

### 5.3 Alipay Mini Program DevTools

1. Open Alipay Mini Program DevTools and sign in.
2. Import `examples/demo-app/dist/build/mp-alipay`.
3. `src/manifest.json` sets `mp-alipay.appid` to the local verification placeholder `2021000000000000` (so `mini.project.json` no longer uses WeChat's `touristappid`). **Replace it with an authorized Alipay Mini Program AppID before publishing or real-device preview**, then rebuild.
4. Preview and walk through the demo in the simulator.

> Verified locally on Alipay DevTools 3.11.0: simulator real-runtime verification passed (official `minicli simulator dom` real tap/fill + screenshots; three themes, List, Modal, Tabs, TextField, ChoicePicker, CheckBox, submit write-back, reset; see [Verification Report](13-verification-report.md) §5). Startup is slow: after `minicli project open --recreate`, it took about 60s to reach `Project`, and about 50s after `simulator start` to reach `devServerState: DONE`; do not kill the IDE at 20–30s. Verification command: `SHOT_DIR=/tmp/a2ui-shots/alipay node scripts/verify-alipay.mjs`. Automated coverage for the native date/time picker and Slider dragging is limited; manual real-device review is recommended.

## 6. Theme Customization (Quick View)

```js
import { createTheme } from '@keliyxyz/uni-app-a2ui'

const theme = createTheme({
  color: { primary: '#0f766e', background: '#f1f7f4', surface: '#ffffff' },
  typography: { sizeMd: '28rpx', weightSemibold: '600' },
  radius: { lg: '32rpx', xl: '40rpx' },
  shadow: { card: '0 16rpx 44rpx rgba(16, 42, 42, 0.08)' }
})
```

```html
<a2ui-surface :session="session" surface-id="showcase" :theme="theme" />
```

- Preset names are `'aurora' | 'jade' | 'midnight'`; `{ key: 'jade', overrides: {...} }` is also supported.
- For host page chrome using the same tokens, bind `themeToCssVars(theme)` to the root style, or import `theme/tokens.css` and use `.a2ui-theme-*` classes.
- Full token keys and CSS variables: [Theme Tokens](12-theme-tokens.md).

## 7. Tests and Packaging Checks

```bash
cd /Users/keli/Documents/a2ui/union-app-a2ui
node --test tests/*.test.mjs          # 32 tests: core / functions / markdown / artifact graphs / i18n / async protocol / official schemas and catalog-aware / demo LLM
npm run type-check                    # vue-tsc --noEmit for the demo
npm pack --dry-run                    # inspect package contents
npm run docs:build                    # build the bilingual VitePress docs site
```

Current test coverage: theme deep-merge and variable aliases, JSON Pointer pollution protection, nested/escaped `formatString`, template scopes and `@index`, input write-back and `@checks`, action metadata, surface lifecycle and deletion, all 14 catalog functions, Markdown style isolation, recursive registration and 18-component graphs in both builds, complete zh-CN/en-US message dictionaries, `callAgentFunction` / `agentFunctionResponse` async pending, timeout, cancellation, late-response and envelope validation, plus inbound/outbound envelope validation against the vendored official A2UI v1.0 schemas (`schemas/upstream/`), schema-level official fixtures, and validation of all 117 demo components against the official Basic Catalog validation schema.

In addition, the root package includes verification `devDependencies` (`puppeteer-core`, `miniprogram-automator`); run `npm install` before using:

- H5: `SHOT_DIR=/tmp/a2ui-shots/h5 node scripts/verify-h5.mjs` (build H5 and serve it locally first).
- WeChat: `WECHAT_AUTO_PORT=9421 SHOT_DIR=/tmp/a2ui-shots/wechat node scripts/verify-wechat.mjs` (open WeChat DevTools with automation port enabled).
- Alipay: `SHOT_DIR=/tmp/a2ui-shots/alipay node scripts/verify-alipay.mjs` (wait for `project status = Project` and a running simulator; the script calls `simulator restart`).

Current test coverage: theme deep-merge and variable aliases, JSON Pointer pollution protection, formatString nesting/escaping, template scope and `@index`, input write-back and `@checks`, action metadata, surface lifecycle/delete, 14 catalog functions, Markdown style isolation, recursive self-registration and 18-component dependency graphs for both builds.

## 8. Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| npm cache `EPERM` during install | Set `npm_config_cache=/tmp/a2ui-npm-cache` to use a writable cache. |
| Vite config reports `uni is not a function` | Do not add `"type": "module"` to the uni-app project's root `package.json`; keep the official non-ESM package setup. |
| Mini program shows only cards/titles without children | easycom rule does not cover `a2ui-node`, or still points at the old `components/internal/` path. Use the `^a2ui-(.*)` rule in §3 and rebuild. Confirm `"a2ui-node": "./a2ui-node"` exists in `components/a2ui-node/a2ui-node.json` of the output. |
| Rollup cannot find `components/a2ui-node/a2ui-node.vue` | Old package source layout; ensure 0.1.0 or regenerate/reinstall the tarball. |
| WeChat CLI says `IDE service port disabled` | Enable service port in DevTools (Settings → Security) or confirm the CLI prompt. Only needed for automation, not manual import. |
| WeChat simulator blank/first route fails | Ensure DevTools is signed in and use `reLaunch('/pages/index/index')` in automation if the page did not auto-route; manual import + compile normally launches it. |
| Alipay project stays in `Created` or appears slow | First open/compile can take about two minutes. `project open` may exit on timeout while the window keeps starting; keep polling `project status` until `Project`, then `simulator start` and wait for `devServerState: DONE`. If truly signed out, scan the login QR in the IDE. |
| H5 `uni-input` has a double white inner frame | Component rules for `.a2ui-field-input .uni-input-wrapper` etc. make wrappers transparent; check host global styles if overriding them. |
| Modal clipped or positioned incorrectly | Modal uses an in-page `position: fixed` bottom sheet; do not set `transform`/`filter` on ancestors, which create containing blocks. |
| Icons show letter placeholders on old base libraries | Named icons use CSS `mask-image` + SVG data URI with a letter fallback. Upgrade the base library or use `svgPath`/extend icons. |
| Demo should not trigger uni analytics | Demo `src/manifest.json` sets `"uniStatistics": { "enable": false }`; keep it for offline operation. |

## 9. Not Included in v0.1.0

- Async `agentFunctionResponse`/pending resume, full JSON Schema strict validation, custom Catalog codegen.
- `uni_modules` / HBuilderX plugin-market package (author/plugin IDs not yet confirmed).
- iOS/Android real-device and manual physical-touch verification; automated verification for Alipay native date/time picker and Slider dragging.
- Remote media URL and host domain allowlist examples (`Video`/`AudioPlayer` logic exists; the demo has no remote media).

See [Verification Report](13-verification-report.md) for exact evidence and remaining checklist.
