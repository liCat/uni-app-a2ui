# uni-app-a2ui 技术架构设计（v1.0 规划稿）

> 状态：规划稿，供 M0 评审；组件库 npm 主包名已确认为 `@keliyxyz/uni-app-a2ui`；内部拆分包名、组件前缀、配置字段名仍为工作名，M0 结束后冻结到 ADR。
> 协议目标：A2UI v1.0 + 官方 Basic Catalog v1.0。
> 设计原则：协议正确优先、跨端可运行、零任意代码执行、可替换传输、可替换主题、可按需扩展组件。

## 1. 设计目标与非目标

### 1.1 目标

1. **协议一致**：实现 A2UI v1.0 的消息、Catalog、数据绑定、模板作用域、函数/校验、Action 与双向 RPC 语义；官方 Basic Catalog 的 18 个组件、14 个目录函数和 `@index` 全部有可验证实现。
2. **多端一致**：同一套消息在 H5、微信小程序、**支付宝小程序**、App-Vue（Android/iOS）渲染出结构/交互一致的界面；平台差异通过适配器显式处理，不静默丢失功能。
3. **可嵌入**：不接管宿主路由、全局 store 或网络层；通过 `A2uiSession` 暴露清晰 API，能接入任意聊天/Agent 容器。
4. **可扩展**：宿主可用构建期工具注册自定义 Catalog 组件与函数，不修改库源码，也不引入运行时 `eval`/动态组件加载。
5. **可发布**：可作为 npm 公共包与 `uni_modules` 插件双轨发布，供 Vue CLI/Vite 社区与 HBuilderX 项目直接安装；体积、文档、版本、许可证、npm 页面与插件市场资料齐备。

### 1.2 非目标（v1.0）

- 不实现 Agent SDK、模型调用、提示词生成或推理格式解析（直接消费标准 wire messages）。
- 不实现完整的 A2A/MCP/AG-UI 绑定；只定义传输契约与最小适配器示例。
- 不支持 `uni-app x`、Vue 2、App-nvue/HarmonyOS 原生渲染、快应用等的“全端”承诺。
- 不支持从消息中加载任意自定义组件实现、远程脚本、WebView 沙箱或任意 HTML/CSS。
- 不内置遥测、云服务、账号体系或 API Key。

## 2. 平台分级与验收承诺

| 级别 | 平台 | v1.0 承诺 | 验证方式 |
| --- | --- | --- | --- |
| **Tier A** | H5/Web（移动端+桌面浏览器）；微信小程序；**支付宝小程序**；App-Vue Android/iOS | 完整渲染 Basic Catalog；消息/输入/校验/RPC 行为通过契约测试；作为 GA 阻塞项 | 单元/契约、构建、H5 E2E、微信自动化 E2E、支付宝 `minidev`/IDE + 真机验收清单（及可行自动化）、App 模拟器/真机清单、视觉基线 |
| **Tier B** | 抖音小程序、QQ 小程序、百度小程序等 | 尽量保持无平台 API 依赖与可编译；只记录实际冒烟结果，不默认写“支持” | 编译冒烟 + 核心流程人工检查；达到 Tier A 证据标准后才可升级声明 |
| **Tier C（不支持）** | App-nvue、uni-app x、Vue 2、快应用/360 等 | v1.0 不承诺；挂载时给出清晰诊断，必要时不渲染 | 不进入 GA 测试矩阵；后续单独立项 |

**能力声明诚实原则**：只有通过验收的平台才在 `package.json` 的 `uni_modules.platforms` 和 README 中标注“√”。渲染器对外暴露 `supportedCatalogIds` 必须按实际平台注册的 Catalog/函数生成；若某平台缺少必要能力，不得冒充完整官方 Basic Catalog ID，而应使用预览/子集 Catalog ID 并列出差异。

## 3. 分层架构

```text
┌─────────────────────────────────────────────────────────────────────┐
│ 宿主应用 / 聊天容器 / 业务页面                                        │
│  - 提供 transport 回调或直接 feed(message)                           │
│  - 提供主题、宿主能力（openUrl、图标、URL 策略）、错误/诊断回调       │
├─────────────────────────────────────────────────────────────────────┤
│ packages/renderer-uni-app（Vue 3 / uni-app）                        │
│  A2uiRenderer / A2uiSurface / useA2uiSession                        │
│  A2uiNode（递归节点） ← A2uiDispatcher（构建期生成静态分支）           │
│  18 个 A2ui* 组件 / 主题 / 平台适配器                                │
├─────────────────────────────────────────────────────────────────────┤
│ packages/core（纯 TypeScript，无 DOM/无 uni/无 Vue 依赖）            │
│  A2uiSession → MessageProcessor → SurfaceStore                      │
│  CatalogRegistry · ComponentValidator · PathResolver · Scope         │
│  Expression Interpreter · FunctionRegistry · CheckEvaluator          │
│  Action/RpcDispatcher · ErrorReporter · LimitsPolicy                 │
├─────────────────────────────────────────────────────────────────────┤
│ 可选宿主包：catalog-basic（官方 schema + 默认函数/元数据）            │
│ 示例传输适配器：InMemoryTransport / StreamTransport                   │
└─────────────────────────────────────────────────────────────────────┘
```

### 3.1 依赖方向规则

- `core` 不得 import `vue`、`@dcloudio/*`、DOM 类型实现代码、`uni` 全局对象或 Node 内置模块。
- `catalog-basic` 仅包含协议 schema、Catalog 元数据、函数实现与验收夹具，可依赖 `core` 的类型/注册接口，不渲染 UI。
- `renderer-uni-app` 依赖 `core` 和 `catalog-basic`，使用 Vue 3 响应式；不得把协议状态机写进 SFC。
- `cli`/`tools` 只在 Node 运行，可依赖 Ajv 等开发验证库，但不进入客户端产物。
- 所有跨边界对象使用可序列化普通 JSON + 只读视图；避免把类实例或 Vue proxy 暴露给 Agent/传输层。

## 4. 包与目录设计

> 主包名 `@keliyxyz/uni-app-a2ui` 已确认；内部包工作名 `@keliyxyz/uni-app-a2ui-*` 仍需 M0 查重并确认公开可发布性，同时冻结插件 ID。npm 与 `uni_modules` 的发布细则见 [08 npm 发布与社区分发方案](08-npm-distribution-plan.md)。

```text
packages/
  core/                         # npm: @keliyxyz/uni-app-a2ui-core（工作名）
    src/
      protocol/v1_0/       # 消息类型、解析、信封校验、版本常量
      catalog/             # Catalog 注册、组件/函数定义、UAX #31、父子和限额
      model/               # SurfaceStore、JSON Pointer、Scope、不可变更新
      expression/          # AST、解析器、解释器、内建函数调度
      functions/           # 与 Basic 无关的通用执行框架、ValidationResult 强制转换
      session/             # A2uiSession、出站队列、RPC 关联与超时、metadata
      errors/              # 标准错误码、结构化诊断、路径信息
      limits/              # 深度、大小、数量、超时产品默认值
  catalog-basic/                # npm: @keliyxyz/uni-app-a2ui-catalog-basic（工作名）
    src/
      catalog.json         # 上游复制件 + 校验和（不改 catalogId）
      common_types.json
      functions/           # 14 个函数实现与 locale 数据接口
      registry.ts          # 组件/函数元数据、主题无关
  renderer-uni-app/             # npm: @keliyxyz/uni-app-a2ui（主包，已确认；保留可被 uni-app 编译的 SFC 源文件 + 预构建 JS/CSS + 类型）
    src/
      components/          # 对外的 a2ui-surface、a2ui-renderer 等 SFC
      internal/            # A2uiNode、生成的 A2uiDispatcher、A2uiMarkdown、A2uiIcon 等
      composables/         # useA2uiSession / useSurfaceSnapshot
      adapters/            # uni 平台能力适配器（H5/MP-Weixin/MP-Alipay/App）
      theme/               # tokens、默认 SCSS/CSS 变量、暗色预留
      registry/            # 注册表源与 build-time codegen 接口
  cli/                          # npm: @keliyxyz/uni-app-a2ui-cli（工作名）
    src/                   # a2ui register / a2ui codegen / a2ui sync-spec
dist/npm/                      # npm 发布用 dist（按包生成，files 白名单控制，不含源码/测试/密钥）
uni_modules/<authorId>-a2ui/   # uni_modules/插件市场用 dist（由同一 commit 与版本构建）
  components/              # easycom 对外组件（由构建生成）
  js_sdk/                  # 预构建 JS
  static/                  # 图标资源（如采用静态 SVG/字体）
  package.json, readme.md, changelog.md, license.md
examples/demo-app/
tests/
  conformance/             # 固定 commit 的上游用例 + 扩展适配器
  e2e/                     # uni-automator 场景
third_party/a2ui/          # 上游文件、LICENSE/NOTICE、SOURCE.lock
```

**双轨构建约定**：

- `packages/renderer-uni-app` 构建两份消费产物但共用同一源码与协议内核：npm 包把 `components/` 的 SFC 源文件（uni-app 编译器需要读取模板并做条件编译）与预构建 JS/CSS/类型一起发布到 `dist/npm`；`uni_modules` 产物把等价内容放入 `components/`、`js_sdk/`、`static/`。禁止手改其中一份，构建脚本负责生成与 diff 校验。
- npm 包遵循 `exports`/`files`/`sideEffects` 最佳实践，`peerDependencies` 标注 Vue 3（`@dcloudio/uni-app` 是否为 peer 需 M0 按官方先例与安装实测决定）；scoped 包显式 `publishConfig.access=public`，发布前 `npm pack --dry-run`/tarball 列表检查。
- 安装入口（主包名已确认；**2026-12-23 按实际 tarball 落地更新**）：`npm i @keliyxyz/uni-app-a2ui`，并在 `pages.json` 配置 `easycom.custom` 将 `^a2ui-(.*)` 映射到 `@keliyxyz/uni-app-a2ui/components/a2ui-$1/a2ui-$1.vue`；运行时 API 从包入口（`lib/index.js`）import。该映射已通过 `npm pack` tarball 在干净项目的微信/支付宝构建验证；内部组件不再有 `internal/` 目录，`a2ui-node` 依赖 easycom 规则由编译器写入自引用注册。
- 版本单一来源：所有 npm 包、`uni_modules` 产物、Git tag、CHANGELOG 共享同一个库版本；发布顺序由脚本自动处理（core → catalog-basic → uni-app → cli），避免半发布状态。

## 5. 协议内核（core）设计

### 5.1 消息入口与处理顺序

`A2uiSession` 负责会话级能力，`MessageProcessor` 负责一次会话内的多个 surface（官方语义中 `surfaceId` 在同一个 processor 上下文内唯一）。建议默认一对话一 session；也允许宿主为每条消息/每回合创建独立 session 以降低状态串扰。

```ts
// 建议 API（规划稿）
const session = createA2uiSession({
  catalogs: [basicCatalogV1],
  transport,                    // 可选：send()/subscribe()；也可只用 outbound 回调
  strict: true,                 // 严格模式默认；relaxed 用于前向兼容
  locale: 'zh-CN',
  host: {
    openUrl: async (url, meta) => { /* 宿主或平台适配器实现 */ },
    resolveIcon: ...,
    urlPolicy: ...,
  },
  limits: { maxMessageBytes: 256 * 1024, maxSurfaces: 8, maxComponentsPerSurface: 2000 },
});

session.ingest(messageOrMessages);       // 单条或按到达顺序的批次
session.onOutbound((message, metadata) => { /* 发给 Agent */ });
session.getCapabilitiesMetadata();        // a2uiRendererCapabilities
session.getDataModelMetadata();           // sendDataModel=true 的 surfaces
const out = await session.dispatchUserAction(surfaceId, componentId, { userActivation: true });
```

**处理规则（必须与规范一致）**：

1. `createSurface` 先注册 surface 与默认 Catalog；若同条消息含 `dataModel` 和 `components`，**先写 dataModel 再写 components**。
2. `updateComponents` 对每个组件按 `id` upsert；**整条替换**；收到 `root` 前组件缓存但不渲染树；收到后按引用解析。
3. `updateDataModel` 用 RFC 6901 upsert；`null` 删除键；缺省/`/` 替换根；缺失中间容器按实现语义创建（遇到非容器需按规范报错，M1 以官方用例为准）。
4. `deleteSurface` 幂等；清理所有异步 RPC、播放器、定时器、watcher 与缓存；不等待未完成请求。
5. `callRendererFunction`/`agentFunctionResponse` 按 `functionCallId` 关联；异步执行不阻塞后续 envelope；出站前完成权限与参数校验。
6. 每个消息处理完发布不可变快照/变更集；失败以结构化错误上报，**一个坏组件/坏值不应导致整个页面白屏**。
7. 严格/宽松模式：严格模式拒绝未知键、错误枚举、非法保留键；宽松模式可按规范对可忽略字段做前向兼容（例如丢弃 v1.0 `createSurface` 中已移除的 `theme`），但实现要单独测试，不能悄悄接受错误类型。

### 5.2 SurfaceStore 与响应式边界

每个 Surface 维护：

```ts
interface SurfaceState {
  id: string;
  defaultCatalogId?: string;
  protocolVersion: '1.0';
  sendDataModel: boolean;
  components: Map<string, ComponentRecord>; // 以 id 为键
  dataModel: JsonValue;                    // 逻辑根可以是对象/数组/标量
  rootReady: boolean;
  revision: number;
  nodeState: Map<string, ...>;             // 组件本地 UI 状态（Tab 索引、Modal 开关等）不进入 dataModel
}
```

- **纯 TS 部分**只保存逻辑状态和订阅者；Vue 层通过 `useSyncExternalStore` 风格的 `subscribe` + `getSnapshot` 或 `shallowRef` 绑定，**不要将整个 store 深度 reactive 化**，否则每次模型更新会触发大范围依赖追踪与小程序序列化。
- **变更集**：`MessageProcessor` 输出 `{ addedOrReplacedIds, removedIds?, dataPathsChanged?, surfaceCreated?, surfaceDeleted? }`。渲染器为每个 `A2uiNode` 提供按节点计算的属性解析结果；可用依赖版本/节点版本做 memoization。M2 先保证正确，M5 再针对基准优化。
- **稳定节点身份**：UI 组件 key = `surfaceId | componentId | scopePath | templateItemKey`；模板项优先使用 `@index`/路径段作为局部 key，数据重排后若上游变更路径应使其更新。不要用随机数 key，否则输入焦点会丢。
- **本地 UI 状态**（例如 Tabs 当前页、Modal 是否打开）不写进 A2UI data model（协议没有对应字段），按组件实例保存在逻辑层的节点状态表，节点被删除时清理。
- **避免 Vue Proxy 泄漏**：从 store 交给 `JSON.stringify`/transport 的必须是原始数据副本；对数组/对象更新时生成必要的浅拷贝，确保 Vue 能感知变更且协议数据不被外部改写。

### 5.3 JSON Pointer 与数据模型

实现独立 `json-pointer.ts`：

- 解析 RFC 6901：`""` 为根；`~1`→`/`，`~0`→`~`；处理数组下标与 `-`（写入/更新语义按规范与官方测试）；拒绝非法转义。
- 路径规范化：按 v1.0 要求折叠重复 `/`、去非根尾 `/`；区分根相对与 collection scope；**不能对 `path` 字段做通用 `@path` 替换**。
- 写入安全：禁止 `__proto__`、`constructor`、`prototype` 作为可写键造成原型污染；中间容器创建用安全对象/Map；失败上报 `DATA_ERROR`。
- 值删除：v1.0 `value:null` 删除目标键；根替换则整体更新；保留 `undefined` 与 `null` 的差异并写测试。
- 路径变更通知：至少记录“被写的路径”；渲染层解析某绑定路径时注册依赖或比较上一快照，以便只重算受影响节点。具体按路径前缀订阅还是使用选择器缓存，在 M1 用基准决定。

### 5.4 DynamicValue 解析器与作用域

统一入口：

```ts
type EvalScope = {
  root: JsonValue;
  basePath: string;        // Collection Scope 的当前项路径，根作用域为 "/"
  index?: number;          // 当前模板项索引
  parent?: EvalScope;      // 嵌套列表用于 @index 与相对路径
  surfaceId: string;
};

resolveDynamic<T>(value: JsonValue, expected: DynamicKind, scope: EvalScope, ctx): Promise<Resolved<T>>;
```

- **区分字面对象、DataBinding、FunctionCall**：v1.0 只有 `@path`/`@call` 是协议指令；普通对象里的 `"path"`/`"call"` 是数据。未知单 `@` 键报 `INVALID_RESERVED_KEY`；`@@` 前缀转义为字面 `@`。动态对象内允许的 `@` 规则要按 schema/规范实现并单测。
- **解析顺序**：`@path` 直接解析绝对/相对路径；`@call` 先解析 Catalog（call 自身 `catalogId` → surface 默认），再查系统函数/本地函数/远程路由；`args` 中递归求值。参数求值支持嵌套 `@call`、`@path` 与 `${...}` 表达式。
- **类型强制**：`DynamicString`/`DynamicNumber`/`DynamicBoolean`/`DynamicStringList` 按规范强转/校验；`ValidationResult` 转布尔等规则在统一函数实现中，不在组件层各写一份。
- **未就绪/缺失**：解析到 `undefined`/缺失路径输出空值/占位（按组件与字段），不抛异常到页面；同时可按诊断级别记录。
- **深度限制**：结构遍历默认 50、表达式嵌套默认 100；解析器进入循环/嵌套时计数并抛出结构化错误 `RECURSION_LIMIT_EXCEEDED`。组件图循环（A 引用 B、B 引用 A）也必须有 visiting 检测，不能只靠深度限制。
- **异步**：返回可能为 `pending` 的句柄（来自 Agent 函数）。渲染器显示 pending/保留旧值策略在组件适配器定义；不得阻塞 sibling 的解析。

### 5.5 表达式解释器与 `formatString`

**禁止使用 `eval`/`new Function`**（小程序与安全边界均不可接受）。实现：

1. **词法/语法分析**：支持 `${...}` 插值、`${/path}`、`${relative/path}`、`${func(arg: value, ...)}`、嵌套函数、字符串/数字/布尔/null 字面量、`\${` 转义；语法以官方 `formatString` 描述和一致性夹具为准。
2. **Catalog 绑定**：`${...}` 内非系统函数调用解析为“包含该 formatString 的 catalog”（不是 surface 默认 catalog）；`@index()` 等系统函数无 catalog；catalogId 不可写在 `${...}` 内。
3. **求值**：解析参数时递归求值动态绑定/函数；所有本地函数同步执行，涉及远程 Agent 函数/异步宿主函数进入 pending，带请求上下文与取消/过期保护。
4. **输出转换**：依据规范把非字符串值转字符串（null/undefined → `""`，对象/数组 → 紧凑 JSON，数字/布尔按 ECMAScript 规则）。
5. **安全**：限制表达式长度、参数个数、嵌套深度、总求值步数；错误带 `EXPRESSION_ERROR` 与路径；不支持任意 JS 运算符/属性访问/赋值/原型访问。`formatString` 文档示例中的 `+` 运算不实现；字符串拼接用 `formatString` 本身。

### 5.6 函数注册、调用边界与 RPC

```ts
interface A2uiFunctionDefinition {
  name: string;
  returnType: FunctionReturnType;
  allowedCallers?: 'rendererOnly' | 'agentOnly' | 'rendererOrAgent'; // 默认 rendererOnly
  requiresUserActivation?: boolean; // true 时必须 rendererOnly
  schema: JsonSchema;               // 来自 Catalog
  execute?: (args: unknown[], ctx: FunctionContext) => unknown | Promise<unknown>;
}
```

**调用决策表（实现时按规范逐条测试）**：

- 系统函数（`@index` 等）永远本地；不在 catalog 中；无循环上下文按场景报错。
- 本地有可执行实现的 Catalog 函数：检查 `allowedCallers` 与 `requiresUserActivation`，再执行；`agentOnly` 不可被组件属性/action/checks 调用。
- 本地无可执行实现：按 v1.0 的 fallback 规则视作 Agent 函数，先应用 Catalog 声明边界（`agentOnly` 不可出现在组件属性/校验/action；`requiresUserActivation:true` 在无手势时禁止派发），再发 `callAgentFunction`（带解析后的 `catalogId`、已解析且校验过的 args 与 `functionCallId`）。注意：`rendererOnly` 只禁止 Agent 通过 `callRendererFunction` 反向调用 Renderer，**不禁止** Renderer 把仅声明 schema、本地无实现的函数路由给 Agent；实现必须区分“声明存在”与“本地可执行”，并用契约测试锁定该行为。
- 收到 `callRendererFunction`：必须显式带 `catalogId`；检查 `allowedCallers`、参数 schema、`requiresUserActivation`（RPC 场景无用户手势，要求激活的一律拒绝）、未知 catalog/函数 → 返回 `rendererFunctionResponse.error`（`INVALID_FUNCTION_CALL`）；执行异常 → `EXECUTION_ERROR`；成功 → `{ value }`，void → `value:null`。
- RPC 关联结构：`Map<functionCallId, { kind, surfaceId, resolver, timer, createdAt }>`；默认超时如 15s（宿主可配），超时错误结构化上报，迟到响应忽略并计数。`functionCallId` 用安全唯一 ID（不依赖 `crypto.randomUUID` 在所有小程序永远存在，可适配器生成）。
- 防重入/递归：函数调用栈深度计入表达式预算；一次 action 的异步步骤有取消令牌，surface 删除后不再派发后续副作用。
- 组件动作 `action.functionCall` 走同一调度器，确保权限、args 校验、校验失败/异常的错误码完全一致。

### 5.7 `@checks` 与错误恢复

- `CheckEvaluator` 对单个 CheckRule 输出 `{ valid, message?, severity?, code? }`；不通过的规则用于输入组件展示错误态，Button 任一失败则禁用交互。
- 动态函数 pending 时按钮/输入如何表现由组件与规范决定（通常禁用或保留旧有效状态；M1 对照一致性用例确定，并写进契约测试）。
- 远端函数失败时：动态值解析为 `null`；校验失败为 invalid；动作停止后续步骤，错误上报给 Agent（`error` 消息/结构化事件），surface 不卸载。组件级错误边界只降级相关组件，不使整个页面崩溃。
- 错误对象至少含 `code`、`message`、`path?`、`surfaceId?`、`functionCallId?`、`componentId?`；生产模式避免把内部堆栈发给 Agent；开发模式可在控制台提供扩展诊断。

## 6. uni-app 渲染层设计

### 6.1 公开组件

建议提供两个 easycom 入口（名称暂定）：

```html
<!-- 渲染某个 surface（最常见） -->
<a2ui-surface :session="session" surface-id="main" />

<!-- 渲染当前 session 的全部 surface（聊天流/多卡片容器） -->
<a2ui-renderer :session="session" />
```

Props 草案：

| 组件 | Prop | 说明 |
| --- | --- | --- |
| `a2ui-surface` | `session` | `A2uiSession` 实例，必填 |
| | `surfaceId` | 目标 surface；不存在时渲染空/加载占位 |
| | `emptyFallback` / `errorFallback` | 可选插槽；不使用 `JSSlot` 依赖，按 uni-app 普通 slot 能力实现并做平台验证 |
| `a2ui-renderer` | `session` | 订阅全部活动 surface，按创建顺序渲染 |
| | `maxSurfaces` | 展示上限（默认取 limits） |

所有样式类带 `a2ui-` 前缀，避免污染宿主。库不注册全局 Vue 插件为必需步骤（easycom/显式 import 均可）；如提供 `app.use(A2uiUniApp)`，仅用于可选默认主题/全局配置，且 M0 验证在目标平台可用。

### 6.2 静态分发器与递归节点

#### 生成流程

```text
registry.ts / a2ui.config.ts
   ├─ 内置注册：Text → A2uiText，Image → A2uiImage，…（18 项）
   └─ 宿主注册：FlightCard → FlightCardRenderer
              │
              ▼  pnpm a2ui codegen
   internal/A2uiDispatcher.generated.vue   （静态 v-if/v-else-if）
   internal/A2uiNode.vue                    （自递归遍历 children）
   registry.generated.ts                    （类型 + 覆盖检查）
```

`A2uiDispatcher.vue` 逻辑示意（真实产物由生成器维护，不手写改）：

```vue
<template>
  <a2ui-text v-if="type === 'Text'" :node="node" :ctx="ctx" />
  <a2ui-image v-else-if="type === 'Image'" :node="node" :ctx="ctx" />
  <!-- ... 其余内置/自定义组件 ... -->
  <a2ui-unknown v-else :type="type" :node="node" :ctx="ctx" />
</template>
```

`A2uiNode.vue` 负责：

- 接收 `session`、`surfaceId`、`componentId`、`basePath`（作用域路径）、`index?`；
- 从 surface 快照取组件记录；缺失则渲染占位；
- 将 scope 解析结果传给 dispatcher 的具体组件；
- 作为子组件的递归宿主：具体容器组件通过 `A2uiNode`（自引用）或公共 `A2uiChildren` 渲染子节点；
- 处理错误边界、节点移除和诊断上报。

**M0-03 必须验证的细节**：

1. `A2uiNode.vue` 的自引用在 H5/微信小程序/支付宝小程序/App-Vue 的实际编译产物与运行行为；是否需要在 `script` 中声明 `name: 'A2uiNode'` 或依赖 SFC 文件名。支付宝需特别注意静态分发器不能依赖 `<component :is>`。
2. 深层嵌套（至少 10 层组件 + 嵌套 List）是否触发平台组件层级/渲染性能问题。
3. 静态分发器 18 个分支对产物体积与编译时间的影响；如太大，可按渲染类型拆成多个分发器，但 M0 先测单文件基线。
4. `v-for` + 递归 + key 的行为，特别是输入控件焦点在数据更新后是否保持。

**为什么不用 `<component :is>`**：见 [02 平台调研](02-uniapp-platform-study.md) 第 2 节。即使 App/H5 可用，为了同一份组件在微信小程序和支付宝小程序也能运行，也必须以静态分发器为主，不能做两套分叉实现。

### 6.3 容器与子组件约定

- 每个组件 SFC 只接收自己需要的“已解析属性 + 回调集合 + 节点上下文”，不直接访问全局 `session` 单例；优先通过 `provide/inject` 注入只读上下文（官方 Vue 3 API 表显示 `provide/inject` 在 H5/App/微信小程序均支持，仍需在 M0 实测组件内 inject）。
- 组件内部不解析原始 JSON Pointer（除输入控件写回值需要通过受控方法），由 `A2uiNode`/绑定层统一解析并转为响应式 props；这样可以集中实现类型强转、缓存、pending 与错误语义。
- 子节点渲染器 API 草案：

```ts
interface A2uiNodeContext {
  nodeId: string;
  componentType: string;
  scopePath: string;
  index: number | null;
  renderChild(childId: string): void; // 在模板中通过 <a2ui-node> 使用，实际实现按静态模板约束调整
  resolve(props: Record<string, JsonValue>): ResolvedProps; // 优化版可拆分
  writePath(path: string, value: JsonValue): void;           // 受控双向绑定
  invokeAction(action: unknown, event: unknown): void;
  getChecks(componentId: string): CheckView[];
  a11y: (componentId: string) => A11yProps;
  goToComponent?(id: string): void;
}
```

> 模板内不能传递/渲染函数返回的 VNode（小程序不支持 render）。上面接口仅表达职责边界；具体 SFC 通过静态子组件标签、slot 或限定结构实现，在 M2 细化。

### 6.4 动态列表（ChildList 模板）实现

- 对于 `{ path, componentId }`：解析 `path` 得到数组；在父容器模板中 `v-for="(item, index) in list"`，每项渲染 `<a2ui-node :component-id="templateComponentId" :base-path="itemPath" :index="index" :key="stableKey" />`。
- itemPath = 规范化后的集合路径 + `/` + index（或对象键）；相对路径 `"name"` 解析为 `itemPath + "/name"`；绝对路径 `/company` 仍解析到根。
- 嵌套列表的 scope 链：`EvalScope.parent` 形成链，`@index` 取最近 Collection Scope；`@index(offset:1)` 加 offset。
- 非数组/路径缺失：渲染空列表或占位，不崩溃；记录诊断；数组更新时只重算受影响项。
- 列表 key：由 `templateComponentId + itemPath`（或宿主提供的稳定键范围）构成；若数据插入到头部，按 index key 会移动所有项，M5 评估是否支持从对象稳定 ID 派生 key（需要协议外可选配置，不改变协议语义）。

### 6.5 主题与样式系统

- **协议边界**：v1.0 不再携带 `theme`/`primaryColor`，Agent 不能指定颜色或 CSS；所有视觉由宿主主题与组件默认 tokens 决定。
- **主题入口（建议）**：
  - CSS 变量 `--a2ui-color-primary`、`--a2ui-color-on-primary`、`--a2ui-color-surface`、`--a2ui-color-on-surface`、`--a2ui-color-border`、`--a2ui-color-error`、`--a2ui-font-family-base`、`--a2ui-font-size-body` 等；
  - JS 配置 `createA2uiTheme({...})` 或 `<a2ui-surface :theme="theme">`，用于 CSS 变量不易覆盖的小程序场景；M0 验证 CSS 自定义属性在目标平台的 WebView/原生组件中的支持与穿透规则。
- **默认主题**：中性、可读、无品牌依赖；至少提供浅色；暗色模式先预留 token 集，若工期允许作为 beta 增量。禁止用 Agent 数据拼接 style 字符串；只接受受枚举约束的布局值（`justify`、`align`、`weight`、`fit` 等）。
- **单位**：间距/圆角/字号使用 `rpx` 或 CSS 变量；桌面 H5 需约束最大宽度与响应式；媒体组件宽高按容器比例自适应。
- **重量 (`weight`)**：仅在 `Row`/`Column` 的直接子组件上设置；实现为 flex 主轴伸缩（注意 nvue 不支持，但不在 v1 范围），默认权重需与官方 renderer 行为对齐（M0 用官方示例/社区实现核对默认值）。

### 6.6 平台适配器接口

```ts
interface A2uiHostAdapters {
  openUrl(url: string, options: { userActivated: boolean }): Promise<void>;
  copyText?(text: string): Promise<void>;
  showToast?(text: string): void;
  getLocale?(): string;
  now?(): number; // 可测试注入
  createAudioPlayer?(options: AudioOptions): A2uiAudioHandle;
  setClipboard? ...
  resolveIcon?(name: string, svgPath?: string): IconAsset;
  getSystemInfo?(): { platform: string; osName?: string; windowWidth?: number; };
  onBackPress?(handler: () => boolean): () => void;
}
```

- H5 使用浏览器能力但封装在 adapter 内；App-Vue 使用 `plus.runtime.openURL`/`plus.clipboard` 或对应的 `uni` API（M0 验证）；微信/支付宝小程序外部网页不能直接打开或受业务域名白名单限制时，采用“复制链接 + 可配置提示”或宿主提供的 `web-view` 跳转策略，**不静默失败**。支付宝的具体外链/`web-view` 行为由 M0-05 记录、M4-04 在 `adapters/mp-alipay` 落地。
- 平台适配器新增 `adapters/mp-alipay`：承载支付宝 `input.controlled` 受控输入策略、`cover-view` 不嵌套/无 `scroll-top` 的降级、`picker` 差异、支付宝授权/预览辅助等；组件中禁止散落未验证的平台判断。详见 [09 支付宝专项方案](09-alipay-mini-program-plan.md)。
- `openUrl` 在 core 先做 scheme/URL 策略校验（默认只允许 `http:`、`https:`、`mailto:`、`tel:`，可配置；禁止 `javascript:`、`data:`、`file:`、本地路径等）；必须满足 `requiresUserActivation`，且 adapter 也要检查调用来源标记。用户拒绝/失败按 `EXECUTION_ERROR` 上报，避免崩溃。
- 图标与 Markdown 的平台策略详见 [04 组件矩阵](04-component-catalog-matrix.md)；所有平台差异必须通过统一接口返回结果，而不是在组件模板里散落判断。

## 7. 传输与会话集成

### 7.1 传输接口（建议）

```ts
interface A2uiTransport {
  /** 发送一条出站 envelope；metadata 按绑定的位置放置（如消息外层 metadata 字段） */
  send(message: RendererToAgentEnvelope, metadata?: A2uiTransportMetadata): void | Promise<void>;
  /** 订阅来自 Agent 的 A2UI 消息/批次（按到达顺序） */
  subscribe?(listener: (message: AgentToRendererEnvelope | AgentToRendererEnvelope[]) => void): () => void;
}

interface A2uiTransportMetadata {
  a2uiRendererCapabilities?: unknown;
  a2uiRendererDataModel?: unknown;
  [bindingKey: string]: unknown;
}
```

- `A2uiSession` 不关心线上是 WebSocket、SSE、HTTP 轮询还是宿主内存队列；它只保证：
  1. 入站批量消息按顺序应用；
  2. 出站消息附带能力元数据（按需）与 `sendDataModel=true` 的 `a2uiRendererDataModel`；
  3. 每条出站消息仅发给创建该 surface 的 Agent/通道（多 Agent 场景由宿主按 surface 路由；core 至少保留 `surfaceId` 路由信息）。
- 提供 `InMemoryTransport` 与 `JsonlStreamParser`（逐行 JSON，防半包/非法行）作为示例/测试；WebSocket/SSE/fetch 适配器可作为独立包或示例，不把特定后端协议写进组件。
- 直接嵌入场景：宿主不需要 transport，只要调用 `session.ingest(messages)` 并监听 `onOutbound` 即可把出站消息转发给聊天后端。

### 7.2 出站与元数据

- `action` 的时间戳用 ISO 8601（`new Date().toISOString()` 在支持的 JS 引擎可用；M0 验证小程序 ES 版本，必要时 adapter 提供 clock）。
- `sendDataModel=true` 的 surface 的完整模型在**每条**发往创建 Agent 的消息的元数据中附带；不向其他 Agent 泄露。
- 能力元数据由实际注册的 Catalog 动态生成（`supportedCatalogIds` 顺序 = 优先），不要把 `inlineCatalogs` 默认打开；如未来支持 inline Catalog，必须走校验与信任边界。
- 不自动在网络层重发动作；传输失败通过 error/诊断回调处理，重试策略由宿主负责，避免重复下单等副作用。

## 8. 自定义 Catalog 与组件扩展

**目标**：宿主能在不改库源码的前提下增加 `FlightCard` 等领域组件，并让 Agent 拿到同一份 Catalog。

**工作流（建议）**：

1. 在宿主项目 `a2ui.config.ts` 中声明 `defineA2uiCatalog({ id, protocolVersion:'1.0', components: {...}, functions: {...} })` 或注册 `defineA2uiComponent({ name:'FlightCard', component: () => import('./FlightCard.vue'), schema })`。
2. 运行 `a2ui codegen`：生成/更新本地 `registry.generated.ts`、`A2uiDispatcher.generated.vue`（或在客户端生成包中注入组件分支），并校验：
   - 组件名/属性符合 UAX #31 与 Catalog schema 规则；
   - 所有声明组件都被分发器覆盖（无遗漏/无重复）；
   - 组件 schema 给出的属性与实际渲染组件声明一致（类型/必填的静态可检查部分）。
3. 宿主构建时把静态分发器编入；Agent 侧加载由同一份 schema 导出的 `catalog.json`（库不负责 Agent SDK，但可导出 catalog 文件）。
4. CI 检查生成文件是否与配置一致（`a2ui codegen --check`），防止运行期出现未知组件。

**边界的诚实说明**：

- 自定义组件不是动态运行时加载；新增/变更组件需要重新编译。对于需要热更新 UI 的 Agent，仍通过已有组件树 + dataModel 更新来表达。
- 自定义组件渲染函数接收已解析的 props 与受控上下文；不得在组件内部直接 `eval` 模板或绕过 core 的绑定/校验/访问控制。
- 自定义函数同样区分 renderer/agent 调用边界；注册时要求显式声明 `allowedCallers`（或按规范默认 `rendererOnly`）。

## 9. 安全与资源限制设计

### 9.1 威胁模型（在 Agent/消息不可信的前提下）

| 风险 | 设计对策 | 验证 |
| --- | --- | --- |
| 任意代码执行 | 不发 JS/HTML/CSS；表达式 AST 解释器；禁止 `eval`/`new Function`/动态 `import` | 全仓扫描禁用 API、恶意 payload 测试 |
| XSS/富文本注入 | `Text` Markdown 用白名单子集解析为 `rich-text` 可接受节点；不渲染原始 HTML/链接/图片；清理危险 `href`/事件属性（若某节点需 URL） | 恶意 Markdown/HTML 夹具 |
| 原型污染 | JSON Pointer 写操作拒绝 `__proto__`/`constructor`/`prototype`；对象创建用 `Object.create(null)` 或 Map；深度/大小限额 | 属性污染测试、fuzz |
| 资源耗尽/卡顿 | 限制消息字节、surface 数、组件数、列表项数、表达式嵌套/步数、结构深度 50、表达式深度 100、待处理 RPC 数量；大列表窗口化 | 极限帧与内存测试 |
| 正则 ReDoS | 实现规范定义的 A2UI regex 方言与静态安全检查（长度、嵌套、回溯预算、被匹配长度上限） | 官方正反例 + 安全用例 |
| 恶意 URL/协议 | scheme 白名单，拒危险 scheme；openUrl 必须 user activation；平台 adapter 双重校验 | 安全用例 + 平台真机验证 |
| RPC 权限/越权 | 运行期按 catalog `allowedCallers`/`requiresUserActivation`/args schema 校验；未知/未授权一律 `INVALID_FUNCTION_CALL`；`agentOnly` 不可用于属性/校验/动作 | 合约测试 + 伪造 `callRendererFunction` |
| 多 Agent 数据泄露 | `sendDataModel` 只发给创建该 surface 的 Agent；metadata 由 session 按 surface 构造 | 会话隔离测试 |
| 供应链/上游漂移 | 固定上游 commit + license/NOTICE；依赖白名单与 lockfile；生成物 CI 校验 | 依赖审计、CI |
| 遥测隐私 | 默认零遥测；诊断仅本地事件；宿主可配置过滤 | 代码审查、文档、插件声明 |

### 9.2 默认限额（项目策略，非全部来自协议）

> 协议明确默认：结构遍历深度 50、表达式嵌套深度 100、regex pattern 256 code points / 输入 4096 code points。其余为产品默认建议，M0/M5 可调，但必须在配置中可改并向宿主文档披露。

| 项 | 建议默认 | 超限行为 |
| --- | --- | --- |
| 单条消息字节数 | 256 KiB（H5/App），128 KiB（小程序） | 拒绝消息并报 `VALIDATION_FAILED`/宿主错误；不崩溃 |
| 单 session 活动 surface | 8 | 忽略新 surface 并诊断 |
| 单 surface 组件数 | 2,000 | 拒绝后续 updateComponents 并诊断 |
| 单列表模板展开项 | 1,000（超过启用窗口化，极端 10,000 拒绝） | 窗口化/截断并给可见提示与结构化诊断 |
| 表达式长度/嵌套/步数 | 4,096 字符/100 层/10,000 步 | `EXPRESSION_ERROR` / `RECURSION_LIMIT_EXCEEDED` |
| 待处理异步函数 | 32/surface | 拒绝新调用并返回结构化错误 |
| RPC 超时 | 15,000 ms（宿主可改） | 结构化超时错误，迟到响应丢弃 |
| 文本长度 | 单字段 32,000 字符（可配） | 截断 + 诊断或拒绝该组件 |

## 10. 可观测性与调试体验

- 开发模式提供可选的 `A2uiDebugPanel`（默认不编入或按需加载），展示：活动 surface、最后 N 条消息、错误列表、组件树/数据模型 inspector、性能计时。参考 A2UI Composer/Playground 的调试思路，但不依赖外部服务。
- 生产模式只通过 `onDiagnostic` / `onError` 回调向宿主暴露结构化事件（带组件路径、错误码、去敏消息），不打印 payload 到控制台，不自动上报。
- 所有消息处理返回可追踪的结果摘要（接受的 surface、错误列表），便于宿主写集成测试。

## 11. 关键架构决策记录（ADR 摘要）

| ADR | 决策 | 理由 | 重新评审条件 |
| --- | --- | --- | --- |
| ADR-01 | 协议内核自研纯 TS，不直接依赖 `@a2ui/web_core` 作为运行时 | 需要无 DOM、小程序可用、可控体积与无动态代码；官方 web_core 面向浏览器渲染 | 若官方发布经证实适配小程序/uni-app 的纯运行库，M0 可重新评估 |
| ADR-02 | 静态生成分发器 + 递归 `A2uiNode`，不用 `<component :is>` 作为主路径 | 官方平台差异：微信小程序不支持动态组件，非 H5 无 render/字符串模板 | 若目标平台矩阵只保留 H5/App 且放弃小程序，才可考虑动态方案（不建议） |
| ADR-03 | 运行时不用 `eval`/`new Function`；自研表达式解释器 | 小程序环境限制 + 安全边界 + 可审计 | 无（非目标） |
| ADR-04 | `core` 不依赖 Vue/Pinia/uni API；桥接层独立 | Node 可测、可跨渲染器复用、避免宿主 state 冲突 | 无 |
| ADR-05 | v1.0 不支持 App-nvue、uni-app x、Vue 2 | 控制范围与测试成本；nvue CSS/全局组件限制会显著增加实现量 | GA 后有明确市场需求再独立立项 |
| ADR-06 | npm 与 `uni_modules` 双轨一等发布，共用源码/版本/发布门禁 | 官方 `uni-ui` 已提供 npm + easycom + `uni_modules` 多种安装形态，且官方文档说明 Vue 3 + Vite 使用 npm 组件无需旧版 `transpileDependencies`；npm 是社区分发的核心渠道。仍需用真实 tarball 验证本项目复杂 SFC 在 CLI/Vite 与 HBuilderX 的编译、条件编译与按需打包 | M0-06 实测若 npm 形态在某目标平台不可行，需记录具体平台/限制并先修构建，而不是降级为“仅 HBuilderX”；只有无法攻克时才由 Tech Lead 批准调整平台或发布范围 |
| ADR-07 | 只有 Tier A 才宣称官方 Basic Catalog 兼容；支付宝小程序已列入 Tier A，不因 `uni-automator` 不支持而降级 | 协议 `catalogId` 是契约；平台能力缺失时不应误导 Agent；支付宝以官方 CLI/IDE + 真机验收清单补齐证据 | 某 Tier B 平台通过同等级验收后可升级；支付宝若关键能力不可实现，按 04 声明口径降级或明确记录例外，不得静默降低验收 |
| ADR-08 | 默认零遥测、主题由宿主控制、Agent 不可下发样式 | 隐私与品牌一致性；符合 v1.0 移除 theme 的方向 | 宿主显式 opt-in 的扩展能力可后续加入 |

## 12. 待 M0 验证清单（架构相关）

1. 自引用 `A2uiNode.vue` 在 H5/微信小程序/支付宝小程序/App-Vue 是否可编译与运行；深度/动态列表行为。
2. 读取 `inject`/`provide`、CSS 变量、`rpx`、`rich-text` 在这些目标平台的真实表现；支付宝 `rich-text` 安全子集与 `input.controlled` 受控输入需单独验证。
3. `uni.createInnerAudioContext`、`video`、`picker`、`slider`、`button` 的真实事件与样式行为；原图/图标方案；支付宝 `cover-view` 不嵌套/`scroll-top` 不支持下的 Modal/Video 叠加方案。
4. 真实 `npm pack` tarball 在全新 Vue 3 + Vite CLI 工程与 HBuilderX 可视化工程中的安装、easycom 解析、SFC 编译、条件编译、按需打包、类型提示与低版本兼容性；同时验证 `uni_modules` 形态；两种形态均需构建 H5/微信/支付宝/App-Vue。
5. H5/微信/App 的 `uni-automator` runner 可行性、微信开发者工具登录/端口要求与 CI 资源；支付宝 `minidev` 登录/二维码授权/`preview` 在 CI 中的可行性及真机验收替代方案。
6. 是否可直接采用官方 `conformance/core` YAML 作为 CI 用例，或需要适配层；固定上游 commit。
7. `package.json` 的 `exports`/`files`/`peerDependencies`/`publishConfig`、npm scope/公开可发布性、uni_modules 平台字段（含 `mp.alipay` 声明）、插件 ID 与许可证策略最终确认。
