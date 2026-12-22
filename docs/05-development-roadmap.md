# uni-app-a2ui 开发路线图与实施计划

> 版本：规划基线 v1.0（2026-12-22）  
> 关联文档：[总览](README.md) · [协议调研](01-a2ui-protocol-study.md) · [平台调研](02-uniapp-platform-study.md) · [架构设计](03-architecture-design.md) · [组件/函数矩阵](04-component-catalog-matrix.md) · [质量与发布](06-quality-release-operations.md) · [实施待办](07-implementation-backlog.md) · [npm 发布方案](08-npm-distribution-plan.md) · [支付宝小程序专项方案](09-alipay-mini-program-plan.md)

## 1. 计划假设

1. **协议**：A2UI v1.0 + 官方 Basic Catalog v1.0；Kickoff 当日再次确认官网仍以 v1.0 为 Current，并固定上游 commit。
2. **平台**：Tier A = H5、微信小程序、**支付宝小程序**、App-Vue Android/iOS（支付宝为 2026-12-22 用户明确要求，与其余 Tier A 同等发布门禁）；Tier B = 抖音/QQ/百度等，只做编译与人工冒烟；Tier C（nvue、uni-app x、Vue 2 等）不支持。
3. **团队**：参考团队 2.5–3 FTE——Tech Lead/架构 0.5、Core TS 工程师 1、uni-app/Vue 工程师 1、前端/自动化测试 0.5、设计与文档 0.25（可兼任）。若无此配置，按第 8 节换算周期。
4. **估算单位**：人日（pd）= 1 名熟悉项目成员 1 个工作日；总量约 236 pd（含 16 pd 缓冲；其中 npm 双轨 +3、支付宝小程序纳入 Tier A +13），估算误差约 ±20%，不是对外交付承诺。
5. **工作方式**：2 周迭代、主干开发 + 短生命周期分支；每个里程碑按 G0–G7 准出，不满足门槛则不得进入对外发布阶段。
6. **前置依赖**：DCloud 作者 ID/插件 ID、许可证决策、至少一台可跑微信开发者工具、支付宝小程序开发者工具/`minidev` 和 Android/iOS 模拟器的构建机器、GitHub Actions 与自托管 runner 的可用性。

## 2. 版本节奏与里程碑

| 里程碑 | 目标周 | 对外版本 | 核心结果 | 准出门槛 |
| --- | --- | --- | --- | --- |
| **M0** 立项与尖峰 | W1–W2 | 无（内部骨架） | 冻结范围/平台/许可证方向；5 个技术尖峰有结论；CI 可跑 | G0：ADR 签署 + Hello Surface 四端可跑（含支付宝）+ 基线与风险清单 |
| **M1** 协议内核 | W3–W6 | 内部 core 预发布 | v1.0 消息、Catalog、绑定、表达式、函数、RPC 状态完整 | G1：官方一致性用例/项目契约通过；core 无平台依赖/无动态代码；分支覆盖 ≥90% |
| **M2** 渲染底座 | W5–W8 | `v0.1.0-alpha.1` | 静态分发器、递归节点、动态列表、主题、错误边界、基础 8 组件 + 预览 Catalog；含支付宝预览链路 | G2：Tier A 四端可渲染嵌套 surface、更新与删除；无 P0 架构阻塞 |
| **M3** 全量组件与函数 | W7–W11 | 内部 beta 候选 | 18 组件 + 14 函数 + `@index` 全量实现；自定义组件 codegen | G3：组件/函数矩阵全部有实现与契约测试；高风险项（Icon、Markdown、DateTime、Modal 等）有结论 |
| **M4** 交互、同步与安全 | W9–W12 | `v0.5.0-beta.1` | action、双向 RPC、sendDataModel、能力元数据、URL/深度/大小安全 | G4：协议功能完备；安全用例通过；RPC 竞态/超时/错误测试通过 |
| **M5** 跨端硬化 | W11–W14 | 无新功能，持续预发布 | E2E、支付宝专项验证/真机走查、视觉基线、性能优化、无障碍、安全/fuzz、Tier B 冒烟 | G5：Tier A 四端验收证据齐全；无未解决的 P0/P1；性能/无障碍/兼容报告完成 |
| **M6** 打包与文档 | W13–W15 | `v0.9.0-rc.1` | npm 包、`uni_modules` 制品、双工程示例、四端 Demo、完整文档、发布流水线 | G6：干净环境安装通过；RC 制品冻结；文档/插件素材可提交 |
| **M7** 稳定与 GA | W16–W17 | `v1.0.0` | RC 观察 ≥5 个工作日，缺陷收敛，许可证/安全/文档审计，正式发布 | G7：Tier A 全部门禁通过；官方直接依赖无违规；GA 发布清单签署 |
| **M8** 持续演进 | W18+ | 按版本 | 自定义 Catalog 增强、旧协议 adapter、更多平台验证、社区生态集成 | 以用户反馈与协议演进重新立项 |

**内测/预览版本说明**：

- `v0.1.0-alpha.1` 使用**预览 Catalog**（仅 8 个组件），不得标注官方 Basic Catalog 兼容。
- `v0.5.0-beta.1` 起功能面完整，但对外仍标注 beta，平台字段只写实测通过项。
- `v0.9.0-rc.1` 功能/接口/文档冻结，仅修 P0/P1 缺陷。
- `v1.0.0` 以 G7 全部通过为前提；如果 M0/M3 发现 `Icon.svgPath` 等必要能力在 Tier A 无法满足，则按 [04 兼容性声明口径](04-component-catalog-matrix.md#4-官方-basic-catalog-兼容性声明口径) 降级为预览/子集 Catalog 发布，不降低命名标准冒充官方。

## 3. 甘特式排期（按周）

> 符号：`█` 主要投入；`▒` 收尾/评审/并行验证；`·` 不投入。

| 工作流 | W1 | W2 | W3 | W4 | W5 | W6 | W7 | W8 | W9 | W10 | W11 | W12 | W13 | W14 | W15 | W16 | W17 | W18 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| M0 立项/尖峰 | █ | █ | | | | | | | | | | | | | | | | |
| M1 协议内核 | | | █ | █ | █ | █ | | | | | | | | | | | | |
| M2 渲染底座 | | | | | █ | █ | █ | █ | | | | | | | | | | |
| M3 全量组件/函数 | | | | | | | █ | █ | █ | █ | █ | | | | | | | |
| M4 交互/安全 | | | | | | | | | █ | █ | █ | █ | | | | | | |
| M5 跨端/性能/质量 | | | | | | | | | | | █ | █ | █ | █ | | | | |
| M6 打包/文档/发布 | | | | | | | | | | | | | █ | █ | █ | | | |
| M7 RC/GA | | | | | | | | | | | | | | | ▒ | █ | █ | |
| M8 持续演进 | | | | | | | | | | | | | | | | | | ▒ |
| 评审/缓冲 | ▒ | ▒ | ▒ | ▒ | ▒ | ▒ | ▒ | ▒ | ▒ | ▒ | ▒ | ▒ | ▒ | ▒ | ▒ | ▒ | ▒ | █ |

**关键路径**：`M0-03 四端静态分发/递归尖峰 + M0-06 npm/uni_modules 双形态尖峰` → `M1-04 消息处理器` + `M1-02 校验器` → `M2-03 生成分发器/递归节点` → `M3 组件实现` → `M5-02 三端 E2E` + `M5-08 支付宝专项验证` → `M6-01 npm + uni_modules 打包` → `M7 RC 观察`。任何一环延期直接顺延 GA；图标/Markdown/DateTime 等平台尖峰若在 M0 失败，也走关键路径重新评估范围。

## 4. 分阶段详细计划

### M0：立项、架构验证与工程基线（W1–W2，16 pd）

**目标**：用最小成本证伪/证实架构，避免在 5 个高风险点未明前投入 18 个组件。

**输入**：本计划文档集、官方 A2UI 站点与仓库、uni-app 官方文档、团队可用设备和 CI 资源。

**工作项**：

1. **范围与平台冻结**：确认 Tier A（H5、微信小程序、支付宝小程序、App-Vue）/B/C、Vue 3、非目标；确定 `D-01` 至 `D-08`  Default；记录成功指标（四端 Hello Surface、官方用例通过等）。
2. **上游基线固定**：拉取 A2UI 仓库固定 commit/tag，复制必要 schema/conformance 资料到 `third_party/a2ui/`，记录 SHA、来源、LICENSE/NOTICE（上游 Apache-2.0；注意本仓库当前 GPL-3.0）；脚本校验同步差异。
3. **尖峰 S0-1：静态分发与递归**：在两个全新 uni-app Vue 3 工程（CLI/Vite 与 HBuilderX）中，用静态 `v-if` 分发器 + 自引用 `A2uiNode` 渲染 3 层嵌套、动态列表、更新单个节点；H5/微信/支付宝小程序/App-Vue 分别记录编译产物、报错、限制、可行备选。
4. **尖峰 S0-2：表达式/绑定内核**：在 Node 实现最小 JSON Pointer/作用域/`formatString` AST 原型，跑通绝对/相对路径、嵌套函数、`@index`，验证不用 `eval` 可行；评估小程序 JS 引擎的 syntax/Symbol/Unicode 限制。
5. **尖峰 S0-3：平台控件高风险项**：分别在 H5/微信/**支付宝小程序**/App-Vue 验证 `rich-text` 安全子集、Icon 命名图标与 `svgPath`、`openUrl` 平台行为、DateTimeInput 组合 picker、AudioPlayer/Video/Modal 叠加；支付宝需额外验证 `input.controlled`（1.9.0+）、`cover-view` 不嵌套/无 `scroll-top`、picker UI 差异与 `rich-text` 行为；每项给出“可行方案/降级方案/所需额外工期”的书面结论。
6. **尖峰 S0-4：工程与双轨打包**：分别在空的 `uni_modules/<id>/` 与 `npm pack` 生成的 tarball 中放最小 easycom 组件和预构建 JS，验证 HBuilderX 工程与 Vue 3 + Vite CLI 工程均可通过 easycom 直接使用，并均能构建 H5/微信/支付宝/App-Vue；检查条件编译、按需打包、`package.json` 新平台 schema 对 HBuilderX 最低版本的要求，以及 npm scope/包名可发布性。
7. **CI 与测试基线**：建立 lint/typecheck/unit/build H5 流水线；验证微信开发者工具 CLI 与 App 模拟器可在自托管 runner 启动；验证 `pnpm build:mp-alipay`/HBuilderX 支付宝构建、`minidev` 可用性与登录/二维码授权在 CI/真机验收中的边界，记录冷启动基线。
8. **G0 评审**：输出 5 份尖峰报告 + ADR（至少 ADR-01/02/05/06/07）+ 修订后的范围、排期与风险登记；所有未决问题指定 Owner 与截止时间（建议 W3 前）。

**交付物**：可运行的四端 Hello Surface 示例（npm tarball 与 `uni_modules` 两种形态）、`docs/adr/` 决策记录、`third_party/a2ui/SOURCE.lock`、CI 骨架、风险登记表、支付宝工具链验证记录、冻结的接口命名与包名草案。

**G0 准出条件**：

- 静态分发器 + 递归 `A2uiNode` 在 Tier A 的 H5/微信小程序/支付宝小程序/App-Vue 各跑通一次，备选方案明确；
- 最小 easycom 组件能以 `npm pack` tarball 与 `uni_modules` 两种形态在全新 CLI/Vite 与 HBuilderX 工程安装并构建；npm scope/包名可发布性有结论；
- 官方上游 commit 固定且许可证归属记录完成；
- 高风险项都有明确“做/不做/降级/需要多少天”的结论；
- CI 至少能自动执行 `lint + typecheck + unit + H5 build`，能构建支付宝小程序产物，并有一条手动触发/夜间运行的微信 E2E 链路；支付宝真机/模拟器验收路径明确；
- 没有阻塞 M1 的未决产品/技术问题。

### M1：A2UI v1.0 协议内核（W3–W6，38 pd）

**目标**：`packages/core` 能以纯 TS 在 Node 中正确接收/处理 v1.0 消息并维护多个 surface 的数据/组件状态，函数与 RPC 状态机可独立测试。

**工作项（详见 [07 实施待办](07-implementation-backlog.md)）**：

1. 仓库/包管理/TS 配置/构建/测试与发布工具链（M1-01）。
2. 官方 schema 入库、校验器（运行时无代码生成）、UAX #31 标识符校验、Catalog 加载/注册/混合 Catalog 解析（M1-02、M1-05）。
3. JSON Pointer、SurfaceStore、作用域链与模板循环基础；值更新/删除/根替换与安全限制（M1-03）。
4. `createSurface`/`updateComponents`/`updateDataModel`/`deleteSurface`/`callRendererFunction`/`agentFunctionResponse` 处理与错误码（M1-04）。
5. `DynamicValue` 解析与强转；表达式解析/解释器；Catalog 限定解析（M1-06）。
6. 14 个 Basic 函数 + `@index`、ValidationResult、`openUrl` 等；函数权限与异步框架（M1-07）。
7. 出站 `action`/`callAgentFunction`/`rendererFunctionResponse`/`error` 构造、RPC 关联/超时/取消（M1-08）。
8. 接入官方一致性用例（先做映射适配，不允许修改上游用例掩盖失败）；补充缺失的边界用例和 fuzz。

**技术门槛**：

- `packages/core` 的 public API 不依赖 Vue/uni/DOM；`pnpm --filter core test` 在 Node 20/22 兼容环境（以 M0 锁定为准）通过；
- 官方 conformance/core 全部适用用例通过；对不适用项有明确书面说明，不得静默 skipped；
- `core` 分支覆盖率目标 ≥90%（生成代码、类型声明不计入）；不使用 `eval`/`new Function`（CI 扫描）；
- RPC 关联、超时、重复响应、删除后响应、权限拒绝等状态机用例完整。

**G1 准出**：以上全部满足 + 代码评审通过 + 无未决 P0 协议语义问题；冻结 core 公共接口 v1 草案供 M2 使用。

### M2：uni-app 渲染底座（W5–W8，30 pd）

**目标**：在 Tier A 上渲染最小但完整的 A2UI 流（只启用预览组件子集），验证响应式/递归/动态列表/更新删除/错误隔离。

**工作项**：

1. `A2uiSession` 公开 API 与 Vue 3 bridge；`a2ui-surface` / `a2ui-renderer` 骨架；`provide/inject` 上下文。
2. 构建期组件注册表与静态分发器生成器；`A2uiNode` 自递归与子树 key/scope 传递；生成物 CI 检查。
3. 主题 token 基础、默认样式、字体/间距/圆角/响应式布局；主题可覆盖基线。
4. 预览 Catalog 的 8 个组件：Text（先纯文本）、Row、Column、Card、List（静态+模板）、Button、TextField、Image；不需要全部高级属性，但基础行为必须通过契约。
5. 动态列表模板：相对路径、绝对路径、`@index`、嵌套列表；节点更新只重算受影响子树；输入焦点保持。
6. 渐进渲染（root 未到/数据缺失/未知组件占位）、节点错误边界、`deleteSurface` 清理。
7. 预览示例 Demo（H5/微信/支付宝小程序/App-Vue 各跑通），打包成内部 `uni_modules` 供 M6 前置验证。
8. 支付宝小程序预览链路专项：在支付宝开发者工具/`minidev` 中跑通 8 个预览组件、easycom、样式 tokens、受控输入与动态列表，记录平台差异（对应 M2-09）。

**G2 准出**：

- H5、微信小程序、支付宝小程序、App-Vue 实际运行：一条 `createSurface` + inline/分离 components + dataModel + updateDataModel + deleteSurface 流程通过；
- 3 层嵌套、静态列表 + 模板列表 + 嵌套列表、单节点更新保持焦点，四端通过；
- 主题可覆盖且 Agent 无法注入颜色/样式；
- 无 P0 架构阻塞；M0 备选方案若被触发，已完成切换并更新排期。

### M3：全量组件、函数与扩展能力（W7–W11，49 pd）

**目标**：18 个组件、14+`@index` 函数、Markdown、自定义组件 codegen 全部实现，进入功能完整状态。

**工作项**：

1. 设计基线：默认主题 tokens、字号/间距/圆角/焦点环/错误态；与设计师确认组件默认视觉（不绑定任何品牌）。
2. 媒体组：Image 全 `fit`/`variant`、Icon（命名图标 + `svgPath` 结论，含支付宝验证）、Video、AudioPlayer 生命周期/错误。
3. 表单组：Button 全 variant/禁用/键盘、TextField 4 variant、CheckBox、ChoicePicker 组合矩阵、Slider、DateTimeInput；全部双向绑定与 `@checks` UI；支付宝的 `input.controlled`/picker 差异按平台适配器处理。
4. 结构组：Divider、Tabs、Modal（遮罩/返回键/多实例/与媒体叠加）；列表窗口化初版。
5. `A2uiMarkdown` 安全子集渲染；XSS 用例与快照。
6. 自定义 Catalog/组件注册 + codegen 工作流与 `--check`；提供 FlightCard 示例与最小文档。
7. 支付宝小程序专项适配：18 个组件在支付宝开发者工具/真机逐项验证，修复支付宝独有差异（`input.controlled`、`rich-text`、`picker`、`cover-view`/Modal+Video、`svgPath`、`openUrl`、CSS tokens），平台补丁集中在 `adapters/mp-alipay`（对应 M3-10）。
8. 组件契约测试与文档补齐；高风险平台结论回写组件矩阵；四端验收清单完成。

**G3 准出**：

- 18 个组件全部可被静态分发；`04 矩阵` 中每个 P0/P1 验收点有测试或书面平台差异结论（四端，含支付宝）；
- 14+`@index` 函数在 core 与 UI 间端到端可用（至少代表场景：必填/校验联动、格式化显示、动态列表索引、openUrl）；
- 若 Icon `svgPath` 等能力未达 Tier A，触发 [04 的兼容性声明降级策略](04-component-catalog-matrix.md#4-官方-basic-catalog-兼容性声明口径)，并更新对外口径；
- 自定义组件生成器在一个全新示例工程可复现。

### M4：交互、同步、安全与传输（W9–W12，21 pd）

**目标**：完成 v1.0 读写闭环、远程函数与安全边界，达到 beta 功能完整性。

**工作项**：

1. `action` 派发全链路：事件/函数动作、`context` 绑定解析、`userMessage`、timestamp、catalogId、错误处理、pending 反馈。
2. 能力元数据 `a2uiRendererCapabilities` 与 `sendDataModel` 数据模型元数据构造、出站 hook、多 surface/多 Agent 路由测试。
3. `callAgentFunction` 全链路：pending/加载态、响应应用、超时/迟到响应/重复 ID、动作失败恢复；可测试的 mock transport。
4. `callRendererFunction`：权限、`requiresUserActivation`、参数 schema 校验、void/null、失败码；JSON Pointer/正则原型污染/深度等安全策略落地；支付宝 `openUrl`/剪贴板/返回键适配与验证。
5. transport 接口与 `InMemoryTransport`/JSONL 解析示例；与宿主直接 `ingest` 模式。
6. 安全测试集、错误码/诊断映射；更新 README API 草案。

**G4 准出**：

- 闭环 Demo：输入 → 本地模型即时更新 → Button action（或 agent function）→ Agent 返回 `updateComponents/updateDataModel` → UI 更新；覆盖 H5/微信/支付宝/App-Vue 四端；
- 所有 v1.0 消息类型至少有 1 条成功路径 + 主要失败路径测试；
- 安全用例（URL scheme、原型污染、深度、非法 RPC、超限）全绿；
- 无未解决 P0 协议/安全缺陷。

### M5：跨端硬化、性能、无障碍与质量（W11–W14，29 pd）

**目标**：把“功能可用”提升为“可发布质量”。

**工作项**：

1. 四端构建矩阵（CLI + HBuilderX）与单元/组件测试扩展到全部 18 组件。
2. `uni-automator` E2E（H5/微信/App-Vue）：主流程、嵌套列表、表单校验、Tabs/Modal、媒体、RPC/异步、删除/重建等 ≥20 条核心场景；微信/App 在专用 runner/nightly 运行。
3. 视觉基线：H5 Chromium/WebKit 截图对比；微信/支付宝/App 关键页面截图集与人工评审记录。
4. 性能基准与优化：50/200/500 组件、100/1000 列表项、连续数据更新、输入延迟、长列表滚动、内存/清理；覆盖 H5/微信/支付宝/App-Vue，达到第 6 节预算。
5. 无障碍：H5 axe/人工键盘/读屏，微信/支付宝/App 读屏检查；`@accessibility` 全字段覆盖；修复 P0/P1 问题。
6. 安全/fuzz/兼容性回归；升级/降级兼容；Tier B（抖音/QQ/百度等）编译冒烟并产出平台兼容报告。
7. **支付宝小程序专项验证**：`minidev`/支付宝小程序开发者工具构建、模拟器/真机预览、≥20 条核心场景人工/可行自动化验收、性能与重点组件真机走查、清理泄漏检查、证据归档（对应 M5-08）。
8. RC 前 bug bash：按严重级清理缺陷。

**G5 准出**：

- Tier A 四端验收证据齐全：H5/微信/App-Vue 自动化 E2E 全绿；支付宝完成 CLI/开发者工具构建、核心场景验收清单与真机走查（自动化可行部分已接入），允许有清单化人工项但须在 RC 前完成并由非实现者复核；
- 无未解决的 P0/P1 缺陷；已知问题表完整；
- 性能/无障碍/安全/兼容报告签字。

### M6：打包、文档、示例与发布准备（W13–W15，23 pd）

**目标**：让外部开发者可以“拿到即用”，并具备可重复发布能力。

**工作项**：

1. **npm + `uni_modules` 双轨构建**：npm 包（`core`、`catalog-basic`、`uni-app`、`cli` 工作名）使用 `exports`/`files`/`sideEffects`/`publishConfig` 与 README/LICENSE；`uni-app` 包保留可编译 SFC、预构建 JS、样式与类型声明；`uni_modules/<authorId>-a2ui/` 含 easycom 组件、预构建 JS、静态资源、package/readme/changelog/license。两套产物由同一 commit/版本生成并做内容校验，清理 source map/开发文件/密钥。
2. 双渠道接入验证：全新 HBuilderX 工程（安装 `uni_modules` 或 npm）与全新 uni-app CLI/Vue3 工程（从 `npm pack` tarball 安装）按 README 运行 Demo；确认 easycom 映射、H5/微信/支付宝/App 构建、条件编译与按需打包；记录实际命令/截图。
3. Demo 应用：至少 5 个场景——行程卡片/动态表单校验/列表模板/标签页+弹层/远程函数 pending；离线 Mock Agent 可复现；H5/微信/支付宝/App 四端可运行。
4. 文档：快速开始、消息接入、公开 API、主题定制、自定义 Catalog/组件、平台兼容矩阵、已知限制、FAQ、升级指南、安全说明。
5. 发布流水线：版本号/changesets 或等价机制、构建制品校验和、CHANGELOG、Git tag、GitHub Release；npm 发布 dry-run（发布顺序、dist-tag、2FA/trusted publishing、包名查重、依赖版本改写）、双渠道制品一致性与回滚演练。
6. 插件市场素材：名称/简介/关键词/截图/演示工程/隐私与权限声明/平台兼容配置；提交预演（不实际发布直到 G7）。

**G6 准出**：

- npm tarball 与 `uni_modules` 两种形态在干净环境、Tier A 四端安装构建通过；无 P0 安装/构建问题；
- 文档 100% 与当前 API/行为一致（Doc Review 由非作者完成）；
- RC 制品与版本号/许可证/依赖清单冻结。

### M7：RC 稳定与 GA（W16–W17，14 pd）

**目标**：以低风险发布 `v1.0.0`。

**工作项**：

1. 发布 `v0.9.0-rc.1` 到内部/受限渠道，至少 5 个工作日真实观察（示例工程、内部试用、issue 响应），并在四端安装路径验证。
2. 只修 P0/P1 缺陷；每次修复带回归用例；非必要不新增 API。
3. 发布前审计：官方一致性最终运行；许可证/NOTICE/依赖许可；安全复核；README/插件页与真实平台能力一致；版本/变更日志/制品签名/校验和。
4. GA 发布：GitHub tag/release、npm 公共包（按依赖顺序、`latest` dist-tag）、插件市场提交、示例部署/发布公告；保留发布证据（CI 运行 ID、npm 包校验和、截图、报告）。
5. 发布后首周值班：监控 issue、回滚/撤回流程验证、更新路线图。

**G7 准出**：

- RC 观察期内无未解决 P0/P1；
- Tier A 全部发布门禁（见 [06 发布清单](06-quality-release-operations.md#9-发布清单)）通过并留档；
- 对外文档中的兼容声明与实际证据一一对应；
- 许可证/合规/npm 页面与插件市场资料审核通过；npm 与 `uni_modules` 两种安装路径均完成四端发布后抽检；`package.json`/插件市场平台字段中支付宝小程序标注“√”有验收证据支撑。

### M8：GA 后演进（W18+，按反馈立项）

候选优先级（非承诺）：

1. 自定义 Catalog 工具链增强（类型生成、schema 同步、示例库）。
2. Tier B 平台逐一验证并升级兼容声明。
3. v0.9.1 legacy adapter。
4. App-nvue 或 uni-app x 独立技术预研（需单独立项与预算）。
5. 可选传输适配器（WebSocket/SSE、A2A/MCP/AG-UI 示例）。
6. 主题市场/暗色模式、i18n locale 包扩展、调试面板发布。

## 5. 角色与 RACI（建议）

| 活动 | Sponsor/PO | Tech Lead | Core Dev | Uni-app Dev | QA/Automation | Design/Docs |
| --- | --- | --- | --- | --- | --- | --- |
| 范围/平台/许可证决策 | **A/R** | C | I | I | I | C |
| 协议调研与 core 设计 | C | **A/R** | R | C | C | I |
| uni-app 渲染架构/静态分发 | I | **A** | C | **R** | C | I |
| 组件 UI/主题/交互 | C | C | I | **R** | C | C |
| 测试策略/CI/E2E | I | C | C | C | **A/R** | I |
| 视觉规范/组件素材 | C | I | I | C | C | **R** |
| 文档/示例 | I | C | C | R | C | **A/R** |
| 发布/回滚 | **A** | **R** | C | C | R | C |
| 安全/许可证合规 | **A** | **R** | C | C | C | C |

> A=最终负责，R=执行，C=被咨询，I=被告知。小团队可兼任，但“发布审批”和“实现”不能完全无人复核。

## 6. 质量与性能门槛（摘要，详见 06）

| 类别 | 指标/门槛 | 时点 |
| --- | --- | --- |
| 协议正确性 | 官方 conformance/core 适用用例 100% 通过；项目契约用例 100% 通过 | G1、G5、G7 |
| 测试覆盖 | core 分支覆盖率 ≥90%；renderer 公共逻辑 ≥80%；每个组件至少 1 组契约测试 | G1、G5 |
| 功能完整 | 18 组件 + 14 函数 + `@index` 全量；或明确降级并更改 Catalog 声明口径 | G3 |
| 跨端 E2E/验收 | Tier A 每个平台至少覆盖主流程、动态列表、表单校验、Tabs/Modal、RPC；无 P0/P1。H5/微信/App-Vue 用 `uni-automator`，支付宝用 `minidev`/IDE + 结构化真机清单（并评估/接入可行自动化）；支付宝不因缺 `uni-automator` 支持而被豁免 | G5 |
| 性能（初始目标，M5 基线校准） | H5：200 组件初始渲染 P95 ≤300ms；单个 dataModel 叶子更新 JS 计算 P95 ≤16ms；更新不触发整页重绘。微信小程序/支付宝小程序：单次节点更新不触发整 surface 重算，1000 项列表启用窗口化后首屏 ≤100 节点；App-Vue：同 H5 基准且无肉眼可感卡顿。支付宝以真机/模拟器基线校准 | G5 |
| 包体积（内部预算） | 渲染器+core+catalog JS 压缩后（不含 Vue/uni 运行时）≤120 KB gzip；超限需 Tech Lead 批准并记录 | G6 |
| 无障碍 | 关键控件 H5 可键盘操作 + 读屏语义通过；微信/支付宝/App 有实机检查记录 | G5 |
| 稳定性 | RC ≥5 个工作日无 P0/P1；`deleteSurface`/页面卸载无播放器/定时器/监听器泄漏 | G5、G7 |

> 性能数值是项目初始预算，不是平台官方指标；M5 需记录测试设备/工具/数据规模，并据此只降不升或经 Tech Lead 书面批准调整。

## 7. 关键依赖、里程碑风险与应对

| 依赖/风险 | 影响 | 应对/触发条件 |
| --- | --- | --- |
| 自递归 `A2uiNode` 在小程序/App 的限制 | 阻断整个动态树渲染 | M0-03 5 天内验证；失败则启用有限深度生成/模板展开备选，并重估 M2 工期（+3~5pd） |
| 支付宝小程序 `cover-view` 不嵌套/无 `scroll-top`、`input.controlled`/picker/rich-text 等平台差异 | 组件行为不一致、Modal/Video 叠加失败 | M0-05 逐项验证；M3-10 平台专项适配与降级；差异集中在 `adapters/mp-alipay`；M5-08 真机走查；不得照搬微信同层渲染方案 |
| `uni-automator` 不支持支付宝小程序 | 支付宝自动化覆盖不足、回归成本高 | 不降级为 Tier B：使用支付宝官方 `minidev`/IDE 构建与真机预览、≥20 条结构化验收清单、录制截图/日志；M0-06/M5-01 调研官方自动化/半自动化并接入可行部分；配置支付宝测试设备与自托管 runner |
| Icon `svgPath` 无法在微信或支付宝小程序可靠渲染 | 无法宣称完整 Basic Catalog | M0-05 5 天内出结论；选择 canvas/降级/预览 Catalog；在 G0 明确对外口径；四端一致口径 |
| 微信/支付宝开发者工具与 App 模拟器自动化环境不稳定、支付宝 `minidev login` 需扫码授权 | 跨端回归慢、发布延期 | 自托管 runner + 手动真机清单双轨；每日冒烟 + 发布前全量；提前准备支付宝 AppID、登录授权与测试设备；保留录屏/截图证据 |
| 上游 v1.0 规范仍有更新 | 语义漂移、返工 | 固定 commit；每周检查上游变更；schema diff CI；如果发生破坏性变更，走 RFC 重估影响 |
| uni-app 最低版本与插件 schema 变化 | 安装失败/兼容性声明不实 | M0 锁定版本并在 `engines` 写明；CI 至少覆盖两个 HBuilderX 版本；发布前干净环境验证 |
| 单/双人投入不足 | 周期变长、测试被挤压 | 本计划给出线性换算；优先保住 core+8 组件 alpha，再投入全量；不能牺牲安全与许可证审计 |
| 许可证与商业化冲突 | 无法发布/被投诉 | D-01 在 M0 前由权利人拍板；G0 前完成许可证方案；不使用来源不明素材/图标 |
| 高风险组件低估（Markdown/DateTime/Modal/列表/支付宝适配） | M3 延期 | 每项先做小尖峰与契约测试；每日站会暴露偏差；M0 已给 Icon/DateTime 与支付宝控件预留专项时间；M3-10/M5-08 独立估算 |
| 隐私/权限声明与 Demo 不实 | 插件市场审核/信任风险 | 默认零遥测；Demo 无 API key；`package.json` declaration 由发布负责人逐项核对 |

## 8. 人力换算与预算

| 配置 | 预计周期（自然周） | 说明 |
| --- | --- | --- |
| 参考团队 2.5–3 FTE（含 QA/设计兼职） | **17 周 + 1 周缓冲** | 本计划基线 236 pd；建议按接近 3 FTE 配置，支付宝专项（+13 pd）会消耗部分缓冲 |
| 2 名全职工程师 + 0.5 QA | 约 23–25 周 | 去掉部分并行，M5/M6 仍建议保留 QA；支付宝真机验收需提前排期 |
| 1 名全职工程师 | 约 11–12 个月 | 必须先保证 M0 尖峰和协议一致性；不建议跳过测试 |
| 3 名全职工程师 + 1 QA + 0.5 设计/文档 | 约 14–16 周 | 需要更多协调成本；可把 Tier B 评估与文档并行提前 |

> 周期仅按 236 pd / 可用产能近似换算，不含审批、人员休假、大规模返工和上游破坏性变更。

## 9. 开工后前 10 个工作日行动清单（可直接照做）

**Day 1（W1 周一）**

- [ ] Kickoff：逐条评审 [README 的 D-01~D-08](README.md#7-m0-必须拍板的决策)，指定每个决策的 Owner 与截止日（建议 Day 5 前全部有结论）。
- [ ] 创建 `third_party/a2ui/SOURCE.lock`：记录上游 repo commit、下载日期、文件清单、校验和；只下载 M0 真正需要的 schema/conformance 文件。
- [ ] 建 monorepo 骨架（pnpm workspace + TS + lint + test 空壳），开启分支保护。

**Day 2–3**

- [ ] 创建两个最小 uni-app Vue 3 工程：CLI/Vite 工程与 HBuilderX 工程；分别尝试引入最小 `uni_modules` easycom 组件与 `npm pack` tarball 形式的 easycom 组件，记录 easycom 映射、条件编译与四端编译产物差异。
- [ ] 实现静态分发器（3 个假组件）+ 自引用 `A2uiNode` 的最小实验，在 H5 跑通后立刻部署到微信开发者工具、支付宝小程序开发者工具/`minidev` 与 App-Vue 模拟器。
- [ ] 记录构建日志/编译后目录/限制；如果自引用失败，当天启动“有限深度生成”备选原型。

**Day 4–5**

- [ ] 完成尖峰 S0-2 最小表达式内核原型：JSON Pointer、绝对/相对路径、`formatString` + 嵌套函数、`@index`；代码只进实验分支/可提升到 packages/core。
- [ ] 完成 S0-3 平台控件验证：
  - Markdown → `rich-text` 渲染安全子集与 XSS 夹具（含支付宝）；
  - Icon 命名图标 + 一个 `svgPath` 样例（含支付宝）；
  - `openUrl` 在 H5/微信/支付宝/App-Vue 的行为与降级；
  - DateTime date+time 组合 picker（含支付宝 picker 差异）；
  - AudioPlayer/Video/Modal 叠加与生命周期（重点验证支付宝 `cover-view` 不嵌套/无 `scroll-top` 的限制与替代方案）；
  - 支付宝 `input.controlled` 受控输入/光标保持与 `textarea` 键盘行为。
- [ ] Day 5 下午：G0 预评审；更新范围/估算/风险，未通过的尖峰给出备选或范围调整决定。

**Day 6–8**

- [ ] 修复预评审发现的问题；提交 ADR-01~08 初稿；确定 npm scope/包名/公开访问权限、插件 ID、许可证方案、Tier A 四端平台最低版本（含支付宝基础库/开发者工具/`minidev`）；确认 npm 账号对目标 scope 有发布权限及 2FA/自动化发布方式。
- [ ] 建立 CI：Linux 执行 install/lint/typecheck/unit/H5 build 与 `build:mp-alipay`；验证自托管 macOS 上微信开发者工具 CLI、支付宝开发者工具/`minidev` 与 App 模拟器能启动一条空 E2E 或冒烟流程；记录 `minidev login`/预览的设备与授权要求。
- [ ] 拉取并整理官方 conformance/core 用例清单，做第一份“可直接运行/需适配/待确认”差异表。

**Day 9–10（W2 末）**

- [ ] 冻结 M1 接口草案（core 对外类型、`A2uiSession` 草案、Catalog 注册接口）并发起架构评审。
- [ ] 输出 G0 评审纪要：通过的决策、遗留风险、M1 任务分配与第一迭代承诺。
- [ ] 正式进入 M1；取消/归档仅用于 M0 的临时实验代码。

## 10. 计划维护规则

- 本路线图与 [07 实施待办](07-implementation-backlog.md) 是活文档：每个里程碑结束更新实际投入/剩余风险/下一阶段承诺。
- 范围变更须评估对 `Tier A`、协议兼容口径、GA 日期和估算的影响，由 Tech Lead + Sponsor 共同批准并写入 ADR。
- 任何对官方契约的偏离都必须在 [04 矩阵](04-component-catalog-matrix.md) 与 README 可见，不得只藏在代码注释。
