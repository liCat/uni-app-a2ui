# 质量、发布与运营方案

> 配套文档：[开发路线图](05-development-roadmap.md) · [架构设计](03-architecture-design.md) · [组件/函数矩阵](04-component-catalog-matrix.md) · [npm 发布方案](08-npm-distribution-plan.md)  
> 原则：以官方一致性用例为协议基线、以 Tier A 实机证据为发布门槛、以自动化和可复现记录替代口头保证。

## 1. 质量目标

| 维度 | v1.0 目标 | 说明 |
| --- | --- | --- |
| 协议正确性 | 官方 conformance/core 适用用例 100% 通过；项目契约用例 100% 通过 | 不用“能渲染 Demo”替代协议验收 |
| 功能完整性 | 18 组件 + 14 函数 + `@index`；或按声明口径降级为预览/子集 Catalog | G3/G7 硬门槛 |
| 跨端一致性 | Tier A（H5、微信小程序、**支付宝小程序**、App-Vue）全部通过自动化 E2E 或结构化验收清单与人工真机检查 | 其他平台只按证据标注；支付宝不得因 `uni-automator` 不支持而豁免 |
| 质量风险 | 发布时 P0=0、P1=0；P2 有明确负责人/计划 | 缺陷严重级定义见第 8 节 |
| 性能 | 达到 [05 第 6 节预算](05-development-roadmap.md#6-质量与性能门槛摘要详见-06)并留基准报告 | 数字为初始项目预算，按实测校准 |
| 安全/隐私 | 高危问题 0；默认无遥测、无任意代码执行；安全测试集全绿 | 安全是发布阻塞项 |
| 可维护性 | core 分支覆盖 ≥90%，renderer 公共逻辑 ≥80%；文档与 API 同步 | 覆盖率不是唯一门槛，但不得显著下降 |

## 2. 测试策略

### 2.1 测试金字塔

```text
        ┌─────────────────────────────┐
        │ 人工验收 / 真机检查（少）      │ 读屏、触控手感、原生组件叠加、插件市场安装
        ├─────────────────────────────┤
        │ E2E：uni-automator + 支付宝专项 │ H5 / 微信 / App-Vue；支付宝 minidev/IDE + 真机
        ├─────────────────────────────┤
        │ 组件/视觉契约测试（中等）       │ SFC 逻辑、属性/事件/样式快照、XSS 夹具
        ├─────────────────────────────┤
        │ 单元 + 协议一致性 + 集成（海量） │ core 纯函数/状态机/官方 conformance/项目 fixtures
        └─────────────────────────────┘
```

### 2.2 各层测试范围

#### A. 单元测试（Node，无平台依赖）

- JSON Pointer 解析/规范化/转义/数组、根更新/删除、原型污染防护。
- DynamicValue 解析与强制转换矩阵、作用域/相对路径/嵌套 Collection/`@index`。
- 表达式词法/语法/求值/错误路径、`formatString` 转义/嵌套/限制。
- 14 个函数的正常/边界/异常/locale/时区；校验函数返回结构与 `CheckRule` 合并优先级。
- `MessageProcessor` 状态机：乱序/重复/未知 surface/根延迟/删除幂等/组件整条替换/元数据清除/inline create 顺序。
- RPC：`callRendererFunction`/`callAgentFunction` 关联、权限、pending、超时、迟到/重复响应、surface 删除取消。
- 错误码/路径映射与限额策略。

#### B. 协议与 Catalog 一致性测试

- **上游一致性用例**：将 `conformance/core` 按固定 commit 纳入 `tests/conformance/upstream`；写适配 harness，以数据方式驱动 core。若上游用例格式/运行器依赖不同语言，允许写薄适配器，但不得改上游预期以“通过”。
- **Catalog schema 对齐**：CI 比较内置 Basic Catalog 与上游文件的语义差异（允许打包格式化差异，不允许字段/枚举/默认值悄悄变化）；测试 `agent_to_renderer`/`renderer_to_agent` envelope、common types、Catalog 定义规则。
- **项目契约夹具**：覆盖 v1.0 全部消息类型与 18 组件/14 函数；每个夹具包含输入、期望状态、期望出站消息/错误；用 JSON/YAML 可读文本管理，便于 Agent/渲染器共用。
- **端到端消息流夹具**：`createSurface`（分离/内联）、更新、输入写回、action、远程函数 pending→response、删除/重建、多 surface 混合 Catalog。

#### C. 组件测试与视觉基线

- 组件 SFC 逻辑测试（如 `@vue/test-utils` 能在 uni-app SFC 编译链中稳定运行则使用；若不行则把可测逻辑下沉到纯 TS composable，SFC 通过构建+E2E 覆盖）。
- 每个组件：默认状态、全枚举/变体、动态绑定、输入写回（适用时）、`@checks`、无障碍属性、错误/缺值占位。
- 视觉基线：H5 在 Chromium 与 WebKit 固定 viewport（如 390×844 手机、1024×768 桌面）截图对比；微信/支付宝/App 保存关键页面截图与设备/系统信息在 `artifacts/`，发布报告引用。
- 安全渲染夹具：Markdown 内嵌 `<script>`、`<img onerror>`、`<a href="javascript:...">`、原始 HTML；URL scheme 注入；超大文本/深度。

#### D. E2E（uni-automator / Jest）与支付宝专项验收

按 uni-app 官方自动化测试平台表：H5、微信小程序、App（iOS 仅模拟器）支持 `uni-automator`；**支付宝小程序在官方表中标记为不支持**。项目已将支付宝小程序列入 Tier A，因此采用双轨：

- **H5 / 微信 / App-Vue**：下表 1–22 条核心场景由 `uni-automator` 自动化执行（至少 20 条；音视频/宿主能力可 mock）。
- **支付宝小程序**：使用 `minidev`/支付宝小程序开发者工具构建与模拟器/真机预览，执行同一组核心场景的**结构化验收清单**（1–22 条全部保留，不可删减；无法自动化时以人工逐项执行并留存截图/日志/录屏）。M0/M5 同步调研支付宝官方自动化/半自动化能力，评估可用后接入 CI；在未接入自动化前，验收清单 + 真机证据就是发布门禁的一部分，不能以“工具不支持”为由跳过。

**必须覆盖的场景（建议 ≥20 条，发布前全部通过）**：

1. 内联 `createSurface` 首次渲染（Text/Card/Column）。
2. 分离 `createSurface` + `updateComponents` + `updateDataModel` 渐进渲染。
3. 空/延迟 root → 占位 → root 到达后出现。
4. `updateDataModel` 叶子更新只改变绑定节点，其他输入焦点保留。
5. 静态 `Row/Column/List` 与模板列表（含 `@index`、相对/绝对路径、嵌套列表）。
6. 列表项更新/插入/删除（key 行为与视图一致）。
7. TextField 输入写回本地模型，另一个 Text 同步显示；不发网络包。
8. TextField 必填/邮箱/长度校验错误展示；Button `@checks` 禁用/启用。
9. CheckBox/ChoicePicker（单选/多选/chips/filterable）/Slider/DateTimeInput 的值写回与回显。
10. Button event action：核对出站 `action` 字段（name/surfaceId/sourceComponentId/timestamp/context/userMessage）。
11. Button functionCall 本地函数（如 openUrl 通过 mock host 验证，不真的打开外链）。
12. Agent 函数 pending 占位 → `agentFunctionResponse` → 更新；错误响应按规范降级。
13. `callRendererFunction` 权限通过/拒绝、参数错误、void 返回。
14. `deleteSurface` 后组件/播放器/监听器清理；同 ID 重建。
15. Tabs 切换、动态 tabs、关闭后状态；Modal 打开/关闭/Android 返回/Esc。
16. Image fit 变体、加载失败占位、Icon 命名图标、Video/AudioPlayer 生命周期（可用 mock）。
17. 未知组件/未知 Catalog/非法组件→错误占位与 `error` 消息，其他节点正常。
18. 多 surface、多 Catalog（basic + custom FlightCard）；自定义组件 codegen 后渲染。
19. 主题覆盖（宿主 token 改变默认样式，Agent 无法传颜色）。
20. 恶意 payload 冒烟（XSS 文本、超深树/超长表达式被拒绝且页面仍可用）。
21. 输入/焦点清理：页面卸载/切换时无播放器继续播放、无定时器继续触发。
22. 长列表基准页面（1000 项窗口化）滚动与更新。

**uni-automator 注意事项（来自官方文档）**：

- 微信小程序元素不能跨组件选择：先获取自定义组件节点，再在其内部查找；暂不支持父子选择器。
- 分包页面需要更长等待；不要用固定 sleep 掩盖加载问题，优先轮询/条件等待。
- App Android 自定义基座需要配置 `appid`/`package`/`executablePath`；iOS 仅模拟器；具体以当前 `jest.config.js` 和官方文档为准。
- 元素选择器与事件只覆盖可测的原生渲染结果；Canvas/音视频用 mock/宿主适配器测试，不依赖真实播放。

**支付宝小程序专项验收要点（配合 `09 支付宝方案`）**：

- 用 `pnpm build:mp-alipay`/HBuilderX 生成支付宝小程序产物，用支付宝开发者工具打开并运行；`minidev build`/`preview` 在具备 AppID、登录授权与网络条件时执行，预览二维码在支付宝客户端真机验证。
- 真机至少覆盖 iOS 与 Android 各一台（含一台中低端 Android）；重点验证受控 `input`/`textarea`（快速输入、中文 IME、光标/焦点保持）、`picker` date/time/date+time、`rich-text` Markdown 子集、`cover-view` 不嵌套/无 `scroll-top` 限制下的 Modal 与 video 叠加、命名图标与 `svgPath`、音频/视频生命周期清理、`openUrl` 白名单/复制提示降级。
- 验收清单逐项记录设备型号、支付宝客户端版本、基础库/开发者工具版本、结果与证据路径；发现失败登记缺陷并按 P0/P1 处理，不可留空或“默认通过”。
- 支付宝验收至少由一名非实现者复核；若后续接入自动化，用自动化结果 + 人工真机补充替换纯人工证据，但不得减少场景覆盖。

#### E. 人工验收（不可完全自动化）

- iOS 真机 / Android 中低端真机的触控、安全区、键盘弹起、返回键、读屏（VoiceOver/TalkBack 在 App 内可用范围）。
- 微信真机预览/体验版：原生组件层级、视频、音频、picker、分享/外链降级、基础库版本。
- 支付宝真机预览/体验版（iOS + Android，含中低端 Android）：支付宝开发者工具/`minidev` 构建与预览、原生组件层级（Modal/Video/cover-view 限制）、视频、音频、picker、输入受控行为、`rich-text`、`openUrl`/复制提示降级、支付宝客户端版本。
- H5 Safari/Chrome 键盘操作、缩放、浅色/暗色（若支持）、长文本。
- 插件市场导入体验：HBuilderX 菜单安装/更新、版本提示、示例工程运行。

### 2.3 测试数据与环境隔离

- 所有测试使用项目自带的合成数据与合法可访问的测试图片/音频占位资源；不提交真实用户数据、真实 API key 或来源不明大图。
- 网络请求在单测/E2E 中被 mock；组件库自身不发任何网络请求（除渲染 Agent 指定的媒体 URL，且测试使用本地 fixture/可控 URL）。
- 固定 locale/时区/时钟用于快照与格式化测试；使用参数化覆盖 `en-US`、`zh-CN`、UTC 与 `Asia/Shanghai`。
- 并发/异步测试使用注入的 FakeClock 与可控 Promise，避免不稳定 sleep。

## 3. CI 拓扑与门禁

### 3.1 Runner 划分

| Runner | 触发 | 任务 |
| --- | --- | --- |
| Linux 托管 | 每个 PR + main push | install（frozen lockfile）→ lint → typecheck → unit/contract → upstream conformance → core/renderer build → H5 build → H5 E2E（Playwright/uni-automator 可用者）→ `build:mp-alipay` 产物构建检查 → 包体积报告 |
| macOS 自托管（HBuilderX + 微信开发者工具 + 支付宝小程序开发者工具/`minidev` + Android/iOS 模拟器 + 支付宝真机） | 受保护分支/ nightly/ release tag；PR 可手动触发 | CLI/HBuilderX 双工程四端构建；微信开发者工具自动化 E2E；App 模拟器构建/E2E；支付宝 `minidev`/IDE 构建、模拟器/真机预览与结构化验收清单（自动/半自动部分在 M0/M5 评估接入）；采集截图/日志/验收记录 artifact |
| Release 专用 | tag/手动审批 | 全矩阵重跑 → 制品构建 → 校验和 → 干净环境安装测试 → 生成发布报告 → 人工审批后发布 |

> 自托管 runner 需锁定工具版本、清理工作区、隔离凭证；外部 PR 不直接运行在含凭据的 runner 上（需人工批准）。

### 3.2 PR 门禁

- 必须通过：lint、typecheck、core unit/contract、上游 conformance、生成物一致性（`codegen --check`）、安全扫描（eval/new Function/依赖高危）、版本变更说明（如改动公共 API）。
- 涉及 `renderer-uni-app` 的 PR：必须跑 H5 构建/E2E 与 `build:mp-alipay` 构建；涉及平台适配器/模板变更需在 PR 描述中标注需要触发的 macOS 自托管检查（微信、App 与支付宝真机清单）。
- 代码评审：core/协议/安全改动至少 1 名非作者审批；发布相关配置/权限改动需 Tech Lead 审批。
- 禁止用 `.skip`/放宽断言修复 flaky；flaky 用例需建 issue 并限期处理，发布前不得有已知不稳定门禁。

### 3.3 建议脚本（工作名，M0 实际落地）

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test:unit
pnpm test:conformance
pnpm a2ui codegen --check
pnpm build
pnpm build:mp-alipay
pnpm test:e2e:h5
# 自托管 macOS / nightly
pnpm test:e2e:mp-weixin
pnpm test:e2e:app
pnpm test:alipay               # 工作名：minidev/IDE 构建 + 预览冒烟 + 可行自动化/结构化真机清单入口
pnpm test:package:npm          # npm pack + 全新 CLI/Vite 工程安装 tarball + 四端构建/冒烟
pnpm test:package:uni-modules  # 全新 HBuilderX 工程安装 uni_modules 制品 + 四端构建/冒烟
```

### 3.4 版本矩阵

M0 固定并记录到 `docs/versions.md` / CI 配置：

- Node 版本（当前 LTS）、包管理器版本（`packageManager` 字段）；
- TypeScript、Vue 3、Vite/uni-app CLI、测试框架版本；
- HBuilderX 稳定版（建议 ≥4.71 以支持新版 uni_modules 平台 schema，最终以官方实测为准）与上一补丁/大版本；
- 微信开发者工具稳定版、基础库测试版本；支付宝小程序开发者工具、`minidev` 稳定版、支付宝客户端（iOS/Android）与基础库测试版本；
- Android 模拟器/真机（至少覆盖一个较低 WebView 版本）、iOS 模拟器/真机；
- Chrome、Safari 的主流版本（H5 兼容基线）。

升级策略：每月一次依赖/工具链升级 PR；协议/uni-app 大版本升级先做技术预研再纳入里程碑。

## 4. 性能与稳定性测试

### 4.1 基准场景

| 场景 | 数据规模 | 记录指标 |
| --- | --- | --- |
| 初次渲染 S | 50 个组件、简单 Row/Column/Text/Button | 从 ingest 到首次可见/可交互的时间；编译/包大小 |
| 初次渲染 M | 200 个组件、含嵌套 Card/List | 同上；跨层同步次数（小程序/App） |
| 单点更新 | 200 节点 surface，更新 1 个绑定的叶子路径 | 逻辑计算耗时、实际重渲染节点数、setData/跨层消息大小 |
| 连续输入 | TextField 100 次输入（模拟 1 秒内快速输入） | 每次写模型耗时、触发重渲染次数、是否保持焦点/无丢字 |
| 长列表 | 100/1000 项（静态+模板） | 首屏节点数、FPS/卡顿、内存增量、窗口化滚动正确性 |
| 组件增删 | 批量 updateComponents 50 条；deleteSurface | 处理耗时、清理是否完整、后续操作是否泄漏 |
| 大 payload | 256 KiB 上限附近消息 | 解析/校验耗时、是否按限制拒绝、不阻塞 UI |

### 4.2 预算与判定

- 预算见 [05 第 6 节](05-development-roadmap.md#6-质量与性能门槛摘要详见-06)。M5 产出基线报告，记录设备/模拟器型号、系统、HBuilderX/基础库版本、页面冷/热状态、3 次中位数/P95。
- 支付宝小程序单独记录真机/开发者工具基线（含中低端 Android 的 200 组件渲染、单点更新、1000 项窗口化列表、输入延迟与清理），与微信小程序的跨层预算同口径；`minidev`/IDE 版本与支付宝客户端版本必须随报告归档。
- 关键优化目标（按投入产出排序）：
  1. **减少跨层数据量**：每个节点只接收/解析自己的 props，不传整棵 surface；
  2. **节点级差量**：长列表/表单把变化限制到组件；稳定 key；
  3. **输入事件节流/批处理**：本地模型即时更新，视图写入按需合并，不丢最终值；
  4. **长列表窗口化**：节点数量设上限，按需渲染；
  5. **媒体释放**：不可见即暂停/释放。
- 监测泄漏：反复 `createSurface → 使用控件/媒体 → deleteSurface` 100 次，检查监听器/定时器计数回到基线、无持续播放/回调。开发模式可暴露内部诊断计数（不用于生产遥测）。
- 任何性能优化不得改变协议语义或丢失输入最终值；优化前后用同一帧/一致性用例回归。

## 5. 无障碍（Accessibility）

### 5.1 最低要求

- 实现 `@accessibility.label`、`description`、`live`、`hidden`，并按组件类型从可见文本推断默认标签（例如 Button 的 Text 子节点）；显式属性覆盖默认值。
- 交互组件（Button、TextField、CheckBox、ChoicePicker、Slider、DateTimeInput、Tabs、Modal 触发器/关闭）必须有可聚焦/可操作的语义、禁用态、错误态可被读屏感知。
- 颜色/对比度由默认主题保证基本 AA 目标（正文、主要按钮、错误文字）；不仅靠颜色表达校验错误（同时提供文本/图标/语义）。
- 不依赖 `outline:none` 去掉 H5 键盘焦点可见性；焦点顺序与视觉顺序一致；Modal 打开时焦点进入内容、关闭时返回触发点，H5 捕获 Tab 循环（平台支持范围内）。
- 装饰性图标/分隔线不冗余播报；图片 `description` 作为语义文本；视频/音频控件有可读标签。

### 5.2 验证方式

- H5：axe/等价自动检查（若接入）+ 键盘手动走查（Tab/Shift+Tab/Enter/Space/Escape）+ Chrome/Safari 读屏基础检查。
- 微信小程序：真机读屏抽检关键流程（文本、按钮、输入、选择）；记录基础库不支持的无障碍属性及替代方案。
- 支付宝小程序：真机读屏抽检关键流程（文本、按钮、输入、选择），重点覆盖受控输入、picker、Modal 与动态列表；记录平台不支持的无障碍属性及替代方案。
- App-Vue：iOS VoiceOver / Android TalkBack 至少各 1 台设备覆盖表单与 Tabs/Modal；记录 WebView 层语义可用性。
- 每个组件的 `@accessibility` 映射契约测试 + 结果写入 `docs/accessibility-report.md`。

## 6. 安全与隐私

### 6.1 安全基线

- **零任意代码执行**：全仓禁止业务代码使用 `eval`、`new Function`、字符串 `setTimeout`/`setInterval`、动态 `import()` 执行不可信数据；CI 扫描作为门禁（第三方锁定的工具代码单独列出）。
- **输入校验**：开发验证可用 JSON Schema 库（Node，Ajv 等）；客户端运行时校验器不得依赖代码生成；严格模式默认；宽松模式有独立用例与文档。
- **数据写入安全**：JSON Pointer 写操作防护 `__proto__`/`constructor`/`prototype`；深拷贝/结构化共享时避免原型污染；对象创建用安全策略。
- **输出安全**：Markdown → 白名单 AST → `rich-text` nodes；不把 Agent 文本当 HTML；不执行 `on*` 事件属性；链接/图片 URL 过策略。
- **URL 策略**：`openUrl` scheme 白名单（默认 http/https/mailto/tel，可配置），`requiresUserActivation` 严格；平台 adapter 复核；拒绝 `javascript:`/`data:`/`file:` 等。
- **资源限制**：消息大小、surface/组件数、列表项、表达式深度/步数、结构深度 50/表达式深度 100、待处理 RPC 超时/数量；拒绝时保持页面可用并结构化报错。
- **正则安全**：`regex` 仅支持规范方言并做静态安全检查；不做无上限的任意正则执行。
- **RPC 边界**：`allowedCallers`/`requiresUserActivation`/args schema 在 catalog 加载与调用时校验；`functionCallId` 唯一；迟到/重复响应丢弃；surface 删除取消后续动作。
- **多 Agent 隔离**：`sendDataModel` 数据只发给创建 surface 的 Agent；session 内 surfaceId 唯一；宿主路由字段不可被 Agent payload 覆盖。
- **供应链**：lockfile、依赖许可清单、最小依赖；上游 `third_party/a2ui` 固定 commit 与 LICENSE/NOTICE；发布制品生成 SHA-256 校验和。

### 6.2 隐私

- **默认零遥测**：不收集设备信息、不记录用户输入、不发送分析事件；示例应用不内置任何模型 API Key。
- 诊断回调（`onDiagnostic`）只在本地由宿主接收；文档提醒宿主不要记录敏感数据（表单值、URL query、token）。
- `package.json` 的 `dcloudext.declaration`：`ads:"无"`、`permissions:"无"`、`data` 如实写“插件不采集任何数据”；若未来新增网络请求/数据收集，必须版本化声明并通知用户。
- 外部图片/视频/音频 URL 由 Agent 提供时，组件会向该 URL 发起媒体请求；README 需提示宿主配置域名白名单/图片代理/隐私策略。可选提供 `mediaUrlPolicy` 限制允许的 origin；v1.0 默认不做隐私代理。

### 6.3 安全测试清单

- 原型污染：`updateDataModel` 路径 `/__proto__/polluted`、`/constructor/prototype/...`、`updateComponents` 的字段键；确认全局对象不被污染。
- XSS：Text/Markdown/属性中的脚本、事件属性、SVG/数据 URL、链接 scheme。
- 权限：`callRendererFunction` 调用 `rendererOnly`/未知/缺失 catalogId/错误 args；`openUrl` 在绑定/校验/Agent RPC 中触发；错误码与响应结构。
- 支付宝外链安全：在支付宝真机上验证 `openUrl` 的 scheme 策略、用户手势要求、`web-view`/业务域名白名单限制与复制链接提示降级；不得绕过统一 URL 策略。
- DoS：深度 51/99/100+、表达式长串、超大数组/字符串、嵌套函数、`@index` 循环引用、A↔B 组件引用环。
- 竞态：同一 `functionCallId` 重复响应、超时后迟到响应、surface 删除后响应、异步动作进行中第二次点击、异步校验 pending 期间提交。
- 传输：非法 JSON、半包/粘包、未知 version、多消息键 envelope、超大消息 → 结构化错误，不崩溃。

## 7. 版本策略与变更管理

### 7.1 版本号

- 库遵循 SemVer：`MAJOR.MINOR.PATCH`；开发期用预发布标识（`-alpha.N`/`-beta.N`/`-rc.N`）。
- `1.0.0` 后：破坏性 API/行为变更 → MAJOR；向后兼容新增 → MINOR；修复 → PATCH。
- **协议版本独立**：库版本与 A2UI 协议版本分开声明（例如包 v1.2 支持 A2UI v1.0）。`supportedCatalogIds` 与 `protocolVersions` 写入 README 与 `package.json` 的 `uni_modules` 自定义元信息，不借用 SemVer 混淆。
- **npm dist-tags**：`latest` 只指向通过 G7 的稳定 GA；`next`/`beta`/`alpha`（发布前确认命名）指向预发布，用户需显式 `@next` 安装；npm 包与 `uni_modules` 使用同一库版本号，发布顺序与一致性由脚本校验。
- `CHANGELOG.md` 按 Keep a Changelog 风格记录：新增/修复/变更/弃用/安全；每条关联 PR/issue。
- 弃用流程：minor 版本标注 `@deprecated` + 替代方案 + 迁移说明；下一个 major 移除，至少保留一个 minor 周期。

### 7.2 上游 A2UI 变更治理

- `third_party/a2ui/SOURCE.lock` 记录 commit/日期/文件校验和/许可；`tools/sync-a2ui-spec` 拉取并生成 diff 报告。
- 每个 minor 周期检查 A2UI `versions.json`/规范更新；若 v1.0 有新增字段或行为澄清：先更新校验器/测试，再在 minor 版本同步；若出现破坏性新协议（如 v1.1/v2），新建 adapter 与 Catalog 版本，不破坏现有 v1.0。
- 同步 PR 必须含：上游变更摘要、影响矩阵、更新后的 conformance 结果、迁移说明。

### 7.3 发布分支/变更集

- 主干开发；每个 PR 附变更说明（changeset 或等价）；发布时汇总生成 CHANGELOG。
- 发布 tag 为 `vX.Y.Z`；制品从 tag 在干净环境重建，禁止从开发者本机随意打包上传。
- 热修复：从对应 release tag 切 hotfix 分支，最小修复 + 回归 + 补丁版本；同步回主干。

## 8. 缺陷严重级与响应

| 级别 | 定义 | 示例 | 发布处理 |
| --- | --- | --- | --- |
| **P0 阻断** | 数据丢失、安全漏洞、整页白屏/无法启动、核心协议不可用 | 原型污染执行、所有 surface 失败、未授权 RPC 执行 | 立即停止发布；24h 内有方案/修复；GA 不允许存在 |
| **P1 严重** | 主要平台核心流程不可用或严重视觉/可访问性问题 | 微信端表单无法提交、输入焦点丢失导致无法继续、读屏完全不可用 | GA 不允许；RC 前修复并回归 |
| **P2 一般** | 有 workaround 的功能/显示问题 | 某枚举在低版本 WebView 视觉偏差、非关键快捷操作缺失 | 可带已知问题发布，但需有 issue/负责人/目标版本 |
| **P3 轻微** | 文案、非关键样式、优化建议 | 间距 1px 差异、非核心文档错字 | 进入常规迭代 |

紧急安全漏洞：按私密渠道报告与修复，不在公开 issue 暴露利用细节；发布安全公告与补丁版本。

## 9. 发布清单

### 9.1 RC 前（G5/G6）

- [ ] `CHANGELOG` 草稿、版本号、支持矩阵、已知问题列表完成。
- [ ] 上游 conformance 在固定 commit 上全绿；schema diff 已审阅。
- [ ] Tier A 所有验收门禁完成：H5/微信/App-Vue 自动化 E2E 全绿；支付宝小程序核心场景结构化清单 + 真机预览走查完成并归档；自托管 runner/支付宝工具链 artifact 可追溯。
- [ ] 无未解决 P0/P1；P2 有记录。
- [ ] 支付宝专项验收报告（`docs/alipay-report.md`）完成：`minidev`/IDE 版本、支付宝客户端版本、真机设备矩阵、核心场景结果、已知限制与负责人齐全。
- [ ] 文档快速开始、API、主题、自定义组件、平台限制、迁移说明完成并经非作者复核。
- [ ] 默认零遥测与 `package.json` declaration 一致；Demo 无密钥/真实数据。
- [ ] npm 包清单已冻结：scope/包名查重与公开访问权限确认，`npm pack --dry-run` 内容检查通过，依赖顺序/版本改写正确。

### 9.2 GA 前（G7）

- [ ] RC1 发布并观察 ≥5 个工作日；期间缺陷修复带回归、无新增破坏性 API。
- [ ] 许可证/第三方 NOTICE/图标/字体/测试素材来源清单审核完成；上游 Apache-2.0 归属与本项目许可证一致。
- [ ] 安全测试清单全部通过；CI 安全扫描无高危；依赖树审计通过。
- [ ] 制品在全新 HBuilderX 工程（`uni_modules`/npm）与全新 CLI/Vite 工程（`npm pack` tarball/registry 预发布）安装运行成功，H5/微信小程序/支付宝小程序/App-Vue 四端构建通过；H5/微信/App-Vue 关键 E2E 与支付宝结构化真机验收清单通过并归档记录。
- [ ] 制品内容检查：npm tarball 只包含 `files` 白名单中的必要 SFC/JS/CSS/类型/README/LICENSE；npm 与 `uni_modules` 均无 `node_modules`、`.git`、`unpackage`、开发密钥、source map/调试残留。
- [ ] 插件市场资料：ID/displayName/version/description/keywords/分类/平台兼容/隐私权限/readme/changelog 完整；示例工程可附。
- [ ] Git tag、GitHub Release、npm 公共包（所有包）与插件市场发布顺序/回滚步骤明确；npm 公开访问、2FA/trusted publishing 权限与发布负责人/备份人到位。

### 9.3 发布后 7 天

- [ ] 监控 issue/反馈与示例可用性；P0 触发回滚/撤回流程演练结果记录。
- [ ] 采集兼容性反馈（设备/基础库/HBuilderX 版本），更新兼容矩阵。
- [ ] 发布复盘：估算偏差、质量成本、流程改进写入路线图。

## 10. 发布与回滚操作（建议 Runbook）

1. **冻结**：确认 `main` 与发布 tag 指向一致；所有必需检查在 tag 上全绿。
2. **构建**：在干净 runner 执行发布构建脚本；输出制品、SHA-256、manifest（包含包版本、协议版本、Catalog ID、HBuilderX 最低版本、`minidev`/工具链基线、依赖版本、支付宝真机验收摘要）。
3. **抽检**：从制品本身（不是源码工作区）在干净示例工程安装并跑冒烟；保存日志/截图。
4. **审批**：发布负责人 + 一名非作者技术评审签字；G7 清单归档。
5. **分发**：先发内部/受限渠道或 GitHub pre-release；按依赖顺序发布 npm 包（`core → catalog-basic → uni-app → cli`，预发布用非 `latest` dist-tag，GA 才更新 `latest`）；用 `npm view`/干净安装核验每个包的版本与内容；再提交插件市场正式发布与公告。
6. **回滚**：
   - npm：优先将出错版本标记 `npm deprecate` 并发布修复补丁、把 `latest` 指回上一稳定版本；仅按 npm 规则谨慎使用 `unpublish`，避免破坏已锁定安装的用户；GitHub Release 切换/撤回 tag 并发布说明；
   - 插件市场：按平台规则提交撤回/修复版本（提前确认后台是否支持快速下架/覆盖，保留上次稳定制品）；
   - 应用侧：README 指南提示通过 lockfile 锁定 npm 版本或锁定 `uni_modules` 版本，暂停升级。
7. **复盘**：24h 内记录时间线、根因、影响平台/版本、改进项与负责人。

## 11. 用户反馈、运营与路线图联动

- **Issue 模板**：Bug 报告必须包含平台、系统/基础库/HBuilderX 版本、最小 A2UI 消息（脱敏）、复现步骤、预期/实际、截图/日志；功能请求说明使用场景、Catalog 限制或对齐的 A2UI 版本。
- **支持渠道**：GitHub Issues/Discussions（以仓库实际开启为准）；安全漏洞走私密渠道（M0 确定邮箱/流程并写入 `SECURITY.md`）。
- **文档反馈**：README/示例中提供问题链接；每次插件更新同步更新文档与变更日志。
- **评估目录/社区**：GA 且稳定后，可按 A2UI 社区项目目录要求提交（需公开仓库、明确支持的协议版本、安装与最小示例、核心组件支持、活跃维护）；同时评估 DCloud 插件市场/社区推广。
- **发布后指标（仅聚合/自愿反馈，不默认埋点）**：npm 下载量（公开聚合数据）与插件市场安装量、issue 响应时长、P0/P1 逃逸率、E2E 稳定度、文档任务完成率、用户反馈的平台需求。
- **季度评审**：A2UI 版本状态、uni-app SDK/工具链变化、插件市场规则、已知限制与下一版本优先级；结果更新 [路线图](05-development-roadmap.md) 与待办。

## 12. 文档交付清单

在 `v0.9.0-rc.1` 前，仓库/插件包至少包含：

1. 根 `README.md`：定位、兼容协议/Catalog/平台矩阵、安装、10 分钟 Demo、限制、许可证。
2. `docs/quickstart.md`：npm（Vue 3 + Vite CLI）与 `uni_modules`/HBuilderX 两种安装路径、easycom 映射、transport/ingest 两种接法、运行到四端（含支付宝开发者工具/`minidev` 与真机预览）的步骤，以及旧 `vue-cli` 的兼容说明（如适用）。
3. `docs/api.md`：`A2uiSession`、`A2uiSurface`、Catalog/组件/函数注册、事件与诊断、限额/安全配置。
4. `docs/theming.md`：tokens 列表、覆盖方式、暗色/桌面适配、禁止 Agent 注入样式的边界。
5. `docs/custom-components.md`：`a2ui codegen` 工作流、schema 约束、示例 FlightCard、常见错误。
6. `docs/compatibility.md`：18 组件/14 函数跨端矩阵、已知平台限制（如 Icon `svgPath` 结论）、降级口径。
7. `docs/migration.md`：从预览 Catalog/旧版本升级、从 v0.9.x Agent 切换 v1.0 的注意事项（即使不提供 adapter）。
8. `docs/security.md` 与 `SECURITY.md`：威胁模型、默认限额、报告流程。
9. `docs/versions.md`、`CHANGELOG.md`、`LICENSE`/`NOTICE`/`third_party` 说明。
10. `docs/accessibility-report.md`、`docs/performance-report.md`、`docs/compatibility-report.md`、`docs/alipay-report.md`（发布时归档证据摘要）。
