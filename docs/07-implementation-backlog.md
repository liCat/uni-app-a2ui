# 实施待办清单（WBS）

> 配套文档：[05 开发路线图](05-development-roadmap.md) · [08 npm 发布与社区分发方案](08-npm-distribution-plan.md) · [09 支付宝小程序支持专项方案](09-alipay-mini-program-plan.md)  
> 估算单位：人日（pd）；状态均为“待开始”。每个任务完成需满足：代码/文档合并、对应测试通过、验收证据归档到 PR/里程碑记录。估算合计 **236 pd**（含 16 pd 缓冲；其中 npm 双轨 +3、支付宝专项 +13）。
>
> 编号约定：`Mx-nn`；依赖列写任务 ID，“—”表示无前置依赖。M0 决策任务可并行，但未完成的决策不得带到对应里程碑的准出门。

## 0. 估算汇总

| 阶段 | 任务数 | 估算（pd） | 主要产物 |
| --- | ---: | ---: | --- |
| M0 立项与尖峰 | 7 | 16 | ADR、尖峰报告、CI 骨架、四端 Hello Surface（npm/uni_modules 双形态） |
| M1 协议内核 | 8 | 38 | `packages/core`、一致性 harness、函数/RPC |
| M2 渲染底座 | 9 | 30 | Vue 3 桥接、静态分发器、递归节点、动态列表、支付宝预览链路、alpha |
| M3 全量组件/函数 | 10 | 49 | 18 组件、支付宝专项适配、codegen、Markdown/主题/文档 |
| M4 交互与安全 | 6 | 21 | action、元数据、RPC 全链路、安全限制、transport、支付宝适配 |
| M5 跨端与质量 | 8 | 29 | E2E、支付宝专项验证、视觉、性能、无障碍、兼容报告 |
| M6 打包与文档 | 6 | 23 | npm 包、`uni_modules`、四端 Demo、文档、发布流水线 |
| M7 RC 与 GA | 5 | 14 | RC 观察、修复、审计、GA、复盘 |
| 缓冲/应急 | 1 | 16 | 仅用于未预期平台返工/上游变化，需 Tech Lead 批准 |
| **合计** | **60** | **236** | |

## 1. M0：立项、架构验证与工程基线（16 pd）

| ID | 任务 | 估算 | 依赖 | 验收标准 / 备注 |
| --- | --- | ---: | --- | --- |
| M0-01 | 范围、平台 Tier、成功指标与命名冻结 | 1 | — | 召开 Kickoff；D-01~D-08 均有 Owner/截止日/初始决定；Tier A = H5/微信/支付宝/App-Vue（支付宝为 2026-12-22 用户确认）写入文档；包名/组件前缀/插件 ID 方案签字 |
| M0-02 | 上游 A2UI 材料固定与许可证清单 | 1 | — | `third_party/a2ui/SOURCE.lock` 记录 commit/日期/文件 SHA-256；复制 schema/conformance 所需文件与 LICENSE/NOTICE；本项目 GPL-3.0 与上游 Apache-2.0 的合规路径有书面结论；不自称法律意见 |
| M0-03 | 尖峰 S0-1：静态分发器 + 自递归 `A2uiNode`（四端） | 4 | M0-01 | 在 CLI 与 HBuilderX 两个全新 Vue3 工程中，H5/微信小程序/支付宝小程序/App-Vue 均渲染 3 层嵌套 + 嵌套列表 + 单节点更新；记录编译日志、限制、备选方案；若失败当天启动有限深度生成原型 |
| M0-04 | 尖峰 S0-2：JSON Pointer/Scope/`formatString` AST 原型 | 2 | — | Node 中演示绝对/相对路径、嵌套函数、`@index`、非法保留键；不用 `eval`/`new Function`；形成 core 接口建议与漏项清单 |
| M0-05 | 尖峰 S0-3：高风险平台控件评估（四端，含支付宝） | 3 | — | 逐项给结论/备选/工期：Markdown→rich-text XSS 夹具、Icon `svgPath`、openUrl 各端行为、DateTime 组合 picker、AudioPlayer/Video/Modal 叠加与清理；重点加入支付宝 `input.controlled`(1.9.0+)/光标保持、`picker` date/time UI 与格式、`cover-view` 不嵌套/无 `scroll-top`、`rich-text` 与 `video` 叠加验证；结论写入 ADR |
| M0-06 | 工程骨架、CI 基线与 npm/`uni_modules` 四端双形态冒烟 | 3 | M0-01 | pnpm workspace/TS/lint/unit 空壳提交；Linux CI 跑通 lint/typecheck/unit/H5 build 与 `build:mp-alipay`；最小 easycom 组件分别以 `uni_modules` 与 `npm pack` tarball 形态在 CLI/Vite 与 HBuilderX 工程导入并可编译 H5/微信/支付宝/App-Vue；记录 easycom 映射、条件编译与按需打包差异；记录微信/支付宝/App 自动化与真机验收链路可用性或阻碍、`minidev` 授权/预览要求 |
| M0-07 | G0 预评审/G0 评审与 ADR 定稿 | 2 | M0-02~06 | ADR-01~08 初稿评审；5 个尖峰报告归档；重新基线化排期/人力/风险；形成 M1 第一迭代承诺；无阻塞 M1 的未决问题 |

**G0 检查**：所有尖峰有明确结论；若关键尖峰失败，范围/平台/周期已相应修订并获 Sponsor 批准。

## 2. M1：A2UI v1.0 协议内核（38 pd）

| ID | 任务 | 估算 | 依赖 | 验收标准 / 备注 |
| --- | --- | ---: | --- | --- |
| M1-01 | monorepo/包结构/TypeScript/构建/测试/变更集工具链 | 2 | M0-06 | `packages/core`、`catalog-basic` 可独立构建与测试；Node 当前 LTS 通过；锁文件、脚本、CI 缓存、代码规范生效；公共 API 有入口与类型导出 |
| M1-02 | 上游 schema 同步 + 运行时校验器（无 `new Function`） | 6 | M0-02, M0-06 | 固定上游文件可复现校验和；Envelope/Catalog/Common 类型/组件/函数校验实现；合法/非法样本测试；UAX #31 标识符（含非 ASCII）与保留键规则；不支持/不联网解析 `$ref`；与 Node Ajv 基准对拍主要规则 |
| M1-03 | JSON Pointer、DataModel、Scope/Collection 与安全写操作 | 6 | M1-02 | RFC 6901 解析/转义/规范化；根替换/删除/upsert；相对/绝对路径和嵌套作用域；`__proto__`/`constructor`/`prototype` 防护；边界与原型污染测试通过；API 可被渲染器逐路径读取 |
| M1-04 | `MessageProcessor` 与 Surface 生命周期（全部下行消息） | 6 | M1-03 | 6 类 Agent→Renderer 消息处理；inline create 先 dataModel 后 components；root 延迟缓冲；组件整条替换/元数据清除；重复/未知 surface 错误码；delete 幂等+同 ID 重建；消息处理结果/变更集输出 |
| M1-05 | Catalog 注册、组件结构校验、父子和 Catalog 混合解析 | 4 | M1-02 | 可加载 Basic Catalog；多 Catalog 注册与 `@catalogId`/`catalogId` 解析顺序；缺少默认 Catalog 报错不回退能力表；`allowedParents`/`allowedChildren` 错误码；Catalog `$ref` 限制；函数定义权限字段加载 |
| M1-06 | DynamicValue 解析、类型强转、表达式解析与解释器 | 5 | M1-03, M1-05 | 字面量/`@path`/`@call`/嵌套调用；`DynamicBoolean` 全表强转；`formatString` 语法（路径、具名参数、嵌套、`\${`、字面量）；系统 `@index` 作用域；深度 100/50 限制；结构化错误码；无 eval/new Function |
| M1-07 | 14 个 Basic 函数 + `@index` + ValidationResult 与权限框架 | 6 | M1-06 | 校验/格式/布尔/`openUrl` 实现；locale 注入与至少 zh-CN/en-US 回退；regex 方言+安全检查；CheckRule 转换；`allowedCallers` 默认与 `requiresUserActivation`；未知函数路由策略；函数单测/官方用例全部通过 |
| M1-08 | 出站消息/动作 API/RPC 状态机 | 3 | M1-04, M1-07 | 构造 `action`/`callAgentFunction`/`rendererFunctionResponse`/`error`；`functionCallId` 关联、超时/取消/迟到响应、权限/参数错误响应；类/类型与测试夹具；surface 删除清理在途请求 |

**G1 检查**：core 单测+官方 conformance 适用用例 100% 通过；分支覆盖≥90%；无平台依赖/动态代码；导出公共 API 供 M2 使用。

## 3. M2：uni-app 渲染底座（30 pd）

| ID | 任务 | 估算 | 依赖 | 验收标准 / 备注 |
| --- | --- | ---: | --- | --- |
| M2-01 | `A2uiSession`/公开 API/Vue composable/出站事件 | 3 | M1-04, M1-08 | `createA2uiSession`、`ingest`、`onOutbound`、`subscribe`、能力/数据模型元数据接口；在 Node 与 Vue 中可用；不强制 Pinia/全局单例；生命周期 `dispose` 清理 |
| M2-02 | Vue 3 响应式桥接与 `a2ui-surface`/`a2ui-renderer` 骨架 | 4 | M2-01 | `A2uiSurface` 可挂载指定 surface；`A2uiRenderer` 渲染全部活动 surface；`provide/inject` 只读上下文；H5/微信/支付宝/App-Vue 最小 SFC 渲染成功 |
| M2-03 | 静态分发器生成器 + 注册表 + 递归 `A2uiNode` | 5 | M0-03, M2-02 | 配置驱动的 `A2uiDispatcher.generated.vue` + `registry.generated.ts`；18 个槽位可在未实现组件时回退 Unknown；`a2ui codegen --check` 检测漂移；递归节点 key/scope/错误边界设计落地 |
| M2-04 | 主题 tokens、默认基础样式与暗色预留 | 3 | M2-02 | 主题 JSON/SCSS/CSS 变量输出；至少颜色/字号/间距/圆角/边框/焦点；`a2ui-surface` 下 UI 可继承 tokens，Agent 不参与样式；H5/微信/支付宝/App 视觉基线截图 |
| M2-05 | 预览 Catalog + 6 个基础组件：Text（纯文本）、Row、Column、Card、Divider、Image/基础 List | 4 | M2-03, M2-04 | 预览 Catalog ID 与元数据齐全（不冒充官方 Basic Catalog）；静态布局、引用解析、空值/缺引用占位；组件公开属性最小但契约测试通过；Image 至少 contain/cover/fill |
| M2-06 | Button/TextField 基础预览 + 双向绑定最小闭环 | 3 | M2-05 | Button event action 出站字段可核对；TextField 输入只改本地模型，另一个 Text 同步更新；未发 action 前无出站消息；焦点在更新后保留 |
| M2-07 | 动态列表模板、相对路径、`@index` 与嵌套列表渲染 | 4 | M1-06, M2-03 | `ChildList` 静态数组与 `{path,componentId}` 两类；itemPath 作用域链；嵌套 `@index`；增删项 key/更新正确；H5/微信/支付宝/App 四端通过 |
| M2-08 | 渐进渲染、错误边界、更新细粒度与删除清理 | 2 | M2-03, M2-07 | root 延迟/未知组件/缺失引用有占位且兄弟正常；`deleteSurface` 清理节点状态；200 节点单点更新不重算整 surface（基准记录）；`v0.1.0-alpha.1` 内部四端制品可安装 |
| M2-09 | 支付宝小程序预览链路适配与验证 | 2 | M2-08 | 预览 Catalog 8 个组件在支付宝开发者工具/`minidev` 可构建并运行；验证 easycom、SFC 编译、条件编译、样式 tokens、受控输入写回（`controlled`）、动态列表与基础更新；记录支付宝差异与兜底方案，作为 M3-10 与 M5-08 输入 |

**G2 检查**：预览流程在 Tier A 四端（含支付宝）跑通；动态列表/更新/删除/错误隔离通过；alpha 制品文档标注“预览 Catalog，非完整 Basic Catalog”。

## 4. M3：全量组件、函数与扩展（49 pd）

| ID | 任务 | 估算 | 依赖 | 验收标准 / 备注 |
| --- | --- | ---: | --- | --- |
| M3-01 | 设计基线、主题 tokens 与组件默认视觉规范 | 3 | M2-04 | 全部组件状态（default/hover/active/focus/disabled/error）视觉稿或等效规格；颜色对比度检查；设计评审签字；不绑定具体品牌色 |
| M3-02 | 媒体组：Image 全枚举 + Icon（命名/svgPath 决策）+ Video + AudioPlayer | 7 | M2-05, M0-05 | Image 5 种 fit/variant 与错误占位；Icon 59 命名图标清单+未知回退+`svgPath` 明确结论（含支付宝）；Video/audio 生命周期、错误、销毁；四端快照/记录；本任务完成即触发 Catalog 兼容口径评估 |
| M3-03 | 表单组：Button 全变体 + TextField 全变体 + CheckBox | 6 | M2-06, M3-01 | Button default/primary/borderless + 键盘/禁用/pending；TextField 4 variant + 受控/校验/焦点；CheckBox boolean 双向；无障碍属性映射；平台差异记录 |
| M3-04 | 复杂输入：ChoicePicker、Slider、DateTimeInput | 8 | M3-03 | ChoicePicker 两种 variant×两种 displayStyle×filterable 全部组合测试；Slider min/max/steps/小数/事件节流；DateTime date/time/date+time 三模式 ISO 转换+min/max；四端实际验证与快照（含支付宝 picker 行为） |
| M3-05 | 结构交互：Tabs、Modal（含列表窗口化初版） | 6 | M2-05, M3-01 | Tabs 动态标题/增删/切换/状态；Modal trigger/content、关闭/遮罩/返回键/H5 Esc/多实例/媒体叠加结论；Tab/Modal 内 action/输入正常；列表窗口化正确性测试 |
| M3-06 | `A2uiMarkdown` 安全子集渲染 | 4 | M2-05, M3-01 | 支持规范范围内的标题/段落/强调/列表/引用/代码等并明确不支持的语法；`rich-text` nodes 无原始 HTML/XSS；长文本换行；H5/微信/支付宝/App 视觉对比 |
| M3-07 | 双向绑定、`@checks` UI、焦点/输入状态统一 | 4 | M1-06, M1-07, M3-03 | 所有输入控件只写本地模型，提交时 action context 取最新值；`@checks` 错误/按钮禁用/异步 pending 一致；输入不丢字/焦点不丢；错误恢复符合规范 |
| M3-08 | 自定义 Catalog/组件注册与 codegen 工作流 | 4 | M2-03 | `defineA2uiComponent/Catalog` 配置、`a2ui codegen`、`--check`；FlightCard 示例端到端渲染；分发器覆盖校验；文档草案 |
| M3-09 | 组件/函数契约测试补齐与组件实施文档 | 4 | M3-02~08, M3-10 | 每个组件/函数映射到测试或书面差异（四端）；G3 清单逐项勾选；已知限制进入兼容矩阵；代码评审完成 |
| M3-10 | 支付宝小程序专项适配（组件、主题、平台适配器） | 3 | M3-02, M3-03, M3-04, M3-05, M3-06, M3-07 | 18 组件在支付宝开发者工具/真机逐项验证并修复差异：`input.controlled` 受控输入与光标、`rich-text` 安全子集、`picker` date/time/date+time、`cover-view` 不嵌套/无 `scroll-top` 下 Modal 与 Video 方案、命名 Icon 与 `svgPath` 结论、`openUrl`/返回键适配、flex/样式 tokens、列表/媒体清理；平台补丁集中在 `adapters/mp-alipay`；形成支付宝差异表与缺失能力降级口径；在 G3 前完成，不把支付宝留到发布后 |

**G3 检查**：18 组件与 14+`@index` 功能面完整；高风险项有证据与结论；如能力不满足 Tier A，按 04 文件口径改 Catalog 声明并重估 GA。

## 5. M4：交互、同步、安全与传输（21 pd）

| ID | 任务 | 估算 | 依赖 | 验收标准 / 备注 |
| --- | --- | ---: | --- | --- |
| M4-01 | Action 派发全链路与 userMessage/catalogId/timestamp | 2 | M1-08, M3-03 | Button event 触发 `action`；context 绑定解析、`userMessage`、timestamp ISO 8601、sourceComponentId、非默认 catalogId 正确；失败/待处理 UI 合理；不重复派发 |
| M4-02 | 能力元数据、sendDataModel 与出站 hook | 3 | M2-01, M1-08 | `a2uiRendererCapabilities` 由实际注册 Catalog 生成；`sendDataModel=true` 仅附带对应 surface 模型；`onOutbound` 向宿主提供消息+元数据；多 surface 路由信息正确；不泄漏给其他 Agent |
| M4-03 | Agent 函数全链路：异步 pending/超时/取消/竞态 | 5 | M1-07, M1-08, M4-01 | action/属性/校验中的远端函数发 `callAgentFunction`；pending UI；成功应用结果/失败降级；超时、迟到/重复响应、删除后响应、双重点击；返回 `UNKNOWN_FUNCTION`/`INVALID_FUNCTION_CALL` 行为符合规范 |
| M4-04 | Renderer 函数 RPC / openUrl 权限 / 参数校验（含支付宝适配） | 5 | M1-07, M1-08, M3-07, M3-10 | `callRendererFunction` 通过/拒绝矩阵（未知 catalog/函数/args/rendererOnly/requiresUserActivation）；void 成功 `value:null`；执行错误码；`openUrl` 仅手势；测试覆盖所有调用来源；验证支付宝 `openUrl`/`web-view`/复制链接降级与返回键/剪贴板适配，支付宝测试证据归档 |
| M4-05 | 安全限制、URL 策略、原型污染/深度/大小与错误隔离 | 4 | M1-03, M1-06, M1-07 | 限额配置生效；安全测试清单全绿；错误不导致页面白屏；静态扫描无 eval/new Function；安全用例并入 CI |
| M4-06 | Transport 接口、InMemoryTransport、JSONL 解析与示例 | 2 | M4-02, M4-03 | 稳定接口与 docs；InMemoryTransport 支持请求/响应往返与元数据；JSONL 半包/坏行/批量顺序测试；`v0.5.0-beta.1` 功能完整候选 |

**G4 检查**：v1.0 读写闭环全通（Tier A 四端至少各有一条完整闭环证据）；所有消息类型成功/失败路径覆盖；安全清单全绿。

## 6. M5：跨端硬化、性能、无障碍与质量（29 pd）

| ID | 任务 | 估算 | 依赖 | 验收标准 / 备注 |
| --- | --- | ---: | --- | --- |
| M5-01 | 四端构建矩阵（CLI/HBuilderX）与组件/单元测试扩展 | 3 | M3-09, M4-06 | H5/微信/支付宝/App-Vue 在 CLI 与 HBuilderX 工程构建通过（含 `build:mp-alipay`）；锁版本记录；组件测试覆盖 18 项；构建体积输出 |
| M5-02 | `uni-automator` E2E（H5/微信/App-Vue）与核心场景 ≥20 条 | 6 | M5-01 | H5/微信/App-Vue（模拟器/可用真机）1–22 条核心场景通过；失败截图/日志 artifact；flaky 记录与处理；自托管 runner 集成；不声称覆盖支付宝 |
| M5-03 | 视觉基线与跨端截图评审 | 3 | M5-01, M3-01 | H5 Chromium/WebKit 基线截图差异门禁；微信/支付宝/App 关键页截图与设备/版本归档；支付宝按结构化检查表记录；视觉回归说明 |
| M5-04 | 性能基准、细粒度更新、长列表与媒体回收优化 | 5 | M2-08, M5-01 | 完成 05 第 6 节场景报告（四端）；达到预算或 Tech Lead 批准调整；1000 项窗口化与泄漏测试通过；支付宝真机/模拟器基线归档；无协议回归 |
| M5-05 | 无障碍审查、映射补齐与读屏走查 | 3 | M3-09, M5-02, M5-08 | `@accessibility` 字段映射契约全覆盖；H5 axe/键盘/读屏；微信/支付宝/App 读屏记录；P0/P1 问题清零；`docs/accessibility-report.md` |
| M5-06 | 安全/fuzz/协议与兼容性回归 | 4 | M4-05, M5-02 | fuzz/安全用例/边界、升级降级、坏 payload、并发 RPC 全通过；无高危；问题闭环；`docs/compatibility-report.md` |
| M5-07 | Tier B（抖音/QQ/百度等）编译冒烟与平台兼容性报告 | 1 | M5-01 | 环境允许时至少各做一次抖音/QQ/百度等构建与人工冒烟；未测平台在 package 中保持不承诺；记录结果与差距；不再把支付宝放进 Tier B |
| M5-08 | 支付宝小程序验证、真机走查与兼容报告 | 4 | M3-10, M4-06, M5-02, M5-04 | 用 `minidev`/支付宝小程序开发者工具完成构建与预览；在支付宝开发者工具及 iOS/Android 真机（含一台中低端 Android）执行 1–22 条核心场景的结构化验收清单（或自动/半自动化等价证据）：受控 input、picker、rich-text、Modal/Video/cover-view 限制、媒体清理、长列表、主题、RPC/错误处理；记录设备型号/客户端/基础库/工具版本/截图日志；记录 `minidev login`/preview 自动化可行性与限制；完成 `docs/alipay-report.md` 并更新兼容矩阵/package 平台声明证据 |

**G5 检查**：Tier A 四端验收证据齐全——H5/微信/App-Vue `uni-automator` 核心场景全绿；支付宝结构化真机清单与 CLI/IDE 验证完成并归档；无 P0/P1；性能/无障碍/安全/兼容/支付宝报告完成。

## 7. M6：打包、文档、示例与发布准备（23 pd）

| ID | 任务 | 估算 | 依赖 | 验收标准 / 备注 |
| --- | --- | ---: | --- | --- |
| M6-01 | npm 包与 `uni_modules` 双轨构建、清理与制品校验 | 4 | M5-08 | npm 包（`core`/`catalog-basic`/`uni-app`/`cli` 工作名）与 `uni_modules/<authorId>-a2ui` 从同一 commit/version 生成；`uni-app` npm 包含可编译 SFC、预构建 JS、CSS、类型与正确 `exports`/`files`/`sideEffects`/`publishConfig`；清单含 README/LICENSE；两套制品均无 node_modules/.git/unpackage/密钥/source map；生成 manifest+校验和并通过 `npm pack --dry-run`/tarball 列表检查；`uni_modules.platforms` 的 `mp.alipay` 声明有 M5-08 证据支撑 |
| M6-02 | npm 与 HBuilderX/uni_modules 双渠道全新安装验证 | 4 | M6-01 | 在全新 CLI/Vue3 工程从 `npm pack` tarball 安装并配置 easycom，在全新 HBuilderX 工程验证 npm 与 `uni_modules` 安装；H5/微信/支付宝/App-Vue 四端构建与关键冒烟通过；记录实际命令、截图/日志、最低 HBuilderX/CLI/`minidev` 版本；验证按需打包与条件编译 |
| M6-03 | Demo 应用与 Mock Agent（≥5 场景） | 4 | M4-06, M5-08 | 行程卡/动态表单/列表模板/Tabs+Modal/远程函数 pending 场景可离线复现；无 API key；H5/微信/支付宝/App 四端可运行；README 链接/截图 |
| M6-04 | 完整文档集（快速开始/API/主题/自定义组件/兼容/安全/迁移） | 5 | M3-08, M5-06, M5-08 | 12 项文档交付清单齐备；npm 与 `uni_modules` 两套安装步骤、四端运行步骤（含支付宝开发者工具/`minidev`/真机）可复制运行；非作者按文档 30 分钟跑通 Demo；限制/预览 Catalog/支付宝差异声明准确 |
| M6-05 | 发布流水线、版本/变更日志与双渠道发布演练 | 3 | M6-01, M6-02 | tag 发布脚本从干净环境生成制品+报告；CHANGELOG 生成；npm `publish --dry-run` 按依赖顺序演练（含版本改写/dist-tag/公开访问，不实际占用正式版本）、预发布与回滚演练；`uni_modules` 提交预演；凭据与产物隔离 |
| M6-06 | 插件市场素材与提交预演 | 3 | M6-04, M6-05 | 插件 ID/displayName/描述/关键词/分类/平台兼容/隐私/权限声明/封面截图/演示工程齐全；与 PR 审批清单核对；`v0.9.0-rc.1` 候选 |

**G6 检查**：npm 与 `uni_modules` 在干净环境四端安装构建通过、RC 冻结、文档（含支付宝接入与限制）审核通过。

## 8. M7：RC 稳定与 GA（14 pd）

| ID | 任务 | 估算 | 依赖 | 验收标准 / 备注 |
| --- | --- | ---: | --- | --- |
| M7-01 | 发布 RC1 并完成 ≥5 个工作日稳定观察 | 3 | M6-06 | RC 制品可安装/四端路径（含支付宝）通过；建立 issue 跟踪；记录试用反馈；观察时长达标 |
| M7-02 | P0/P1 缺陷修复与回归 | 5 | M7-01 | 观察期发现 P0/P1 全部关闭；修复附回归；全量门禁重跑通过 |
| M7-03 | 最终一致性/许可证/安全/文档审计 | 2 | M7-02 | 上游 conformance 最终运行；schema diff 为空或仅允许项；依赖/素材/许可证/NOTICE 清单通过；安全扫描零高危；文档与实现一致 |
| M7-04 | GA 制品发布与公告（npm/GitHub/插件市场） | 2 | M7-03 | `v1.0.0` tag/Release/校验和归档；按顺序发布 npm 公共包并核对 `latest`/包内容/版本；插件市场提交结果记录（支付宝平台字段 √ 有证据）；npm 与 uni_modules 两种安装路径的四端验证；公告与 README 上线；回滚预案就绪 |
| M7-05 | 发布后 7 天值班与复盘 | 2 | M7-04 | issue 响应/热修记录；P0 回滚/撤回演练或实际处理；估算偏差与流程改进写入路线图；M8 候选优先级排序 |

**G7 检查**：RC 观察达标；无未解决 P0/P1；全部发布清单签署；对外声明与证据一致。

## 9. 缓冲与变更控制

| ID | 任务 | 估算 | 依赖 | 使用规则 |
| --- | --- | ---: | --- | --- |
| BUF-01 | 未预期平台返工/上游变化缓冲 | 16 | — | 仅 Tech Lead 可按周拨付；记录原因/影响/剩余；不得用于掩盖需求范围扩张；若消耗过半，需重新基线化 GA 日期 |

**范围变更流程**：提出变更 → 影响分析（Tier/协议/日期/预算/测试）→ Tech Lead + Sponsor 批准 → 更新 README/路线图/矩阵/待办/ADR → 调整估算与里程碑。超出 10% 总预算的变更必须重新评审版本范围（例如推迟某项 Tier B/高级主题）。

## 10. 依赖关系摘要

- **必须早于编码的决策**：D-01 许可证、D-02 平台承诺、D-03 Vue 3、D-04 npm scope/包名/插件 ID；其余 D-05~08 最迟 M0-07 决定。
- **关键链路**：`M0-03/M0-06 → M2-03 → M2-09 → M3-02..07 → M3-10 → M4-06 → M5-02/M5-08 → M6-01/M6-02 → M7-01 → M7-04`。
- **并行链路**：`M1-02/03/04` 与 `M1-06/07/08` 可在 M1 内并行；M3 设计/主题（M3-01）与 M2 尾期并行；M5/M6 在 M4 末开始准备 runner/文档，但文档冻结须等 M5 结论。
- **外部依赖**：HBuilderX 稳定版、微信开发者工具、支付宝小程序开发者工具/`minidev`（含登录/二维码授权与 AppID）、真机测试设备在自托管机器上的可用性；插件 ID/作者 ID 申请；若需要更改许可证，权利人批准与依赖/归属核对；测试设备与模拟器。
- **禁止绕过的门禁**：G1 协议一致性、G4 安全、G5 Tier A 验收（自动化 E2E + 支付宝结构化真机清单）、G7 合规/RC 观察；如因不可控外部因素阻塞，由 Tech Lead 书面记录替代证据与残余风险，并由 Sponsor 批准例外，不能默默跳过。

## 11. 待确认问题与决策登记

| 编号 | 决策/问题 | 建议默认 | Owner（建议） | 截止 | 记录位置 |
| --- | --- | --- | --- | --- | --- |
| D-01 | 仓库许可证保持 GPL-3.0 还是重许可为 Apache-2.0/MIT | 由权利人确认；重许可前不要引入需不同分发的代码 | Sponsor/权利人 | M0 Day 5 | ADR/README |
| D-02 | Tier A/B/C 最终名单 | **已确认**：Tier A = H5/微信/支付宝/App-Vue（支付宝为 2026-12-22 用户要求，不得降级）；Tier B = 抖音/QQ/百度等，先做编译冒烟；Tier C 明确不支持 | Sponsor + Tech Lead | 已确认（2026-12-22）；B/C 细化 M0 Day 3 | README/路线图/09 文档 |
| D-03 | 是否支持 Vue 2 | 不支持（v1.0） | Sponsor + Tech Lead | M0 Day 3 | ADR |
| D-04 | npm scope/包名、作者 ID、插件 ID | npm 与 `uni_modules` 双轨一等、v1.0 均要发布；**组件库 npm 主包名已确认为 `@keliyxyz/uni-app-a2ui`**；内部拆分包工作名 `@keliyxyz/uni-app-a2ui-core`、`@keliyxyz/uni-app-a2ui-catalog-basic`、`@keliyxyz/uni-app-a2ui-cli`（M0 查重并确认公开可发布）；插件 ID 在 DCloud 确认作者 ID 后冻结 | Tech Lead | 主包名已确认；内部包名与插件 ID M0 Day 5 冻结 | ADR/package.json/08 文档 |
| D-05 | 首个公开版本的 Catalog ID 命名 | 先预览 Catalog；只有通过完整矩阵后使用官方 Basic Catalog ID | Tech Lead + PO | M0 Day 5（G3 复核） | 04/README |
| D-06 | 默认视觉与主题 tokens 范围/暗色是否进 v1 | 浅色完整、暗色预留；不绑定品牌 | Design + PO | M0 Day 5（M3-01 前复核） | Theming 文档 |
| D-07 | Demo 是否包含真实模型服务 | 不包含；离线 Mock + 可选本地 mock server | PO | M0 Day 5 | README/Demo |
| D-08 | 遥测/诊断默认策略 | 默认零遥测；仅本地诊断回调 | PO + Tech Lead | M0 Day 5 | ADR/安全文档 |
| Q-01 | `Icon.svgPath` 小程序取舍 | 待 M0-05 证据决定方案/降级 | Uni-app Dev + Tech Lead | M0-05 结束 | ADR/04 矩阵 |
| Q-02 | 自递归节点限制与备选 | 首选自引用；备选有限深度生成 | Uni-app Dev + Tech Lead | M0-03 结束 | ADR/M0 报告 |
| Q-03 | 官方 conformance 运行方式与日期范围/时区/locale 语义 | 按上游用例 + 项目补充，任何差异保留记录 | Core Dev | M1 结束 | conformance 报告 |
| Q-04 | 插件市场快速下架/覆盖版本能力 | M6 前向平台规则/后台确认；保留稳定制品 | Release Owner | M6 | Runbook |
| Q-05 | 安全漏洞报告私密渠道与负责人 | M0 内确定并写入 SECURITY.md | Tech Lead | M0-07 | SECURITY.md |
| Q-06 | 是否 v1.0 支持 `<a2ui-surface>` 插槽 slot fallback | 先不做复杂 slot；只做简单空/错误占位 prop，M2 验证后决定 | Uni-app Dev | M2 结束 | API 文档/ADR |
| Q-07 | npm 形态 SFC 渲染器 | **已确认纳入**：npm 与 `uni_modules` 双轨一等，npm 包必须含可编译渲染器并由 M0-06/M6-02 以 tarball 验证；不再作为“以后再看”的实验项 | Tech Lead | 已确认（2026-12-22） | 08 文档/ADR-06 |
| Q-08 | 支付宝小程序自动化 E2E 工具选型与 CI 授权 | 已知 `uni-automator` 官方不支持支付宝；以支付宝官方 `minidev`/IDE + 真机结构化清单为必备证据，同步评估官方自动化/半自动化能力并在可行时接入；不能因缺自动化降低 Tier A 验收 | QA + Uni-app Dev | M0-06 初评；M5-01 定稿 | 09 文档/06 质量方案 |
