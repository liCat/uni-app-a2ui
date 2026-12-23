# Planning Overview (English Summary of Docs 01–09)

English | [简体中文](../README.md)

The original research and planning documents (`01`–`09` in [`../`](../README.md)) are written in Chinese and are kept as the planning baseline. This page gives English readers the key conclusions and links to each source. **Current implementation status is tracked in [10 Implementation Status](10-implementation-status.md)**; where the plan and implementation differ, the status documents `10`–`13` take precedence.

## 01 — A2UI v1.0 Protocol Study

Source: [01 A2UI v1.0 调研笔记](../01-a2ui-protocol-study.md)

- A2UI is a declarative, transport-agnostic protocol: an Agent emits JSON messages that a host renderer turns into native UI; the Agent does not send HTML, CSS or executable scripts.
- Baseline is **v1.0** (Current at planning time; v0.9.x is Previous, v0.8 is Deprecated). New work targets v1.0 only; legacy adapters are out of the initial critical path.
- Core semantics: surfaces, components, data model, bindings (`@path`), template Lists (`@index`), catalog functions, `@checks`, and actions (`event` / `functionCall`).
- The Basic Catalog defines 18 components and 14 catalog functions plus `@index`.
- Security model: treat Agent messages as untrusted data; never inject HTML or evaluate arbitrary code; keep host capabilities explicit.

## 02 — uni-app Platform Study

Source: [02 uni-app 平台调研笔记](../02-uniapp-platform-study.md)

- Target is **uni-app Vue 3**, not Vue 2, App-nvue or uni-app x.
- `<component :is>` is not supported on WeChat and other mini programs; non-H5 platforms also lack custom `render`, string templates and `resolveDynamicComponent`. Therefore the renderer needs **build-time static dispatch** plus a recursive node component.
- easycom is the preferred component distribution mechanism for npm and `uni_modules`; Vue 3 + Vite can compile SFC components from `node_modules` via easycom without the old Vue CLI `transpileDependencies` setting.
- Platform tiers: **Tier A** = H5, WeChat Mini Program, **Alipay Mini Program**, App-Vue (Android/iOS). Tier B platforms (Douyin, QQ, Baidu, etc.) are not promised before verification.

## 03 — Architecture Design

Source: [03 技术架构设计](../03-architecture-design.md)

- **Protocol core decoupled from UI**: state, JSON Pointer, scope resolution, expression functions, validation and outbound actions are pure JS with no DOM or `window` dependency, enabling Node tests.
- **Renderer**: static `v-if` dispatch across supported components + self-recursive `a2ui-node`; no runtime dynamic component lookup.
- **Theme and styling**: all visual values come from Theme Tokens; Agent messages cannot inject arbitrary styles.
- **Host boundary**: transport is an interface (`session.ingest` in, `session.onOutbound` out); host capabilities such as URL opening are explicit callbacks.
- **Packaging**: npm is the primary distribution channel; `uni_modules` is an equal long-term channel, generated from the same source and version.
- Planned package split (working names): core, basic catalog, uni-app renderer and CLI. The current v0.1.0 ships one package, `@keliyxyz/uni-app-a2ui`.

## 04 — Basic Catalog Component and Function Matrix

Source: [04 Basic Catalog 组件与函数矩阵](../04-component-catalog-matrix.md)

- Maps all 18 Basic Catalog components to uni-app implementations and lists required/optional props, visual states and platform caveats.
- Documents semantics and acceptance rules for the 14 catalog functions plus `@index`.
- Current implementation status (what is actually complete or partial) is in [10 Implementation Status](10-implementation-status.md); v0.1.0 covers all 18 components, the 14 functions and `@index`, with a subset of advanced protocol validation/RPC features deferred to v0.2.

## 05 — Development Roadmap

Source: [05 开发路线图](../05-development-roadmap.md)

- Phased plan from M0 (tooling/technical spikes) through M8 (GA): protocol/core, rendering base, components, theme/accessibility, host/integration, packaging, verification and release readiness.
- The plan's estimate (60 tasks, roughly 236 person-days, milestones v0.1-alpha to v1.0.0) is a planning target, not a statement of current effort or completeness.
- Current reality: an implementation-first v0.1.0 MVP has landed early (core, 18 components, themes, demo, H5/WeChat/Alipay simulator verification) while several governance, packaging and protocol items remain open. See [10 Implementation Status](10-implementation-status.md).

## 06 — Quality, Release and Operations

Source: [06 质量、发布与运营方案](../06-quality-release-operations.md)

- Test pyramid: unit/contract tests for the pure core, compiled artifact and platform tests, interaction E2E (H5/WeChat/Alipay), visual baselines and real-device checklists.
- CI/release gates include lint/type/build, unit tests, per-platform builds, tarball install tests and evidence capture for Tier A platforms.
- Performance, accessibility, security review, versioning and release checklists are specified there as targets.
- v0.1.0 currently has 13 Node tests, three verification scripts (`verify-h5`, `verify-wechat`, `verify-alipay`) and a clean-project tarball test; a full CI pipeline is not yet in place.

## 07 — Implementation Backlog

Source: [07 实施待办清单](../07-implementation-backlog.md)

- Extractable WBS with dependencies, estimates and acceptance criteria grouped by milestone.
- Important gates: protocol conformance, security, Tier A acceptance and release readiness.
- For current status use [10 Implementation Status](10-implementation-status.md) and [13 Verification Report](13-verification-report.md), not the checklist state in the original plan.

## 08 — npm Distribution and Community Plan

Source: [08 npm 发布与社区分发方案](../08-npm-distribution-plan.md)

- npm + `uni_modules` dual-track distribution; easycom maps `^a2ui-(.*)` to the package's `components/a2ui-*/a2ui-*.vue` SFCs.
- Release process covers versioning, CHANGELOG, license/notice files, tarball inspection and clean-project installation verification.
- v0.1.0 has verified local `npm pack` output and a clean-project install/build; it has **not** been published to the public npm registry and no `uni_modules` package has been generated yet.
- Current package `files` include `components`, `lib`, `theme`, README/CHANGELOG in Chinese and English, LICENSE and NOTICE.

## 09 — Alipay Mini Program Plan

Source: [09 支付宝小程序支持专项方案](../09-alipay-mini-program-plan.md)

- Alipay is a **Tier A** platform and must pass the same core scenario/theme/token expectations as H5 and WeChat.
- Toolchain constraints: Alipay DevTools/minicli, login/authorization, appid configuration, slow first project open/compile, and limited DOM automation for native controls.
- Current verification: production build and artifact graph checks pass, and official `minicli simulator dom` real tap/fill verification passes (themes, List, Modal, Tabs, TextField, ChoicePicker, CheckBox, submit write-back, reset). See [13 Verification Report](13-verification-report.md) §5.
- Native date/time picker selection and Slider dragging were not automated in Alipay; manual/real-device checks remain on the follow-up list.

## How to Read These Together

1. Start with [10 Implementation Status](10-implementation-status.md) to see what exists today.
2. Use [11 Quickstart](11-quickstart.md) to integrate and build.
3. Use [12 Theme Tokens](12-theme-tokens.md) to customize the visual system.
4. Use [13 Verification Report](13-verification-report.md) to see exactly what was verified and what remains.
5. Use the Chinese planning docs `01`–`09` when you need the full original research, estimates, WBS or long-term roadmap.
