# uni-app-a2ui Documentation

English | [简体中文](../README.md)

> Protocol baseline: A2UI **v1.0**
> Repository: <https://github.com/liCat/uni-app-a2ui>
> Package: `@keliyxyz/uni-app-a2ui@0.1.0`
> Last updated: 2026-12-23

`@keliyxyz/uni-app-a2ui` is an A2UI v1.0 renderer and component library for **uni-app (Vue 3)**, built for H5, WeChat Mini Program and Alipay Mini Program (Alipay is a Tier A platform alongside H5, WeChat and App-Vue). It renders native interfaces from declarative A2UI messages, with a restrained and versatile Theme Token system for deep host customization.

## Current Snapshot

| Area | Status |
| --- | --- |
| Protocol core | Pure JS `createA2uiSession`, 14 Basic Catalog functions + `@index`, JSON Pointer, template List, `@checks`, actions, basic async Agent function calls (`callAgentFunction` / `agentFunctionResponse`, pending/timeout/cancel) |
| Components | 18 Basic Catalog components implemented for uni-app |
| Themes | Aurora (default), Jade and Midnight presets; all tokens overridable |
| Demo | `examples/demo-app` (uni-app Vue 3 + Vite) with theme switching, radius presets, token CSS copy, scene, full 18-component gallery (local Video / AudioPlayer / Divider), validated form, offline mock Agent and a **live real-LLM A2UI generation panel** |
| H5 | Production build + headless-Chrome interaction verification passed (re-run for 0.1.1) |
| WeChat Mini Program | Production build + real WeChat DevTools simulator runtime verification passed (re-verified for 0.1.1) |
| Alipay Mini Program | Production build + official `minicli` simulator DOM-automation verification passed (0.1.0 baseline) |
| App-Vue | Production build passed; HBuilderX / real-device runtime pending |
| Tests | 32/32 (`node --test tests/*.test.mjs`, including official A2UI v1.0 schemas, catalog-aware validation and demo LLM tests) + `vue-tsc --noEmit` |
| Docs | Bilingual docs live in `docs/` and build with VitePress (`npm run docs:build`) |
| Packaging | 0.1.1 `npm pack` tarball (50 files) installs and rebuilds both mini programs in a clean project; 0.1.2 is published on npm as `@keliyxyz/uni-app-a2ui` |
| Not yet done | iOS/Android real-device and physical-touch verification; `uni_modules` package; full official JSON Schema strict mode and custom Catalog codegen |

Full evidence is in [the verification report](13-verification-report.md), with machine-readable results in [`../evidence/`](../evidence/) and screenshots in [`../assets/`](../assets/).

## Documentation Map

| Document | What it answers |
| --- | --- |
| [10 Implementation Status](10-implementation-status.md) | What was actually built for v0.1.0, how it maps to the plan, and what remains |
| [11 Quickstart](11-quickstart.md) | How to install, configure easycom, create a session/theme, and build/run H5, WeChat and Alipay |
| [12 Theme Tokens](12-theme-tokens.md) | All token groups, presets and CSS variables, host overrides and platform caveats |
| [13 Verification Report](13-verification-report.md) | Tests, builds, H5/WeChat/Alipay simulator evidence, screenshots and remaining checks |
| [Planning Overview](planning-overview.md) | English summary of the Chinese research/planning baseline (docs 01–09) |

### Chinese planning baseline

Documents `01`–`09` in [`../`](../README.md) are the original Chinese research and planning baseline. They are intentionally kept as historical planning material; where they differ from the implementation, the current status documents (`10`–`13`) take precedence. English readers can start with the [Planning Overview](planning-overview.md), which summarizes each of those documents.

### Library README and changelog

- [Library README (English)](../../README.en.md) · [中文](../../README.md)
- [Changelog (English)](../../CHANGELOG.en.md) · [中文](../../CHANGELOG.md)

## Quick Start

```bash
cd union-app-a2ui/examples/demo-app
npm_config_cache=/tmp/a2ui-npm-cache npm install
npm run build:h5
npm run build:mp-weixin
npm run build:mp-alipay
```

See the [Quickstart](11-quickstart.md) for installation in an existing uni-app project, easycom configuration, session wiring and theme customization.

## Important Notes

- **easycom rule**: use `^a2ui-(.*)` → `@keliyxyz/uni-app-a2ui/components/a2ui-$1/a2ui-$1.vue`. Do not map only `a2ui-surface`: the recursive `a2ui-node` must resolve through the same rule so the compiler writes its self-registration into `usingComponents`.
- **npm status**: v0.1.0 has been packed and verified as a local tarball; it has not been published to the public npm registry yet.
- **Alipay AppID**: the demo uses placeholder `2021000000000000` for local simulator verification. Replace it with an authorized Alipay Mini Program AppID before publishing or real-device preview.
- **Verification boundaries**: WeChat simulator verification drives compiled event handlers in the real AppService and captures screenshots; Alipay uses official `minicli simulator dom` real tap/fill input. Neither replaces iOS/Android real-device and manual touch testing.
- **License**: project code is MIT; icon paths are from Lucide (ISC) with attribution in `NOTICE`.
