# uni-app-a2ui 开发计划总览

[简体中文](README.md) | [English](en/README.md)

> 规划基线：2026-12-22  
> 目标仓库：[uni-app-a2ui](https://github.com/liCat/uni-app-a2ui)（**2026-12-23 更新：v0.1.0 预览实现、Demo、双端生产构建与微信/支付宝模拟器真实运行时验收已落地**）  
> 协议基线：A2UI **v1.0**（当前规范，规范页标注最后更新 2026-12-15）  
> 文档性质：调研结论 + 可执行开发计划 + 本轮实施记录。01–09 保留中文规划/调研基线；**实际已实现范围、运行方式与验证边界以 [`10-implementation-status.md`](10-implementation-status.md)、[`11-quickstart.md`](11-quickstart.md)、[`12-theme-tokens.md`](12-theme-tokens.md)、[`13-verification-report.md`](13-verification-report.md) 为准**。`10`–`13` 均提供英文版本，见 [`en/README.md`](en/README.md)；01–09 的英文摘要见 [`en/planning-overview.md`](en/planning-overview.md)。许可证已于 2026-12-23 由 GPL-3.0 改为 MIT；01–09 中涉及 GPL-3.0 的表述为规划期历史状态，以仓库 `LICENSE` / `package.json` 为准。

## 0. 实施进展速览（2026-12-23）

- 代码已落地：纯 JS 协议内核（18 组件 + 14 函数 + JSON Pointer + `formatString` + `@checks` + 异步 Agent 函数基础）、Theme Token 系统（云境蓝 / 松石青 / 曜石黑）、组件内置文案 i18n（zh-CN / en-US）、uni-app Vue 3 Demo（主题切换、圆角预设、Token 复制、场景、组件画廊、预约表单 + 离线模拟 Agent）。
- 已通过：`node --test` 28/28（含官方 A2UI v1.0 schema 与 Catalog-aware 校验测试）；Demo `vue-tsc --noEmit`；H5 生产构建与无头 Chrome 交互验收（主题/Modal/Tabs/输入/校验/action 回写/重置）；微信与支付宝小程序生产构建；App-Vue 生产构建；双端构建产物递归节点自注册与 18 组件依赖图静态检查；**微信开发者工具模拟器**真实运行时验收（0.1.1 重新验证：三套主题、List/Tabs/Modal/TextField/ChoicePicker/DateTimeInput/Slider/CheckBox/提交回写/重置）；**支付宝小程序模拟器**真实运行时验收（0.1.0 基线：官方 `minicli simulator dom` 真实 tap/fill）；VitePress 双语文档站构建；0.1.1 `npm pack` 50 文件并在干净项目安装后双端构建成功。
- 未完成/后续：iOS/Android 真机与人工物理触摸未测（App-Vue 仅完成生产构建）；支付宝原生 picker 与 Slider 拖动的自动化覆盖有限；`uni_modules` 发布包、完整官方 JSON Schema 严格模式与自定义 Catalog codegen 留待后续；npm 已发布 `@keliyxyz/uni-app-a2ui@0.1.2`；支付宝 Demo 占位 AppID `2021000000000000` 需在发布前替换。详见 [`13-verification-report.md`](13-verification-report.md)。
- 关键接入修正：easycom 统一为 `^a2ui-(.*)` → `@keliyxyz/uni-app-a2ui/components/a2ui-$1/a2ui-$1.vue`；组件已移至 `components/a2ui-*`（不再有 `internal/`），递归节点在双端产物中自动注册 `"a2ui-node": "./a2ui-node"`。

## 1. 结论先行

**要做的事**：为 `uni-app`（Vue 3、非 `uni-app x`）实现一个原生、可发布的 A2UI Renderer 组件库，让 AI Agent 通过 A2UI v1.0 的声明式 JSON 消息驱动 H5、微信小程序、支付宝小程序和 App-Vue 上的交互界面，而不向客户端下发 HTML、CSS 或可执行脚本。

**最重要的 6 个判断**：

1. **只追 v1.0，不从头兼容旧版**：A2UI 官方已将 v1.0 标为 Current，v0.9.1/v0.9 为 Previous，v0.8 为 Deprecated。新库先做 v1.0；旧版协议适配作为 GA 后的独立 adapter 评估，不进入关键路径。
2. **不能把 Web 动态组件方案直接搬进 uni-app**：`uni-app` 官方文档明确 `<component :is>` 仅 App/H5 支持，微信等小程序不支持；非 H5 端也不支持自定义 `render`、字符串模板、`resolveDynamicComponent`。因此渲染层必须采用**构建期生成静态 `v-if` 分发器 + 递归节点组件**，而不是运行时任意组件名查找。
3. **协议内核与 uni-app UI 解耦**：`core` 用纯 JavaScript（附 `.d.ts` 类型声明）实现消息状态机、JSON Pointer、作用域、表达式、函数、校验与 RPC 状态，不依赖 DOM、`window`、`uni` API 或 `new Function`；`uni-app` 层只做响应式桥接、组件适配、主题和宿主能力。这样核心可在 Node 中做协议一致性测试。
4. **首个正式版本只对 Tier A 平台宣称兼容**：Tier A = H5、微信小程序、**支付宝小程序**、App-Vue（Android/iOS），四者同等作为 v1.0 GA 门禁。尽管 `uni-automator` 官方暂不支持支付宝小程序，也不能把它降级；支付宝需采用 `minidev`/支付宝小程序开发者工具 + 真机验收清单（并调研可自动化方案）补齐证据。抖音/QQ/百度等作为 Tier B 先做构建与人工冒烟，未实测前不得在 `package.json` 中标注“√”。App-nvue、`uni-app x`、Vue 2 明确不进入 v1.0。
5. **先做 5 个技术尖峰再写全量组件**：静态分发与递归节点、表达式/绑定内核、Icon/Markdown/DateTime 的平台能力、`npm + uni_modules` 双轨打包、CI 真机链路。任何一个不成立，都可能改变架构或平台承诺。
6. **参考实现不是依赖**：官方渲染器覆盖 React/Lit/Angular/Flutter/SwiftUI/Jetpack Compose；社区目录截至调研日未见 `uni-app` 渲染器，已有微信小程序渲染器可作行为对照。官方 TypeScript Core SDK（`@a2ui/web_core`）主要服务 Web 渲染器，本项目不预设它能直接满足小程序/uni-app 的无 DOM、无动态代码与体积约束；M0 做可用性复核，默认协议内核自研并复用官方 schema、Basic Catalog 和一致性用例。

## 2. 产品定位与边界

- **产品形态**：一个可安装到 `uni-app` Vue 3 项目的组件库/插件，**npm 与 `uni_modules` 双轨、均为一等发布渠道**（npm 面向 Vue CLI/Vite 与更广泛的社区开发者，`uni_modules` 面向 HBuilderX/插件市场；同一源码与版本构建），包含：
  - A2UI v1.0 协议内核与会话层；
  - Basic Catalog v1.0 的 18 个标准组件、14 个目录函数及协议内置 `@index`；
  - 自定义 Catalog / 自定义组件注册与静态分发器生成器；
  - 可运行示例、模拟 Agent、调试面板与接入文档。
- **不是**：不是 Agent SDK、不是大模型接入框架、不是跨端 UI 设计器，也不在 v1.0 内实现 A2A/MCP/AG-UI 的完整绑定。传输层通过稳定接口解耦，示例只提供最简单可替换实现。
- **成功标准（v1.0.0）**：Tier A 四个平台通过同一套 A2UI v1.0 契约测试与核心场景验收（H5/微信/App-Vue 使用自动化 E2E，支付宝使用 CLI/开发者工具 + 真机验收清单及可行的自动化）；默认 Basic Catalog 能力与官方 v1.0 定义一致；社区用户通过 npm 或 `uni_modules` 安装后，10 分钟内能跑通“消息流入 → 渲染 → 本地输入 → 提交 action → 更新界面”的闭环。

## 3. 推荐架构（一页图）

```text
Agent / 业务后端（任意语言）
        │  A2UI v1.0 JSON 消息 + 传输元数据
        ▼
┌─────────────────────────────────────────────────────────────┐
│ A2uiSession（传输适配层，可替换）                             │
│  ingest(message[]) / onOutbound / capabilities / dataModel   │
└───────────────────────┬─────────────────────────────────────┘
                        │
┌───────────────────────▼─────────────────────────────────────┐
│ packages/core（纯 TS，Node 可测）                             │
│ 消息状态机 · Catalog 注册 · JSON Pointer/Scope · 表达式 AST   │
│ 14+@index 函数 · @checks · action/RPC · 错误与限制             │
└───────────────────────┬─────────────────────────────────────┘
                        │ 快照 + 订阅
┌───────────────────────▼─────────────────────────────────────┐
│ packages/renderer-uni-app（Vue 3）                            │
│ A2uiSurface → 生成的静态 Dispatcher → 递归 A2uiNode           │
│ 18 个 A2ui* 组件 · 主题 tokens · 平台能力适配器              │
└───────────────────────┬─────────────────────────────────────┘
                        │
        ┌───────────────┼────────────────┬───────────────┐
        ▼               ▼                ▼               ▼
   H5 / WebView     微信小程序       支付宝小程序       App-Vue
     (Tier A)        (Tier A)         (Tier A)        (Tier A)
```

**核心数据流**：`createSurface` 建壳 → `updateComponents` 填平铺组件表 → `updateDataModel` 更新数据模型 → 组件按 ID 与作用域解析绑定 → 输入控件只改本地模型 → 用户触发 `action` 才回传 Agent；`sendDataModel=true` 时，在出站消息的传输元数据附带完整数据模型。

## 4. 里程碑与发布节奏

详细任务、估算与验收门槛见 [开发路线图](05-development-roadmap.md) 与 [实施待办清单](07-implementation-backlog.md)。

| 阶段 | 时间 | 目标 | 版本/产物 |
| --- | --- | --- | --- |
| M0 立项与尖峰 | W1–W2 | 冻结范围，验证 5 个架构风险，建立 CI 骨架 | ADR、尖峰报告、四端可运行 Hello Surface |
| M1 协议内核 | W3–W6 | 完成 v1.0 消息/状态/绑定/表达式/函数/RPC 内核 | core 包通过一致性用例 |
| M2 渲染底座 | W5–W8 | 静态分发器、递归节点、动态列表、主题、错误边界 | `v0.1.0-alpha.1`（预览 Catalog，非完整 Basic Catalog） |
| M3 全量组件 | W7–W11 | 18 个组件、14 个函数及 `@index`、自定义组件生成 | 功能完整，进入跨端硬化 |
| M4 交互与安全 | W9–W12 | action、双向函数 RPC、元数据、安全边界 | `v0.5.0-beta.1` |
| M5 跨端与性能 | W11–W14 | Tier A 四端验证（含支付宝专项）、视觉基线、性能/无障碍/安全验证 | 兼容性与性能报告 |
| M6 打包与文档 | W13–W15 | npm 包、`uni_modules`、Demo、文档、发布流水线 | `v0.9.0-rc.1` |
| M7 稳定与 GA | W16–W17 | 5 个工作日 RC 观察、缺陷收敛、合规审计 | `v1.0.0` |
| M8 持续演进 | W18+ | 自定义 Catalog 工具链、旧协议 adapter、更多平台 | 按反馈排期 |
| 缓冲 | W18 | 应对尖峰失败与平台回归 | 不计入承诺范围 |

**工作量基线**：约 **236 人日**（含 16 人日缓冲；其中 npm 双轨发布 +3、支付宝小程序纳入 Tier A +13），参考团队规模 **2.5–3 FTE**（建议按接近 3 FTE 配置），周期约 **17 周**。单人实施预计约 11–12 个月，2 人约 6 个月；均不含大规模视觉改版和法务审批等待。

## 5. 工作区与包规划（暂定）

```text
uni-app-a2ui/
├── docs/                          # 本计划与后续 ADR、接入文档
├── packages/
│   ├── core/                      # npm @keliyxyz/uni-app-a2ui-core（工作名）：纯 TS 协议内核
│   ├── catalog-basic/             # npm @keliyxyz/uni-app-a2ui-catalog-basic（工作名）：Basic Catalog 镜像与函数
│   ├── renderer-uni-app/          # npm @keliyxyz/uni-app-a2ui（主包，已确认）：Vue 3 SFC 渲染器、主题、适配器
│   └── cli/                       # npm @keliyxyz/uni-app-a2ui-cli（工作名）：同步 schema、组件注册与分发器生成
├── uni_modules/<作者ID>-a2ui/     # 插件市场/uni_modules 产物（同一源码与版本构建；ID 在 M0 确定）
├── examples/
│   ├── demo-app/                  # H5 / 微信小程序 / 支付宝小程序 / App-Vue 示例
│   └── mock-agent/                # 离线可复现的消息流
├── tests/
│   ├── conformance/               # 固定版本的上游用例 + 项目契约用例
│   └── e2e/                       # uni-automator 场景
├── tools/                         # 上游同步、分发器一致性检查、发布脚本
└── third_party/                   # 上游 schema/许可与固定 commit 记录
```

## 6. 文档导航

| 文档 | 回答的问题 |
| --- | --- |
| [01 A2UI v1.0 调研笔记](01-a2ui-protocol-study.md) | A2UI 是什么、v1.0 有哪些必须实现的语义、对渲染器意味着什么 |
| [02 uni-app 平台调研笔记](02-uniapp-platform-study.md) | uni-app 组件生态有哪些硬约束、为什么架构不能照搬 Web、打包与测试怎么做 |
| [03 技术架构设计](03-architecture-design.md) | 包边界、状态模型、静态分发器、作用域、主题、安全、公开 API 草案 |
| [04 Basic Catalog 组件与函数矩阵](04-component-catalog-matrix.md) | 18 个组件如何映射到 uni-app、14+1 个函数的语义与验收口径 |
| [05 开发路线图](05-development-roadmap.md) | M0–M8 各阶段任务、估算、负责人、交付物、准出条件和排期 |
| [06 质量、发布与运营方案](06-quality-release-operations.md) | 测试金字塔、CI 矩阵、性能预算、无障碍、安全、版本与发布清单 |
| [07 实施待办清单](07-implementation-backlog.md) | 可逐项领取的 WBS、依赖、估算、验收标准与待确认决策 |
| [08 npm 发布与社区分发方案](08-npm-distribution-plan.md) | npm 包拆分、安装方式、发布流水线、版本标签、社区推广与许可证注意点 |
| [09 支付宝小程序支持专项方案](09-alipay-mini-program-plan.md) | 支付宝纳入 Tier A 后的平台约束、工具链、验证方式、风险与验收清单 |
| [10 实施进展：v0.1.0 可运行实现](10-implementation-status.md) | 本轮实际落地了哪些内核/组件/主题/Demo，和规划范围差多少，下一步是什么 |
| [11 快速开始](11-quickstart.md) | 如何安装、配置 easycom、接入 session/主题、构建 H5/微信/支付宝，以及常见问题 |
| [12 Theme Token 主题系统](12-theme-tokens.md) | 三套预设、全部 Token 与 CSS 变量对照、宿主覆盖方法与平台注意点 |
| [13 验证报告](13-verification-report.md) | 实际测试/构建/E2E/tarball 证据、三端模拟器验证结果与待执行真机/人工走查清单 |
| [English Documentation Index](en/README.md) | English project snapshot, documentation map and conventions |
| [Planning Overview (English)](en/planning-overview.md) | English summary of the Chinese research and planning baseline (01–09) |
| [10 Implementation Status (English)](en/10-implementation-status.md) | What was built for v0.1.0, support matrix, fixed issues and next steps |
| [11 Quickstart (English)](en/11-quickstart.md) | Install, easycom, session/theme wiring, builds, verification scripts and troubleshooting |
| [12 Theme Tokens (English)](en/12-theme-tokens.md) | Full token reference, CSS variables, overrides and platform caveats |
| [13 Verification Report (English)](en/13-verification-report.md) | H5 / WeChat / Alipay simulator evidence, screenshots, packaging and follow-up checklist |

## 7. M0 必须拍板的决策

| 编号 | 决策项 | 建议默认值 | 不决策的影响 |
| --- | --- | --- | --- |
| D-01 | 许可证 | **已确认：MIT（2026-12-23 权利人决定）**；上游 A2UI 为 Apache-2.0，仅作协议参考；第三方图标归属保留在 `NOTICE` | 已决策，按 MIT 发布与分发 |
| D-02 | 平台承诺 | **已确认**：Tier A = H5、微信小程序、支付宝小程序、App-Vue（支付宝为 2026-12-22 新增要求）；Tier B = 抖音/QQ/百度等，标注“未验证” | 影响组件适配深度与测试成本 |
| D-03 | Vue 版本 | 只支持 Vue 3；Vue 2 不进入 v1.0 | 双版本会显著增加 SFC 与测试成本 |
| D-04 | npm scope / 包名 / 插件 ID | npm 与 `uni_modules` 双轨一等；**npm 组件库主包名已确认为 `@keliyxyz/uni-app-a2ui`**；内部拆分工作名 `@keliyxyz/uni-app-a2ui-core`、`@keliyxyz/uni-app-a2ui-catalog-basic`、`@keliyxyz/uni-app-a2ui-cli`（M0 查重并确认公开可发布）；插件 ID 在 DCloud 确认作者 ID 后用 `<authorId>-a2ui` | 主包名已确认；内部包名、`uni_modules` 目录与发布流水线需在 M0 冻结 |
| D-05 | 默认 Catalog 与命名 | 内置官方 Basic Catalog；若未达到完整语义，则先使用预览 Catalog，不冒充官方 `catalogId` | 影响 Agent 互操作与对外承诺 |
| D-06 | 视觉与主题 | 零硬编码品牌色；提供可覆盖 `--a2ui-*` design tokens，默认浅色并预留暗色 | 影响组件设计系统与验收口径 |
| D-07 | 是否提供 Demo Agent | 先提供离线 Mock 消息流 + 可选本地 Node Mock Server；不内置任何 API key | 影响示例范围与隐私边界 |
| D-08 | 数据上报 | 默认零遥测；仅暴露本地诊断事件，由宿主决定是否上报 | 影响隐私声明与安全审查 |

## 8. 调研口径与来源

- **事实来源**：所有关于 A2UI 协议与 uni-app 能力的结论均来自官方站点与仓库，主要链接在每篇笔记末尾列出。A2UI Basic Catalog 摘要在 2026-12-22 从官方仓库 `catalogs/basic/v1/catalog.json` 镜像核对（`protocolVersion: "1.0"`）。
- **建议而非事实**：架构、包名、阶段划分、估算、平台分级和预算均为本项目建议，不能视为官方 uni-app/A2UI 承诺。
- **版本会漂移**：A2UI v1.0 仍在演进（2026-12-15 有更新），所有上游材料必须在 M0 固定 commit，并通过同步脚本与 CI 差异检查；不在运行时从网络解析 `$ref`。
- **复核节奏**：M0 开工前复核一次；GA 前复核一次；此后每季度复核协议版本状态、uni-app 兼容性与插件市场规则。
