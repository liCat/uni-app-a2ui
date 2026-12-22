# 支付宝小程序支持专项方案

> 依据：2026-12-22 用户明确要求“uni-app 还要支持支付宝小程序”。  
> 关联文档：[README](README.md) · [02 uni-app 平台调研](02-uniapp-platform-study.md) · [03 架构设计](03-architecture-design.md) · [04 组件/函数矩阵](04-component-catalog-matrix.md) · [05 路线图](05-development-roadmap.md) · [06 质量与发布](06-quality-release-operations.md) · [07 实施待办](07-implementation-backlog.md)
>
> 结论：支付宝小程序从原规划 Tier B **升级为 Tier A**，与 H5、微信小程序、App-Vue 同级；`mp-alipay` 是 v1.0 GA 必过平台，不得以 `uni-automator` 暂不支持为由降级或跳过验收。

## 1. 目标与验收定义

### 1.1 必须达到

1. 同一套 A2UI v1.0 消息与同一份 Basic Catalog，在支付宝小程序可渲染全部 18 个组件、运行 14 个目录函数 + `@index`、完成本地输入 → action → 数据模型/组件更新的闭环。
2. 两种发布形态——npm 与 `uni_modules`——均能在全新工程构建并运行到支付宝小程序：
   - Vue 3 + Vite CLI 工程：`npm pack` tarball 或正式 npm 包 + easycom + `npm run build:mp-alipay`；
   - HBuilderX 工程：npm 或 `uni_modules` 安装 + 运行到支付宝小程序 / 生成产物。
3. 静态分发器 + 自递归 `A2uiNode`、动态列表、作用域、错误隔离、RPC 与安全限制与微信共用一个实现，不维护支付宝分叉版本。
4. 支付宝专项验收清单、真机走查与已知限制报告归档，`package.json`/插件市场/README 中的支付宝支持声明有证据支撑。
5. 若 `Icon.svgPath`、`Modal`+`Video` 等必要能力在支付宝无法等价实现，沿用 [04 的兼容性声明口径](04-component-catalog-matrix.md#4-官方-basic-catalog-兼容性声明口径)：降级为预览/子集 Catalog 或明确记录例外，**不静默降低标准冒充完整 Basic Catalog**。

### 1.2 不包含

- 不把支付宝小程序作为独立技术栈重新实现 A2UI 渲染器；仍以 uni-app Vue 3 SFC 为唯一实现。
- 不要求本组件库本身发布/上架为支付宝小程序；发布的是 npm 包与 `uni_modules`，支付宝工程是验证/示例载体。
- 不在 v1.0 承诺 App 端支付宝原生 SDK 接入或支付宝小程序插件形态；若后续有需求另行评估。

## 2. 已核对事实：平台、工具链与关键差异

### 2.1 uni-app 对支付宝小程序的支持

- uni-app 官方平台列表与 CLI 运行/发布表格包含 `mp-alipay`：`npm run dev:mp-alipay` / `npm run build:mp-alipay`；HBuilderX 可视化工程同样支持运行/发行到支付宝小程序。`uni_modules` 的 `platforms.client.uni-app.mp.alipay` 用于声明兼容性。
- 官方 `uni-automator` 自动化测试“平台差异说明”表：**App（iOS 仅模拟器）、H5、微信小程序**为支持；**支付宝小程序标记为不支持**。因此支付宝不能依赖 `uni-automator`，必须单独设计验证路径（见第 4 节）。
- `<component :is>` 平台差异表：支付宝小程序**不支持**动态组件；非 H5 也不支持运行时 `render`/字符串模板。因此静态分发器 + 递归节点方案同样适用于支付宝（并需在 M0-03 四端验证）。

### 2.2 支付宝官方工具链（`minidev` 与 IDE）

来自支付宝开放平台文档（`opendocs.alipay.com/mini`，2026-12-22 查阅）：

- 支付宝提供 `minidev` CLI 与 Node.js API。官方快速开始说明：运行 `minidev` 需 Node.js 16+；通过 npm 安装后，真机预览/调试需 `minidev login` 扫码授权。
- 官方指令集包括：`build`、`clean-build-cache`、`dev`、`preview`（真机预览）、`login`、`remote-debug`、`pack`、`upload`、`ide`、`download-assets`、`config`。`minidev preview` 会推送到开放平台构建并生成预览二维码，供支付宝客户端扫码体验；`upload` 用于上传提审。
- 支付宝小程序开发者工具（IDE）提供模拟器调试、真机预览/调试，以及上传阶段的预检测/云测试能力。
- **CI 边界**：`minidev login` 依赖扫码授权，不能假设无人值守 runner 可自动完成；`preview`/`upload` 还会依赖网络、AppID 与开放平台权限。M0 需实测哪些步骤可在授权后的 CI 执行、如何安全保存登录态，或把 `preview` + 真机扫码作为发布前的专用验收 job/人工门禁。**不能把不可自动化的步骤伪装成“已自动化”。**

### 2.3 支付宝与微信/其他端的组件差异（已核对）

| 项 | 官方可核对事实 | 对 A2UI 的影响 |
| --- | --- | --- |
| `input` | 支付宝小程序 1.9.0+ 支持 `controlled`：为 true 时 `value` 完全由 `setData` 控制；还有 `random-number`、`always-system` 等属性 | `TextField` 是受控输入，需验证 `controlled` 与 `:value`+`@input` 两种策略，避免中文 IME、快速输入丢字、光标跳动 |
| `textarea` | 聚焦态在部分小程序为原生组件；支付宝有 `confirm-type`/`confirm-hold` 支持版本要求 | 多行输入、键盘弹起与滚动；长文本 variant 真机验证 |
| `picker` | `date`/`time` 模式在支付宝小程序支持；各平台 UI 有差异（支付宝 Android 端从中间弹出）；多列 `multiSelector` 在支付宝不支持（Basic Catalog 不直接使用多列，但日期时间组合需注意） | `DateTimeInput` 的 date/time/date+time 组合、`min/max`、返回格式与原生 UI 需在支付宝真机逐项验证 |
| `cover-view` | 支付宝小程序 **不支持嵌套**；`scroll-top` 属性支付宝不支持；`cover-view` 只能覆盖原生组件，不能覆盖原生导航/tabbar/`web-view` | 不能照搬微信 `cover-view` 方案处理 Modal 覆盖 `video`；需优先用页面内普通 view 层，把与 `video` 的叠加问题通过布局/降级明确处理（M0-05/M3-10） |
| `rich-text` | 各小程序能力/样式支持存在差异 | Markdown 子集解析成 `rich-text` nodes 后在支付宝检查标题/段落/列表/代码/强调是否完整、无 XSS；必要时采用等效但更保守的节点子集 |
| `video` | 原生组件，与普通 view 层级及同层渲染能力因平台/基础库而异 | 不假设微信同层渲染行为；支付宝真机测试 video 播放、全屏、Modal/滚动区域叠加与销毁 |
| `button` | 支付宝 `open-type` 有自身能力（如 `getPhoneNumber`/`getAuthorize` 相关） | A2UI `Button` 不使用平台 open-type，需重置默认样式，保持 `action`/`@checks` 语义；无障碍与键盘/读屏验证 |
| `checkbox`/`radio`/`slider` | uni-app 已封装；平台像素/事件节奏需验证 | `ChoicePicker`、`CheckBox`、`Slider` 在支付宝模拟器/真机做全组合与快速交互验证 |
| `image`/`icon` | 内置 `<icon>` 类型有限；`svgPath` 需平台能力验证 | 59 个命名图标走库内资源；`svgPath` 在支付宝的可行方案与微信一起由 M0-05 给出结论 |
| `openUrl` | 支付宝小程序的 web-view/外链受业务域名与平台规则约束，不能假设直接打开任意 URL | 统一 URL scheme 策略；支付宝 adapter 采用已确认可用的宿主跳转或“复制链接 + 提示”降级；记录失败码与用户提示 |

> 以上组件差异只是 M0/M3 的起点，不替代实际版本/真机验证；平台文档与基础库以 M0 锁定版本为准。

## 3. 架构与实现落点

沿用 [03 架构](03-architecture-design.md) 的分层，不为支付宝复制一套核心：

```text
packages/core (纯 TS，协议/绑定/函数/RPC，四端共用)
        │
packages/renderer-uni-app
   ├─ A2uiSurface / A2uiNode / 静态 Dispatcher（四端共用）
   ├─ A2ui* 组件（共享逻辑 + 平台适配器）
   ├─ adapters/mp-alipay/   ← 支付宝特有行为集中于此
   │    ├─ input controlled 策略
   │    ├─ picker/日期时间格式转换
   │    ├─ rich-text 保守节点策略（如需要）
   │    ├─ openUrl / clipboard / toast / 返回键
   │    └─ cover-view/媒体叠加的降级决策（不嵌套）
   └─ theme/（同一 tokens，按支付宝真机校准 rpx/字体/层级）
```

**平台适配原则**：

1. **优先纯 TS 逻辑**：格式化、受控输入状态、选项切换、校验都在无平台 API 的模块中实现，可直接在 Node 单测，支付宝只负责原生控件事件桥接。
2. **禁止平台分支散落**：支付宝特有的 `controlled`、picker、openUrl、布局降级通过适配器/少量条件编译集中在 `adapters/mp-alipay` 与组件 `#ifdef MP-ALIPAY` 的薄层；不复制 `a2ui-text.vue` 等整份组件。
3. **可测试的降级**：如 `video` 与 Modal 的叠加在支付宝不可行，组件要渲染可用的替代呈现（如关闭/替换覆盖层，或在文档明确限制并上报诊断），并受单元/验收测试保护；不得静默遮挡或白屏。
4. **npm 与 `uni_modules` 同源**：支付宝构建差异来自 uni-app 编译条件，不来自两套手工源码。`uni_modules.platforms`、npm README 兼容矩阵和 `package.json` 的 `files` 一起更新。

## 4. 验证与自动化策略

### 4.1 分层验证

| 层级 | 内容 | 执行环境 | 门禁 |
| --- | --- | --- | --- |
| L1 单元 | core、纯 TS 输入状态、格式化、函数、组件适配纯逻辑 | Node，任一 PR | 必须全绿 |
| L2 编译 | `pnpm build`、`pnpm build:mp-alipay`；CLI/Vite 与 HBuilderX 工程；npm 与 `uni_modules` 两种形态 | Linux 托管 + 自托管 macOS | 必须通过；产物/体积记录 |
| L3 开发者工具/模拟器冒烟 | 用支付宝小程序开发者工具打开 `dist/build/mp-alipay`（或对应 dev 输出），按统一核心场景 1–22 逐项执行/自动化（如可行） | 自托管 macOS 上的支付宝 IDE/`minidev` | 必须记录；失败按缺陷处理 |
| L4 真机验收 | 支付宝客户端扫码真机预览/体验版；iOS + Android 各至少 1 台（含一台中低端 Android） | 真机 + 人工/录屏 | 必须完成并由非实现者复核 |
| L5 性能/无障碍/安全 | 支付宝真机 200 组件、单点更新、1000 项列表、输入延迟、清理、读屏、URL/外链策略 | 真机/开发者工具 | 报告归档；P0/P1 清零 |

### 4.2 为什么不能直接用 `uni-automator`

官方平台表明确支付宝小程序不支持来自动化测试。计划不强求工具做不支持的事，但**验收标准不降**：

- H5/微信/App-Vue：`uni-automator` 执行 [06 的核心场景 1–22](06-quality-release-operations.md#d-e2euni-automator--jest与支付宝专项验收)。
- 支付宝：使用同一套 1–22 条场景的结构化验收清单；由支付宝开发者工具模拟器 + `minidev preview` 真机逐条执行，记录设备/版本/截图/日志/录屏。任何场景失败（如受控输入丢字、picker 返回值错、Modal/Video 遮挡）直接阻断发布。
- M0/M5 调研并验证支付宝官方 CLI/IDE 是否提供可集成到 CI 的自动化/半自动化能力（例如云端真机测试、自动化操作 API）；确认可用后接入 `pnpm test:alipay`，自动化证据不能减少人工真机补充项。不得自行宣称第三方工具“官方支持”。
- 至少在 M5 由一名非实现者独立复跑完整清单；发布候选/GA 前复跑受影响场景。

### 4.3 支付宝验收清单（在 06 的 22 条基础上补充专项）

必须覆盖 06 的 1–22 条（场景不可删减），并额外逐项记录：

- [ ] **工程接入**：全新 Vue 3 + Vite CLI 工程用 npm tarball/registry 预发布包安装；全新 HBuilderX 工程用 npm 与 `uni_modules` 两种方式；`pages.json` easycom 映射正确、条件编译生效、按需打包无明显膨胀。
- [ ] **启动与基础布局**：`a2ui-surface` 内联/分离消息、Text/Row/Column/Card/Divider；flex/间距/rpx/字体在支付宝真机无错位。
- [ ] **受控输入**：`TextField` shortText/number/obscured/longText，`controlled=true` 与普通绑定策略；1 秒连续快速输入、中文 IME、光标位置、失焦重聚焦、外部 `updateDataModel` 同步；不丢字不跳光标。
- [ ] **校验与动作**：`@checks` 错误提示、Button 禁用/启用、`action` 字段、本地/远程函数 pending 与错误恢复。
- [ ] **选择控件**：`CheckBox`、`ChoicePicker` 单选/多选 × checkbox/chips × filterable、`Slider` steps/小数/拖动节流。
- [ ] **日期时间**：`DateTimeInput` date/time/date+time、min/max、清空、跨日/时区/2026 闰年等边界、ISO 格式与模型一致。
- [ ] **文本与图标**：Markdown 安全子集（标题/段落/强调/列表/引用/代码）在支付宝 `rich-text` 的排版和 XSS 防护；59 个命名图标 + `svgPath` 结论。
- [ ] **媒体与弹层**：`Video` 播放/暂停/全屏/页面隐藏暂停/卸载清理；`AudioPlayer` 播放/错误/销毁；`Modal` 打开/关闭/返回键/遮罩/与 Video 叠加的实际表现与降级（不能依赖 `cover-view` 嵌套）。
- [ ] **列表与性能**：静态/模板/嵌套列表、`@index`、增删/插入、1000 项窗口化、200 组件单点更新不整 surface 重算、无跨层/内存泄漏。
- [ ] **Tabs 与主题**：tabs 动态标题/增删/状态；宿主 tokens 覆盖、Agent 无法注入样式；深/浅色如支持则检查。
- [ ] **外链与安全**：`openUrl` 用户手势、非法 scheme 拒绝、支付宝可用的跳转或复制提示降级；恶意 payload、超深/超长限制不白屏。
- [ ] **删除/重建与错误隔离**：`deleteSurface` 复用 ID、未知组件/Catalog 错误占位不影响兄弟、surface 删除后异步响应被丢弃。
- [ ] **无障碍与生命周期**：真机读屏抽检关键控件；页面隐藏/卸载/切换无持续播放、定时器或监听器泄漏；故障/权限拒绝有可理解提示。

### 4.4 证据与工具版本记录

每次验收记录：测试日期、执行人/复核人、HBuilderX/uni-app CLI 版本、支付宝小程序开发者工具版本、`minidev` 版本、基础库/支付宝客户端版本、设备型号与系统、构建命令/commit、每项结果与截图/日志路径。归档到 `docs/alipay-report.md` 与 CI artifacts，README 兼容矩阵只写有证据的平台/功能。

## 5. CI 与发布流程

```text
PR（Linux 托管）:
  lint/typecheck → unit/contract → conformance → build(H5) → build:mp-alipay 产物检查
  → npm pack 检查

Nightly / 受保护分支 / RC / Release（自托管 macOS + 支付宝工具链）:
  CLI/Vite 与 HBuilderX 工程 → npm tarball 与 uni_modules 两种形态
  → 四端构建（H5/微信/支付宝/App-Vue）
  → 支付宝开发者工具模拟器 + minidev preview/真机结构化验收清单
  → 采集日志/截图/录屏 → 更新兼容性与支付宝报告

GA 前:
  H5/微信/App-Vue E2E 全绿 + 支付宝 22 条清单真机全绿 + 无 P0/P1
  + npm/uni_modules 四端全新安装通过 + 专项报告归档 → 才允许发布
```

**`minidev` 使用注意**：

- 开发机/runner 预先执行 `minidev login` 扫码授权是官方流程；CI 上需提前验证可用方式（授权文件安全保存/专用机器/仅在发布 job 中执行 preview），禁止把授权信息提交进仓库或暴露在日志中。
- 若某步骤无法在无人值守 CI 稳定执行，采用“CI 构建产物 + 专用验证机/人工真机验收 job”，在发布清单记录执行证据；不允许把未执行的检查写成“已通过”。
- 支付宝的 `upload`/提审只与示例工程发布相关，不是组件库 npm 发布的必需步骤；若执行，只在专门发布任务中使用演示 AppID。

## 6. 任务与估算映射（已并入总计划）

支付宝纳入 Tier A 使总估算从 223 pd 增至 **236 pd（+13 pd）**，任务数由 57 增至 **60**：

| 阶段/任务 | 变化 | 估算变化 | 验收摘要 |
| --- | --- | ---: | --- |
| M0-03 静态分发/递归尖峰 | 三端 → 四端（加支付宝） | 3 → 4（+1） | H5/微信/支付宝/App-Vue 3 层嵌套+动态列表+单点更新 |
| M0-05 高风险控件尖峰 | 加入支付宝控件差异验证 | 2 → 3（+1） | `input.controlled`、picker、rich-text、cover-view/Video、openUrl、svgPath |
| M0-06 工程与打包尖峰 | 加入支付宝构建/授权链路 | 2 → 3（+1） | npm/uni_modules 形态四端构建；`minidev` 登录/预览可行性与限制记录 |
| M2-09 支付宝预览链路适配与验证 | 新增 | +2 | 预览 Catalog 8 组件在支付宝开发者工具/真机跑通 |
| M3-10 支付宝小程序专项适配 | 新增 | +3 | 18 组件差异修复集中在 `adapters/mp-alipay`，输出差异表/降级口径 |
| M4-04 RPC/openUrl 适配 | 加入支付宝外链/剪贴板/返回键验证 | 4 → 5（+1） | 支付宝 openUrl 权限、scheme、降级与证据 |
| M5-01 四端构建矩阵 | 范围扩大（估算不变） | 0 | 四端 CLI/HBuilderX 构建与体积记录 |
| M5-07 Tier B 冒烟 | 移除支付宝，范围缩小 | 2 → 1（-1） | 只处理抖音/QQ/百度等 |
| M5-08 支付宝专项验证与报告 | 新增 | +4 | 四端真机/IDE 验收清单、性能/无障碍/清理证据、`docs/alipay-report.md` |
| M6-02 双渠道全新安装验证 | 扩至四端 | 3 → 4（+1） | npm 与 uni_modules 在 CLI/HBuilderX 四端构建冒烟 |
| 其他阶段（M1、M7 等） | 范围/验收文案同步，估算不变 | 0 | M7 四端发布抽检；M3-09/M6-04 包含支付宝文档 |

> 净变化：+1 +1 +1 +2 +3 +1 -1 +4 +1 = **+13 pd**；合计 223 + 13 = **236 pd**。详细任务与依赖以 [07 实施待办](07-implementation-backlog.md) 为准。

## 7. 风险登记（支付宝专项）

| 风险 | 影响 | 应对 | 触发/负责人 |
| --- | --- | --- | --- |
| `uni-automator` 不支持支付宝，自动化覆盖先天弱于其他三端 | 回归遗漏、发布风险上升 | 22 条结构化清单 + 开发者工具 + 真机验证 + 自动化调研；关键回归在 RC 前由非实现者复跑；优先为核心纯逻辑写单测提升底层保障 | QA + Uni-app Dev；M0 初评、M5 定稿 |
| `input.controlled`/普通绑定在支付宝出现丢字、跳光标 | 表单不可用（P1） | M0-05 真机尖峰；组件内部用纯状态函数 + 少量平台适配；中文 IME/快速输入/外部更新场景纳入验收 | Uni-app Dev；M3-10 前 |
| `cover-view` 不嵌套/无 `scroll-top` 导致 Modal+Video 无法按微信方案覆盖 | 媒体弹层遮挡/错位 | Modal 优先普通 view 层；支付宝真机验证并选择布局/降级（必要时禁用叠加并给出诊断/文档限制）；不复制微信代码 | Uni-app Dev；M0-05/M3-10 |
| `picker` 原生 UI/格式差异导致 ISO 值不一致 | 日期时间功能错误 | 统一 ISO 格式化/解析纯函数；date/time/date+time/min/max/清空/时区用固定用例；真机核对返回格式 | Uni-app Dev + QA；M3-04/M3-10 |
| `minidev login` 二维码授权/网络阻碍 CI | 自动化流水线不稳定 | 专用验证机或人工门禁；安全保存登录态；CI 明确区分已执行/未执行步骤，不用假成功；保留日志证据 | QA/Release Owner；M0-06 起 |
| `rich-text`/`svgPath` 在支付宝表现不同 | 无法宣称完整 Basic Catalog | M0-05 证据决策；必要时按 04 口径使用预览/子集 Catalog 或明确降级；不悄悄糊弄 | Tech Lead；G0/G3 |
| 支付宝真机型号/客户端版本覆盖不足 | 上线后兼容问题 | 至少 iOS + Android（含中低端 Android）各一台；记录版本；RC 前复验 | QA/Release Owner；M5-08/M7 |
| 工作量低估/挤占其他端质量 | 发布延期或质量下降 | 已计 +13 pd 与独立任务 M2-09/M3-10/M5-08；到期未过触发重估 GA 日期；优先保 Tier A 验收和安全 | Tech Lead/Sponsor；每里程碑 |

## 8. 完成定义（Definition of Done）

支付宝小程序支持只有在以下证据全部具备时才算完成：

- [ ] M0-03/M0-05/M0-06 的支付宝编译、控件与工具链尖峰通过，结论写入 ADR/09 文档。
- [ ] M2-09 与 M3-10 完成；18 组件 + 14 函数 + `@index` 在支付宝完成关键路径验证，差异集中在适配器并有文档。
- [ ] `pnpm build:mp-alipay`、CLI/Vite 与 HBuilderX 四端构建、npm 与 `uni_modules` 两种安装形态通过。
- [ ] 06 的场景 1–22 在支付宝开发者工具/真机按结构化验收清单全部通过或经 Tech Lead 书面批准为已知限制；无 P0/P1。
- [ ] iOS 与 Android（含中低端 Android）真机记录、截图/日志/录屏归档；性能、无障碍、清理检查完成；`docs/alipay-report.md` 签字。
- [ ] README、快速开始、兼容矩阵、已知限制、`package.json`/插件市场平台声明（支付宝标“√”）与真实证据一致。
- [ ] npm 与 `uni_modules` 发版后从公共渠道/制品在全新工程四端安装冒烟通过。

## 9. 参考来源

**uni-app 官方**

- 自动化测试快速开始（平台差异：支付宝不支持 `uni-automator`）：<https://uniapp.dcloud.net.cn/worktile/auto/quick-start.html>
- CLI 快速上手（`mp-alipay` 构建/运行平台表）：<https://uniapp.dcloud.net.cn/quickstart-cli.html>
- 组件 `component` 平台差异（支付宝不支持动态组件）：<https://uniapp.dcloud.net.cn/component/vue-component.html>
- `input` 组件（支付宝 `controlled` 等）：<https://uniapp.dcloud.net.cn/component/input.html>
- `picker` 组件（支付宝 date/time 支持与 UI 差异）：<https://uniapp.dcloud.net.cn/component/picker.html>
- `cover-view` 组件（支付宝不支持嵌套、`scroll-top` 不支持）：<https://uniapp.dcloud.net.cn/component/cover-view.html>
- 原生组件说明（混合渲染与层级限制）：<https://uniapp.dcloud.net.cn/component/native-component.html>
- uni_modules 规范（平台兼容性配置）：<https://uniapp.dcloud.net.cn/plugin/uni_modules.html>

**支付宝开放平台官方**

- 小程序 CLI 快速开始（`minidev` 安装、login、dev、preview、upload 等）：<https://opendocs.alipay.com/mini/02q17j>
- 调用方式（CLI/Node.js API 指令集与参数）：<https://opendocs.alipay.com/mini/02q17l>
- 小程序开发者工具（IDE）概述（模拟器、真机调试、预检测/云测试）：<https://opendocs.alipay.com/mini/006l2y>

> 版本说明：支付宝工具链与平台规则会演进（上述官方文档摘要最后更新于 2026-11-30 前后）；M0-06 与每次 RC 必须重新核对可用命令、授权方式与基础库差异，并记录实际版本。
