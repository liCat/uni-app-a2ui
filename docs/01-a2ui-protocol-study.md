# A2UI v1.0 调研笔记：协议、Catalog 与渲染器义务

> 调研日期：2026-12-22  
> 主要依据：A2UI 官网 v1.0 规范、概念文档、客户端集成指南、官方仓库 Basic Catalog v1.0（`protocolVersion: "1.0"`）。  
> 标注约定：**事实** = 官方文档可核对内容；“对本项目的含义” = 推导/设计建议。

## 1. A2UI 是什么

**事实**

- A2UI（Agent-to-User Interface）是开源的生成式 UI 框架与协议：Agent 生成声明式 JSON 消息，客户端 Renderer 用自己的原生组件渲染；不向客户端下发或执行不可信代码、HTML、CSS。
- 官方将 A2UI 描述为“**streaming protocol + native renderers + agent SDKs**”。Agent 侧根据 `catalog.json` 生成技能提示词、把模型输出编译成标准 wire 消息；Renderer 侧加载 Catalog，把组件类型映射到本框架控件，并维护每个 Surface 的组件图和响应式数据模型。
- 截至调研日，官方页面标注 A2UI **v1.0 为 Current**，v0.9.1、v0.9 为 Previous，v0.8 为 Deprecated。v1.0 规范元数据为创建于 2026-06-08、最后更新于 2026-12-15。
- 官方渲染器覆盖 React、Lit、Angular、Flutter、SwiftUI、Jetpack Compose。社区目录列出微信小程序渲染器 `a2ui-miniprogram`（标注支持 v0.9.x、v1.0）、Lynx、Svelte、Vue Web 渲染器等，但调研时**未见 uni-app 渲染器**。这既是空位，也意味着没有可直接复用的 uni-app 适配层可依赖。

**对本项目的含义**：组件库的竞争力不在“再造一个 JSON UI”，而在：**协议一致性 × uni-app 多端可用性 × 可发布的工程化**。对外要明确区分“协议层兼容 A2UI v1.0”和“UI 风格由宿主设计系统决定”。

## 2. 端到端链路

```text
catalog.json
  ├─ Agent SDK 读取 → 生成 skill（提示词 + 语法）
  │     └─ 模型在工具结果上输出（Express / JSON 等）→ 编译/校验 → wire messages
  └─ Renderer 读取 → 注册组件/函数 → MessageProcessor → 原生控件
     ▲                                                   │
     └── action / callAgentFunction / rendererFunctionResponse / error
```

**关键职责划分**：

- **Agent 决定“画什么”**：选择 Catalog 内组件、组织布局、提供数据。
- **Renderer 决定“怎么画、怎么安全地画”**：只渲染已注册组件；强制执行父子和校验规则；负责输入状态、格式化、焦点与无障碍；不信任消息内容。
- **传输层只负责可靠、有序、可定界的 JSON 消息与元数据传递**；A2UI 不绑定某一种协议。常见绑定有 AG-UI、A2A、MCP，也可用 WebSocket、SSE+RPC 等。

## 3. v1.0 线协议：必须实现的消息

**事实**：v1.0 每个 envelope 含 `version: "1.0"` 和且仅含一个消息键。Agent→Renderer 有 6 种，Renderer→Agent 有 4 种（含 `error`）。

### 3.1 Agent → Renderer

| 消息 | 核心语义 | 容易踩的坑 |
| --- | --- | --- |
| `createSurface` | 创建 `surfaceId`；可带默认 `catalogId`、`sendDataModel`、可选的内联 `components`、`dataModel`、`metadata` | v1.0 的 `catalogId` 可选；同一消息含 `components`+`dataModel` 时**先应用 dataModel**；活动 surface 的 `surfaceId` 必须唯一，重复创建是 `INTEGRITY_ERROR`；v0.9.1 的 `theme` 已移除 |
| `updateComponents` | 向已有 surface 添加/整条替换组件定义；非空平铺数组；`id` 已存在则整条替换（包括 `@metadata`） | 组件间用 ID 引用而非嵌套 JSON；必须有一个 `id:"root"`；子引用/数据可暂时缺失，应渐进渲染；`Surface` 容器不可被更新 |
| `updateDataModel` | 按 RFC 6901 JSON Pointer 更新数据模型 | v1.0 的 `value` **必填**；`value:null` 删除该键；省略 `path` 或 `"/"` 替换整个根；缺失中间对象要创建；v1.0 根在内存中可被替换为任意 JSON 值（数组/标量） |
| `deleteSurface` | 卸载 UI 并释放组件树与数据模型 | 删除未知/已删除 ID 必须静默 no-op、不报错；删除后 ID 可复用；必须清理定时器、媒体、监听器 |
| `callRendererFunction` | v1.0 新增 RPC：Agent 请求 Renderer 执行 Catalog 中已注册的本地函数 | 必须带 `functionCallId` 和 `callFunction.catalogId`；只允许 `allowedCallers` 为 `agentOnly`/`rendererOrAgent` 的函数；无论返回类型（含 `void`）都要回 `rendererFunctionResponse`（成功值或 error）；`surfaceId` 仅在指定时使用对应根作用域，缺省用空模型 `{}`；`rendererOnly`、未知函数、参数错误一律 `INVALID_FUNCTION_CALL` |
| `agentFunctionResponse` | 返回 Renderer 先前 `callAgentFunction` 的结果 | `value` 与 `error` 必须恰有一个；按 `functionCallId` 关联；在途请求要有 pending 状态、超时与竞态保护 |

### 3.2 Renderer → Agent

| 消息 | 核心语义 | 实现要求 |
| --- | --- | --- |
| `action` | 用户触发事件型动作 | 必带 `name`、`surfaceId`、`sourceComponentId`、ISO 8601 `timestamp`、已解析的 `context`；v1.0 可带 `userMessage`、可选 `metadata`；`catalogId` 在来源组件属于非默认 Catalog 时发出；派发前解析 `context` 与 `userMessage` 中的动态值 |
| `callAgentFunction` | v1.0 新增：Renderer 请求 Agent 执行远程函数 | 必带 `surfaceId`、`functionCallId`、`callFunction`（含解析到的 `catalogId` 与已解析 args）；本地无实现时走此路径；声明为 `agentOnly` 的函数在属性绑定/校验里不可用；带 `requiresUserActivation` 的函数在非手势场景禁止派发 |
| `rendererFunctionResponse` | 应答 Agent 的 `callRendererFunction` | `value` 或 `error` 恰有一个；`void` 成功用 `value:null`；`functionCallId` 原样回传 |
| `error` | 上报 surface 级验证/完整性错误或 envelope 级函数调用错误 | `code` + `message`；`surfaceId` 与 `functionCallId` 互斥。标准码包括 `VALIDATION_FAILED`、`UNALLOWED_PARENT`、`UNALLOWED_CHILD`、`INTEGRITY_ERROR`、`CATALOG_NOT_FOUND`、`CATALOG_ERROR`、`EXPRESSION_ERROR`、`EXECUTION_ERROR`、`INVALID_FUNCTION_CALL`、`UNKNOWN_FUNCTION`、`RECURSION_LIMIT_EXCEEDED`、`DATA_ERROR`、`INVALID_ACTION`、`INVALID_RESERVED_KEY` |

### 3.3 传输与同步

- **传输契约**：有序可靠投递、消息定界、支持传输元数据、可选双向通道；消息之间状态更新有先后语义。`callRendererFunction` 等异步 RPC 不阻塞后续 envelope。
- **能力协商**：元数据键 `a2uiRendererCapabilities`（v1.0）中通过 `"1.0": { supportedCatalogIds, inlineCatalogs? }` 声明；v0.9.1 的键名是 `a2uiClientCapabilities`。能力可按消息携带或会话携带，具体由绑定决定。
- **数据模型同步**：`createSurface.sendDataModel=true` 时，Renderer 在发往创建该 surface 的 Agent 的每条消息的传输元数据里附带 `a2uiRendererDataModel`（`version:"1.0"`, `surfaces: { [surfaceId]: dataModel }`）。输入只改本地模型，不主动发包；下一次 action/出站消息才附带。
- **官方 MIME 类型**：`application/a2ui+json`（v1.0；v0.9 及更早为 `application/json+a2ui`）。

## 4. Catalog 模型

### 4.1 结构与规则

**事实**：Catalog 是组件与函数的契约，顶层包含 `$schema`、`$id`、`protocolVersion`、`title`/`description`、`catalogId`、`instructions`、`metadata?`、`components`、`functions`、`$defs`（允许键受限）。关键规则：

- `protocolVersion:"1.0"` 必须显式声明；`catalogId` 与 `$id` 建议一致，但不要求是可访问 URL。
- 组件/函数名、参数名、组件实例 ID 必须满足 UAX #31（`^[\p{XID_Start}_][\p{XID_Continue}]*$`）：`userCard`/`user_card` 合法，`user-card`、`1st_item` 非法。`Surface` 是保留组件名。
- 每个组件必须是扁平 `type:"object"` 定义，根 `component` 属性为与键同名的 `const`；根结构禁止 `allOf`/`oneOf`/`anyOf`；可声明 `allowedParents`/`allowedChildren` 约束。
- 函数必须校验 wire 级 `FunctionCall` 对象（`@call` 常量 + `args`），并在 schema 外声明 `returnType`、`allowedCallers`（默认 `rendererOnly`）、可选 `requiresUserActivation`（为 true 时必须 `rendererOnly`）。
- Catalog 的 `$ref` 只能指向自身组件/函数/`$defs` 或 `common_types.json` 标准类型；**运行时绝不联网拉取 `$ref`**，非法 catalog 在加载时即报 `CATALOG_ERROR`。
- v1.0 支持同一 surface 混用多个 Catalog：组件级 `@catalogId`（或函数级 `catalogId`）→ surface 默认 `catalogId` → 都没有则报错；**不会回退到能力列表**。混合的 Catalog 必须同为 A2UI v1.0。
- 规范区分两个概念：组件/函数名与实例 ID 的 **UAX #31 命名约束**；协议保留键采用 `@` 前缀（`@path`、`@call`、`@catalogId`、`@accessibility`、`@metadata`、`@checks`）。v0.9 的普通 `path`/`call` 对象在 v1.0 是普通字面量对象，不能做全局替换式迁移。

### 4.2 Basic Catalog v1.0（官方参考 Catalog）

- **Catalog ID**：`https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json`
- **18 个组件**：`Text`、`Image`、`Icon`、`Video`、`AudioPlayer`、`Row`、`Column`、`List`、`Card`、`Tabs`、`Modal`、`Divider`、`Button`、`TextField`、`CheckBox`、`ChoicePicker`、`Slider`、`DateTimeInput`。
- **14 个目录函数**：`required`、`regex`、`length`、`numeric`、`email`、`formatString`、`formatNumber`、`formatCurrency`、`formatDate`、`pluralize`、`openUrl`、`and`、`or`、`not`。
- **另有协议内置系统函数 `@index`**：不计入上述 14 个目录函数，只能位于模板循环的 Collection Scope 内，可带 `offset`，嵌套循环取最内层。无循环上下文时按场景报 `VALIDATION_FAILED` / `EXPRESSION_ERROR` / `EXECUTION_ERROR`。
- Basic Catalog 是“可选、可重样式的参考 Catalog”，并非强制唯一选择；生产宿主可以替换/扩展。v1.0 移除了 `theme`/`primaryColor`，视觉交给宿主框架。
- 静态函数调用权限：Basic Catalog 的函数未显式写 `allowedCallers` 的按默认 `rendererOnly`；`openUrl` 额外声明 `requiresUserActivation:true`。实现仍须按加载到的 Catalog 定义在运行时校验，不能写死。

> 具体属性、必需项、枚举与 UI 实现映射见 [04 组件与函数矩阵](04-component-catalog-matrix.md)。

## 5. 组件模型与响应式数据

### 5.1 平铺组件图

- 每个组件实例形如 `{ id, component, ...catalogProps, @catalogId?, @accessibility?, @metadata?, @checks? }`。`id` 是 surface 内唯一键；`updateComponents` 按 `id` 整条替换。
- `root` 挂载到隐式 `Surface` 容器的 `child:"root"` 下。在 `root` 到达之前，其他更新需缓冲；树中引用缺失/非法时跳过或显示占位，不影响无关子树。
- 容器通过 `Child`/`ChildList` 引用子组件 ID。`ChildList` 有两种形态：
  1. 静态数组 `["childA","childB"]`；
  2. 模板对象 `{ "path": "/items", "componentId": "itemTemplate" }` —— 这里的 `path` 是**普通字符串字段**，不是 `{"@path":...}` 数据绑定。
- 组件 `weight` 仅用于直接位于 `Row`/`Column` 下的相对权重（类似 `flex-grow`），不是通用样式字段。

### 5.2 数据绑定、作用域与类型转换

- 动态属性 `DynamicString` / `DynamicNumber` / `DynamicBoolean` / `DynamicStringList` / `DynamicValue` 可接受：字面量、数据绑定 `{"@path":"/abs"}`、函数调用 `{"@call":"...", "args":{...}}`。
- **根作用域**：以 `/` 开头的绝对路径始终从 surface 根模型解析。**Collection Scope**：模板每项创建子作用域，不以 `/` 开头的相对路径相对当前项解析；绝对路径仍可跳到根作用域。
- 路径规范化规则：折叠连续斜杠、去非根尾斜杠；`""` 或相对上下文中的 `.` 表示当前 scope；`updateDataModel` 的根 `/` 可替换为任意 JSON 值（虽然 `createSurface.dataModel` 与 `renderer_data_model` 的 wire 根是对象）。
- 非字符串插值转换：`null`/未定义 → `""`；数字/布尔 → 常规字符串；对象/数组 → 紧凑 JSON。`DynamicBoolean` 有完整强转表（`"true"` 忽略大小写为 true；其他字符串为 false；`0` 为 false、其他数字 true；`ValidationResult` 取 `.valid`；其他对象/数组/空为 false）。
- `CheckRule` 由 `condition`（DataBinding 或 FunctionCall）和可选 `message` 组成；函数型校验返回值可为 `ValidationResult { valid, code?, message?, severity? }`；`false` 布尔会转为带 severity `error` 的失败；`message` 的覆盖优先级依 condition 类型而不同。`Button` 上任何检查失败即自动禁用。
- **双向绑定是本地契约**：输入控件读路径并始终显示当前模型值；用户输入**立即**写回本地模型（路径不存在则创建）；绑定到同路径的其他文本/控件实时更新。只有用户触发 `action` 时才通过网络回传；不要把每次击键当网络事件。

### 5.3 更新与一致性

- `updateDataModel` 为 upsert：存在则替换、不存在则创建路径；`null` 删除键。
- `updateComponents` 替换整个组件对象。若宿主组件依赖 `@metadata`，替换时省略 `@metadata` 会清除旧 metadata，需要通知订阅者。
- 官方推荐 renderer 只更新变化子树，保持未变化兄弟节点的焦点与本地 UI 状态；这也是 uni-app 端性能的关键约束。
- 规范默认限制：结构遍历深度 50、表达式嵌套深度 100（超出报 `RECURSION_LIMIT_EXCEEDED`）；regex 模式长度 256 code points、被测值长度 4096 code points、静态防回溯安全预算 4096 bounded choices（超限返回 invalid 或 `EXPRESSION_ERROR`，具体按规范区分）。这些是协议底线，uni-app 层还应有更严格的消息大小/列表长度产品限制。

## 6. Action、函数与校验

| 能力 | 语义要点 | 本项目必须实现 |
| --- | --- | --- |
| `action.event` | 通知 Agent 用户意图，开启/继续 Agent 回合；Renderer 解析 `context`/`userMessage` 后发 `action` | 事件对象不丢字段；时间 ISO 8601；`sourceComponentId` 正确；不因本地校验失败误发 |
| `action.functionCall` | 用户手势直接调用已注册函数，不开新 Agent 回合；本地优先，无实现按规则转 `callAgentFunction` | 调函数前校验权限/参数；`requiresUserActivation` 仅真实手势可执行 |
| 动态属性/校验中的函数 | 求值、格式化、验证；异步函数有 pending，失败按规范降级 | 不得用 `new Function` 实现 `${...}`；做 AST 解释器和依赖追踪 |
| `callAgentFunction` | 本地没有实现的 Catalog 函数（或 schema-only 声明）可转远程；参数先解析并验证 | 超时、错误码、pending UI、失败后的值/校验/动作恢复规则；动作重试需新 `functionCallId` |
| `callRendererFunction` | Agent 主动调用 Renderer；必须校验 `allowedCallers`/用户手势/参数；嵌套 `@call` 和 `${...}` 也要查 | 载入 Catalog 定义做运行时校验；失败返回统一结构化错误，不抛出未捕获异常 |

**函数错误传播（事实要点）**：

- 动态值绑定失败 → 解析为 `null`，上报 `EXPRESSION_ERROR`（被路由的 Agent 函数失败时带 `functionCallId`），组件和兄弟保持挂载。
- 校验条件失败 → `{"valid":false,...}`，不使整个 surface 崩溃。
- 动作流水线失败 → 停止该动作后续步骤，不再派发事件；已产生副作用保留；surface 保持挂载；是否内联提示由适配器决定。
- 本地无实现的函数名默认尝试作为 Agent 函数路由；拼错函数名应得到 Agent 返回的 `UNKNOWN_FUNCTION`/`INVALID_FUNCTION_CALL`，不能静默忽略。

## 7. 无障碍与扩展

- 协议要求 Renderer **必须**把 `@accessibility` 的 `label`、`description`、`live`、`hidden` 映射到宿主无障碍能力，并根据组件可见文本推断默认语义；显式属性覆盖推断值（如按钮可见文字 “Submit”，但 `@accessibility.label="Send Form"` 时读屏应播报后者）。
- 扩展元数据容器：`metadata.extensions`（Catalog/Surface）、`@metadata.extensions`（组件实例）、`action.metadata.extensions`（出站动作）；键必须是 UAX #31 标识符；第三方扩展应使用组织前缀；合规 Renderer 必须忽略不识别的扩展键，不得因此拒绝消息。
- v1.0 新增扩展键位置：`createSurface.metadata.extensions`、组件 `@catalogId`/`@accessibility`/`@metadata`/`@checks`；`id` 与 `component` 不加 `@`；函数调用里的 `catalogId` 不加 `@`。

## 8. v0.9.x 到 v1.0 的关键差异（只做了解，不进入首版关键路径）

| 主题 | v0.9.x | v1.0 |
| --- | --- | --- |
| 绑定/调用键 | `{"path":...}`、`{"call":...}` | `{"@path":...}`、`{"@call":...}`；普通对象里的 `path`/`call` 不再被解释 |
| 组件信封键 | `accessibility`、`checks` | `@accessibility`、`@checks`、`@catalogId`、`@metadata` |
| Surface 初始化 | `catalogId` 必填，data/components 分开发 | `catalogId` 可选，`components`/`dataModel` 可在 `createSurface` 内联，data 先应用 |
| 删除数据 | 省略 `value` 删除 | `value` 必填，`null` 删除 |
| 函数 | 全部本地，`call` | 本地+远程 RPC，`@call`，`allowedCallers`/`requiresUserActivation`，`@index` |
| 多 Catalog | 单 surface 锁一个 | `@catalogId`/`catalogId` 可混用（同协议版本） |
| 主题 | 可带 `theme`/`primaryColor` | 移除，宿主样式 |

**结论**：若将来要兼容 v0.9.1，建议单独做 `legacy-transform`（消息规范化器）而不是在核心到处打分支；首版禁止把旧版键名混入 v1.0 测试夹具。

## 9. 对 uni-app Renderer 的 12 条硬需求

| 编号 | 需求 | 架构落点 |
| --- | --- | --- |
| R-01 | 纯运行时、无 DOM/`new Function`/动态代码执行 | `packages/core` 零平台依赖；自定义表达式 AST 解释器 |
| R-02 | 静态可枚举的组件分发，覆盖 18 个 Basic 组件 | 构建期代码生成 `A2uiDispatcher.vue` + 递归 `A2uiNode.vue` |
| R-03 | 全量消息状态机（6 下行 + 4 上行）及标准错误码 | `MessageProcessor` + `A2uiSession` |
| R-04 | JSON Pointer/作用域/模板循环/相对路径 | 统一 `resolveDynamic()`，带 `scopePath` 与 `scopeIndex` |
| R-05 | 14 个目录函数 + `@index`、`ValidationResult`、强转规则 | `catalog-basic/functions` + 一致性用例 |
| R-06 | Action、本地/远程函数、权限与用户激活边界 | `FunctionDispatcher` + RPC 关联表 |
| R-07 | 渐进渲染、缺失引用/未知组件/无效数据隔离 | 节点级错误边界 + 占位组件 |
| R-08 | 只更新变化子树，保留输入焦点 | 细粒度响应式桥接、稳定 key（surfaceId + componentId + scopePath + index） |
| R-09 | 可替换主题，不接受 Agent 下发 CSS | `--a2ui-*` tokens + `A2uiConfig` 宿主配置 |
| R-10 | 无障碍字段映射与默认语义推断 | 组件 `aria-*`/`role`/live 映射与测试 |
| R-11 | 数据安全：URL scheme、Markdown 清洗、原型污染、资源限制 | core 校验/限制 + 宿主 URL 策略 + 安全测试集 |
| R-12 | 能力与数据模型同步元数据 | `session.getCapabilitiesMetadata()` / 出站 hook |

## 10. 官方参考材料清单

### 10.1 必读

- 官网首页：<https://a2ui.org/>
- 协议总览：<https://a2ui.org/concepts/overview/>
- 消息概念：<https://a2ui.org/concepts/messages/>
- Catalog：<https://a2ui.org/concepts/catalogs/>
- 数据模型与绑定：<https://a2ui.org/concepts/data-binding/>
- Action 与 Functions：<https://a2ui.org/concepts/actions-and-functions/>
- SDK 分层与 conformance 说明：<https://a2ui.org/concepts/sdks/>
- 客户端集成指南：<https://a2ui.org/guides/client-integration/>
- v1.0 协议规范：<https://a2ui.org/specification/v1.0-a2ui/>
- v1.0 演进/迁移指南：<https://a2ui.org/specification/v1.0-evolution-guide/>
- v1.0 Basic Catalog 指南：<https://a2ui.org/specification/v1.0-basic-catalog-implementation-guide/>
- 官方路线图：<https://a2ui.org/roadmap/>
- 社区项目目录：<https://a2ui.org/ecosystem/renderers/>

### 10.2 官方仓库中的机器可读材料

- Basic Catalog v1.0 原始文件：<https://github.com/a2ui-project/a2ui/blob/main/catalogs/basic/v1/catalog.json>
- 协议 schema 与一致性用例入口：<https://github.com/a2ui-project/a2ui>（`specification/v1_0`、`conformance/core`、`blueprints/modules`；M0 需固定 commit 并复核具体路径）
- 文档聚合：<https://a2ui.org/llms-full.txt>

> 说明：在受限网络下，本次 Basic Catalog 内容通过官方仓库的 jsDelivr 镜像读取并与站点规范字段交叉核对；M0 正式入库时以 GitHub 固定 commit 的原始文件及其 LICENSE/归属记录为准。
