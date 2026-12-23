# 实施进展：v0.1.0 可运行实现

[简体中文](10-implementation-status.md) | [English](en/10-implementation-status.md)

> 更新日期：2026-12-23
> 代码仓库：`/Users/keli/Documents/a2ui/union-app-a2ui`（remote `git@github.com:liCat/uni-app-a2ui.git`）
> 当前版本：`@keliyxyz/uni-app-a2ui@0.1.2`
> 关系说明：`01`–`09` 是调研与长期规划；本文件与 `11`、`12`、`13` 记录**本轮已经落地的代码与真实验证结果**。规划中的完整 v1.0 范围尚未全部交付，请以本文件的支持矩阵为准。

## 1. 本轮结论

本轮已把项目从“仅规划文档”推进到**可安装、可构建、可运行的 v0.1.0 预览实现**：

- 完成纯 JS 协议内核、Theme Token 系统、18 个 A2UI Basic Catalog 组件、静态递归渲染器与 uni-app Vue 3 演示应用。
- 微信小程序与支付宝小程序均能完成生产构建；构建产物中递归节点 `a2ui-node` 已自动注册自引用，全部 18 个子组件依赖可解析。
- H5 生产构建通过无头 Chrome 交互验收：三套主题切换、Tabs、Modal、ChoicePicker、Slider、TextField、CheckBox、`@checks` 联动、表单提交 action → 模拟 Agent 回写状态 → 重置。
- **微信开发者工具模拟器已通过真实运行时验收**：248 个真实组件节点渲染；三套主题、模板 List、Tabs、Modal、TextField、ChoicePicker、DateTimeInput、Slider、CheckBox、提交 action→回写、重置均验证通过，模拟器截图见 §5.4 与 [`13-verification-report.md`](13-verification-report.md) §4。期间发现并修复微信端 Icon `-webkit-mask-image` 前缀丢失问题。
- **支付宝小程序模拟器已通过真实运行时验收**：通过官方 `minicli simulator dom` 真实 tap/fill 驱动；三套主题、模板 List、Modal、Tabs、TextField、ChoicePicker、CheckBox、提交 action→回写、重置均验证通过，截图见 §5.5 与 [`13-verification-report.md`](13-verification-report.md) §5。首次打开项目/编译耗时可达约 2 分钟，需等待进入 `Project` 状态。
- 已完成 `npm pack` 打包并在干净目录安装 tarball，重新构建微信/支付宝产物成功。
- **0.1.x 工程补齐**：组件内置文案 i18n（zh-CN / en-US）、异步 Agent 函数 `callAgentFunction` / `agentFunctionResponse`（pending、超时、取消）、envelope 校验、App-Vue 生产构建与 `vue-tsc` 类型检查、VitePress 双语文档站、CI / Trusted Publishing 发布工作流、主题圆角自定义与 Token 复制预览已落地。详见 [`13-verification-report.md`](13-verification-report.md)。
- **尚未完成/后续**：iOS/Android 真机与人工物理触摸未执行（App-Vue 仅完成生产构建）；支付宝原生日期/时间 picker 与 Slider 拖动的自动化覆盖有限；`uni_modules` 发布包、完整官方 JSON Schema 严格模式、自定义 Catalog codegen 仍未完成。

## 2. 已落地代码地图

| 位置 | 内容 | 状态 |
| --- | --- | --- |
| [`union-app-a2ui/lib/session.js`](../lib/session.js) | `createA2uiSession`：消息 ingest、surface 生命周期、绑定/模板作用域、`@checks`、出站 action、`callRendererFunction`、diagnostics | ✅ |
| [`union-app-a2ui/lib/functions.js`](../lib/functions.js) | 非 eval 的 `formatString` 表达式解释器、14 个 Basic Catalog 目录函数、校验结果/token 辅助 | ✅ |
| [`union-app-a2ui/lib/json-pointer.js`](../lib/json-pointer.js) | RFC 6901 Pointer 读写/upsert/删除、~0/~1、原型污染防护 | ✅ |
| [`union-app-a2ui/lib/i18n.js`](../lib/i18n.js) | 组件内置文案字典（zh-CN / en-US）、locale 归一化与 `createMessages` | ✅ |
| [`union-app-a2ui/lib/markdown.js`](../lib/markdown.js) | 安全 Markdown 子集 → blocks + inline segments；不生成注入 HTML | ✅ |
| [`union-app-a2ui/lib/icons.js`](../lib/icons.js) | 59 个 A2UI 命名图标 → Lucide SVG body；data URI 生成；[`scripts/generate-icons.mjs`](../scripts/generate-icons.mjs) 可重建 | ✅ |
| [`union-app-a2ui/lib/theme.js`](../lib/theme.js) | `DEFAULT_THEME`、`PRESET_THEMES`、`createTheme`、`withTheme`、`themeToCssVars` | ✅ |
| [`union-app-a2ui/lib/index.js`](../lib/index.js) / [`index.d.ts`](../lib/index.d.ts) | 统一导出与类型声明 | ✅ |
| [`union-app-a2ui/theme/tokens.css`](../theme/tokens.css) | 三套预设的静态 `--a2ui-*` 变量与 `.a2ui-theme-*` 类 | ✅ |
| [`union-app-a2ui/components/a2ui-surface/`](../components/a2ui-surface/a2ui-surface.vue) | easycom 入口：订阅 session、provide 主题、渲染根节点 | ✅ |
| [`union-app-a2ui/components/a2ui-renderer/`](../components/a2ui-renderer/a2ui-renderer.vue) | 渲染全部 surface 的入口 | ✅ |
| [`union-app-a2ui/components/a2ui-node/`](../components/a2ui-node/a2ui-node.vue) | 静态分发 18 个组件、递归节点、List/Tabs/Modal/Card/Button 子节点组合 | ✅ |
| [`union-app-a2ui/components/a2ui-*/`](../components/) | 18 个组件实现；easycom 规则 `^a2ui-(.*)` 可直接匹配 | ✅ |
| [`union-app-a2ui/examples/demo-app/`](../examples/demo-app/src/pages/index/index.vue) | 正式 Demo：主题切换、场景体验、组件画廊（展示全部 18 个组件，含 Video / AudioPlayer / Divider 与本地媒体）、预约表单、离线模拟 Agent、**真实大模型 A2UI 实时生成面板** | ✅ |
| [`union-app-a2ui/examples/demo-app/src/demo/llm-agent.js`](../examples/demo-app/src/demo/llm-agent.js) | 真实 LLM 接入：OpenAI 兼容 `/chat/completions` 调用、A2UI 提取与归一化、`/status` 回写 | ✅ |
| [`union-app-a2ui/tests/`](../tests/) | core / functions / markdown / 编译产物图 / i18n / 异步协议 / 官方 schema 与 Catalog-aware / Demo LLM 测试 | ✅ 32/32 |
| [`union-app-a2ui/README.md`](../README.md)、[`README.en.md`](../README.en.md)、[`CHANGELOG.md`](../CHANGELOG.md)、[`CHANGELOG.en.md`](../CHANGELOG.en.md)、[`NOTICE`](../NOTICE) | 中英文接入文档、变更记录、第三方归属 | ✅ |
| [`union-app-a2ui/docs/`](README.md) | 双语实施/快速开始/主题/验证文档、规划基线、VitePress 文档站配置 | ✅ |
| [`union-app-a2ui/.github/workflows/`](../.github/workflows/) | CI（测试/类型检查/四端构建/H5 E2E/打包/文档）、Trusted Publishing 发布、GitHub Pages 文档部署 | ✅ 已配置 |
| [`union-app-a2ui/CONTRIBUTING.md`](../CONTRIBUTING.md)、[`SECURITY.md`](../SECURITY.md)、[`CODE_OF_CONDUCT.md`](../CODE_OF_CONDUCT.md) | 贡献指南、安全策略、社区行为准则、Issue/PR 模板 | ✅ |

> 注：组件目录从早期草稿的 `components/internal/a2ui-*` 调整为 `components/a2ui-*`，这样消费者无需为 `a2ui-node` 额外写一条内部 easycom 规则；递归引用由编译器自动写入 `usingComponents` 并在构建产物中验证（`"a2ui-node": "./a2ui-node"`）。这是本轮解决的关键跨端问题之一。

## 3. Basic Catalog 组件支持矩阵（v0.1.0）

| # | A2UI 组件 | uni-app 实现 | 主要能力与备注 |
| --- | --- | --- | --- |
| 1 | `Text` | [`a2ui-text`](../components/a2ui-text/a2ui-text.vue) | `text` 绑定、`variant` 语义字号、安全 Markdown 子集（标题/段落/粗斜体/行内代码/列表/引用/代码块/分隔线）；CSS 变量主题色 |
| 2 | `Image` | [`a2ui-image`](../components/a2ui-image/a2ui-image.vue) | `url`、`fit`、`variant`、圆角与加载失败兜底；本地 `/static/...` 可用 |
| 3 | `Icon` | [`a2ui-icon`](../components/a2ui-icon/a2ui-icon.vue) | 59 个命名图标（CSS mask 着色）、`svgPath` 动态图标、尺寸与颜色 token、回退 |
| 4 | `Video` | [`a2ui-video`](../components/a2ui-video/a2ui-video.vue) | 原生 `<video>`，支持 `url`、封面、控制条、`preload="none"`；Demo 画廊展示本地 `a2ui-showcase.mp4` + 海报 |
| 5 | `AudioPlayer` | [`a2ui-audio-player`](../components/a2ui-audio-player/a2ui-audio-player.vue) | `uni.createInnerAudioContext` 播放/暂停、进度、时长、错误提示、卸载清理；Demo 展示本地 `a2ui-tone.mp3` |
| 6 | `Row` | [`a2ui-row`](../components/a2ui-row/a2ui-row.vue) | `justify`、`align`、`gap`、单元格 `weight` 与 `minWidth`；无百分比宽度要求 |
| 7 | `Column` | [`a2ui-column`](../components/a2ui-column/a2ui-column.vue) | `align`、`gap`；默认纵向排布 |
| 8 | `List` | [`a2ui-list`](../components/a2ui-list/a2ui-list.vue) + [`a2ui-node`](../components/a2ui-node/a2ui-node.vue) | 模板 List（数据路径 + 子组件 id）、相对作用域、`@index`、横向/纵向 |
| 9 | `Card` | [`a2ui-card`](../components/a2ui-card/a2ui-card.vue) | 轻量边框/圆角/阴影，顶部高光条为真实元素（不依赖伪元素）；嵌套 Card 可用 |
| 10 | `Tabs` | [`a2ui-tabs`](../components/a2ui-tabs/a2ui-tabs.vue) + node | 头部组件、`tabs` 定义（`title` / `child`）、`v-show` 面板、受控/本地切换、运行时 `updateComponents` 同步 |
| 11 | `Modal` | [`a2ui-modal`](../components/a2ui-modal/a2ui-modal.vue) + node | 页面内 fixed 底部弹层（非 `uni.showModal`）；trigger/content 命名插槽；遮罩、关闭按钮、ESC 不依赖 DOM；内容留安全区 |
| 12 | `Divider` | [`a2ui-divider`](../components/a2ui-divider/a2ui-divider.vue) | 水平/垂直分隔、间距 token |
| 13 | `Button` | [`a2ui-button`](../components/a2ui-button/a2ui-button.vue) | `primary/default/borderless`，默认/禁用/loading 态；label 来自 Text 子节点；action 触发；`@checks` 不通过时禁用并阻止 action |
| 14 | `TextField` | [`a2ui-text-field`](../components/a2ui-text-field/a2ui-text-field.vue) | 单向显示 + 本地写回、单行/多行、清除、错误信息、focus 态、字段级 disabled |
| 15 | `CheckBox` | [`a2ui-check-box`](../components/a2ui-check-box/a2ui-check-box.vue) | 布尔绑定、label、禁用、错误信息、点击整行切换 |
| 16 | `ChoicePicker` | [`a2ui-choice-picker`](../components/a2ui-choice-picker/a2ui-choice-picker.vue) | `mutuallyExclusive` / `multipleSelection`，`chips` / `checkbox`，`filterable` 搜索、错误提示、只读/禁用 |
| 17 | `Slider` | [`a2ui-slider`](../components/a2ui-slider/a2ui-slider.vue) | 原生 `<slider>` 封装、min/max/steps、数值 token 展示、写回数据模型 |
| 18 | `DateTimeInput` | [`a2ui-date-time-input`](../components/a2ui-date-time-input/a2ui-date-time-input.vue) | 日期/时间原生 `<picker>` 组合、ISO 拆分写回、必填校验展示 |

说明：

- “已实现”指代码已落地并通过 H5 交互/单元验证；微信端通过模拟器真实运行时验收（事件处理器驱动 + 截图）；支付宝端通过官方 `minicli` 模拟器 DOM 自动化验收（真实 tap/fill + 截图）；真机与人工触摸、原生 picker/slider 人工操作仍待补。
- `Video`/`AudioPlayer` 已在 Demo 的「组件画廊 → 媒体与分隔」中展示；Demo 使用本地静态媒体文件，避免依赖远程媒体域名；宿主按自身业务配置媒体源与平台权限。

## 4. 协议内核覆盖

| 能力 | 实现情况 | 证据/备注 |
| --- | --- | --- |
| `createSurface`（含 `components`、`dataModel` 内联、`catalogId`） | ✅ | [`tests/core.test.mjs`](../tests/core.test.mjs) |
| `updateComponents`（增量/upsert）与 `updateDataModel` | ✅ | 单测 + H5 表单提交回写 |
| `deleteSurface` | ✅ | 单测 |
| `callRendererFunction` | ✅ 基础实现 | 本地同步/返回；非完整渲染器函数宿主桥 |
| `action.event` 出站 | ✅ | metadata（surfaceId/componentId/scopePath/index）、context 绑定展开、timestamp |
| `action.functionCall` 本地调用 | ✅ | 本地函数同步返回；未知函数自动转为 `callAgentFunction` |
| 异步 `agentFunctionResponse` / pending 恢复 | ✅ 基础实现 | `dispatchAction` 返回 Promise；`getPendingAgentCalls`、`agentTimeout`、超时/取消/迟到响应诊断、`onAgentFunctionResponse` 回调 |
| 模板 List 作用域 / `@index` | ✅ | 单测 + Demo `/destinations` |
| `@checks` 聚合与校验错误 | ✅ | required/email/…；Button 禁用/解锁；重置表单后恢复禁用 |
| UI 状态属性（loading/error 等） | 部分 | 组件有 loading/error 展示；未覆盖全部协议状态 |
| 严格 JSON Schema / 未知组件诊断 | 基础 | 内置 envelope 校验（版本、单消息类型）、Basic Catalog 组件属性白名单、`@checks` 结构、Tabs 非空校验与 diagnostics；官方 schema 与 Button/Tabs catalog-aware 夹具通过 |
| 自定义 Catalog / 自定义组件 codegen | 🚧 规划中 | 当前可改源码 registry 后重编；尚无运行时外部组件注册 |
| 传输层 | 宿主注入 | `session.ingest` 输入、`session.onOutbound` 输出；Demo 同时包含离线 mock Agent 与真实 LLM 面板（默认公共 OpenAI 兼容端点，可覆盖配置） |

## 5. 视觉与主题 Token

### 5.1 视觉方向

- 默认预设「云境蓝 / aurora」：中性冷灰蓝画布 + 白色卡片 + 单一品牌蓝主色，标题层级清晰，留白充足。
- 「松石青 / jade」：更适合内容/阅读场景的暖中性浅色；「曜石黑 / midnight」：深色沉浸主题。
- Demo 头部为大字号标题 + 平台能力胶囊 + Theme Tokens 切换面板；组件主体包含指标卡、列表卡、底部弹层、表单。
- 所有组件颜色/字体/圆角/间距/阴影/动效均来自 Token；**A2UI 消息不能传任意 CSS**。

### 5.2 主题能力

- 组件内 CSS 统一通过 `var(--a2ui-*, fallback)` 读取；三套预设均已核对关键变量（见 [`12-theme-tokens.md`](12-theme-tokens.md)）。
- `createTheme(partial)` 深合并默认主题，支持 `createTheme('jade')`、`createTheme({ key:'jade', overrides:{...} })`、`withTheme(base, patch)`。
- `themeToCssVars(theme)` 生成完整 CSS 变量；对 `typography.size*` / `typography.weight*` 额外输出 `--a2ui-font-size-*` / `--a2ui-font-weight-*` 别名，组件 CSS 可直接消费。
- Demo 切换主题时同时更新 `<a2ui-surface :theme>` 与页面 wrapper 的 CSS 变量，并通过 `updateDataModel` 把当前主题名回写到 A2UI surface，验证「主题不是截图贴皮，而是数据 + Token 双层联动」。

### 5.3 预览截图（H5 生产构建）

| 默认主题首屏 | 曜石黑主题 |
| --- | --- |
| ![H5 aurora 首屏](assets/h5-aurora-home.png) | ![H5 midnight 首屏](assets/h5-midnight-home.png) |

| 组件画廊·排版与图标 | 组件画廊·输入与按钮 |
| --- | --- |
| ![H5 排版与图标](assets/h5-gallery-typography.png) | ![H5 输入与按钮](assets/h5-gallery-inputs.png) |

| 预订弹层（Modal + DateTimeInput + ChoicePicker） | 预约提交成功回写 |
| --- | --- |
| ![H5 预订弹层](assets/h5-booking-modal.png) | ![H5 表单提交成功](assets/h5-form-submitted.png) |

| 全组件画廊 · 媒体与分隔（Video / AudioPlayer / Divider） | 全部 18 个 Basic Catalog 组件 |
| --- | --- |
| ![H5 媒体与分隔](assets/h5-gallery-media.png) | ![H5 全部组件清单](assets/h5-catalog-matrix.png) |

| 真实大模型 A2UI 生成面板 | 真实模型生成的咖啡店点单界面 |
| --- | --- |
| ![H5 真实大模型面板](assets/h5-ai-panel.png) | ![H5 真实模型生成结果](assets/h5-ai-generated.png) |

### 5.4 微信模拟器截图（真实运行时）

| 默认主题 | 松石青 | 曜石黑 |
| --- | --- | --- |
| ![微信 aurora](assets/wechat-aurora-home.png) | ![微信 jade](assets/wechat-jade-home.png) | ![微信 midnight](assets/wechat-midnight-home.png) |

| 场景页（模板 List/Card/Icon） | 组件画廊 | Modal 预订弹层 |
| --- | --- | --- |
| ![微信 场景](assets/wechat-scene.png) | ![微信 画廊](assets/wechat-gallery.png) | ![微信 弹层](assets/wechat-modal.png) |

| 表单已填写（日期/预算/同意项） | 提交成功回写 |
| --- | --- |
| ![微信 表单填写](assets/wechat-form-filled.png) | ![微信 提交回写](assets/wechat-form-submitted.png) |

真实验收方法：通过 `miniprogram-automator` 连接微信开发者工具自动化端口，在 AppService 中调用编译后的真实事件处理器（并传入符合小程序事件形状的 payload）并读取真实组件数据；由于本机该版本 DevTools 对 uni-app 页面的 `page.$`/`page.data` 自动化查询超时，验收不是物理点击 DOM，而是真实运行时事件驱动 + 模拟器截图。可复现脚本：[`scripts/verify-wechat.mjs`](../scripts/verify-wechat.mjs)，结果 JSON：[`evidence/wechat-results.json`](evidence/wechat-results.json)。

### 5.5 支付宝模拟器截图（真实运行时）

| 默认主题 | 松石青 | 曜石黑 |
| --- | --- | --- |
| ![支付宝 aurora](assets/alipay-aurora-home.png) | ![支付宝 jade](assets/alipay-jade-home.png) | ![支付宝 midnight](assets/alipay-midnight-home.png) |

| 场景体验（模板 List/Card/Icon） | Modal 弹层 | Modal 确认回写 |
| --- | --- | --- |
| ![支付宝 场景](assets/alipay-scene.png) | ![支付宝 弹层](assets/alipay-modal.png) | ![支付宝 确认](assets/alipay-modal-confirmed.png) |

| 组件画廊 | 画廊输入/选择 | 表单已填写 | 提交成功回写 |
| --- | --- | --- | --- |
| ![支付宝 画廊](assets/alipay-gallery.png) | ![支付宝 画廊填写](assets/alipay-gallery-filled.png) | ![支付宝 表单填写](assets/alipay-form-filled.png) | ![支付宝 提交成功](assets/alipay-form-submitted.png) |

验收方法：支付宝开发者工具启动后执行 `minicli project open --recreate`，等待状态从 `Created → OpeningProject → Project`（约 60s），再 `simulator start` 并等待 `devServerState: DONE`（约 50s），`simulator restart` 后通过 `minicli simulator dom tree/tap/fill/scroll/screenshot` 操作真实页面并断言。脚本：[`scripts/verify-alipay.mjs`](../scripts/verify-alipay.mjs)，结果 JSON：[`evidence/alipay-results.json`](evidence/alipay-results.json)。

## 6. 本轮发现并修复的关键问题

1. **递归节点未被注册**：最初构建产物 `a2ui-node.wxml/axml` 使用了 `<a2ui-node>`，但生成的 `usingComponents` 中没有自身；小程序运行时将无法渲染子树。将组件目录移出 `internal/` 至 `components/a2ui-*` 并统一 easycom 规则后，微信与支付宝构建产物均自动出现 `"a2ui-node": "./a2ui-node"`，并由 `tests/artifacts.test.mjs` 回归检查。
2. **Button label 取错计算属性**：`buttonChild = computed(() => cardChild)` 返回的是 ComputedRef 而非值，导致 H5 Button 文案为空；改为 `cardChild.value` 后 H5 交互验收通过。
3. **Markdown 块样式泄漏到内联片段**：引用/代码块的外层边框、背景、padding 被复制到每个 inline segment，导致双重边框和代码块裁切；现在块容器与文本片段样式分离，单测覆盖。
4. **主题字号/字重别名缺失**：`typography.sizeMd` 只生成 `--a2ui-typography-size-md`，而 CSS 使用 `--a2ui-font-size-md`；已补别名并在单测断言宿主覆盖能生效。
5. **H5 原生输入框内层白底**：`uni-input` 内部 wrapper 默认白底造成双框；为 `.a2ui-field-input` / `.a2ui-choice-search` 增加前缀限定的 unscoped 透明背景规则。
6. **日期 token `EEE` 重复替换**：`formatDate` 的 token 替换顺序补充 `EEE` 别名，避免生成 `MonMonMon`。
7. **微信端 Icon 变成蓝色方块**：`a2ui-icon` 用 style 对象里的 `WebkitMaskImage`/`maskImage`，uni-app 编译到微信后把 `WebkitMaskImage` 序列化为无效的 `webkit-mask-image`（缺前导 `-`），mask 不生效只剩背景色；改为显式 CSS 字符串输出 `-webkit-mask-image`/`mask-image` 后，微信模拟器实拍确认齿轮/星形/房子等图标均恢复；`tests/artifacts.test.mjs` 增加产物前缀回归断言。
8. **支付宝 AppID 与启动时序**：早期构建产物 `mini.project.json` 继承了微信的 `touristappid`，且 IDE 登录/项目初始化需约 2 分钟；在 24s 左右误判为停滞并提前终止，导致误报阻塞。最终在 `src/manifest.json` 配置 `mp-alipay.appid: "2021000000000000"` 作为本地验收占位；等待 `project status` 到 `Project` 并编译完成后，`minicli simulator dom` 真实验收全部通过。**发布/真机预览前须换为有权限的支付宝 AppID**。

## 7. 后续工作（按优先级）

1. **补齐真机与人工触摸验收**：按 [`13-verification-report.md`](13-verification-report.md) §8 清单在 iOS/Android 真机上走查（尤其支付宝原生 picker、Slider 拖动、安全区、键盘与媒体）；本轮模拟器已覆盖两端核心主题/列表/弹层/表单/回写闭环。
2. **v0.2 协议内核**：完整官方 JSON Schema 严格校验、自定义 Catalog 注册与 codegen、官方一致性用例全覆盖（异步 Agent 调用基础已落地）。
3. **`uni_modules` 分发**：确认作者 ID 与插件 ID 后，用同一源码生成 HBuilderX/插件市场包（本轮仅完成 npm 主包与本地 tarball 验证）。
4. **真机与基础库矩阵**：低版本微信基础库、支付宝不同客户端版本下验证 CSS 变量、mask 图标、固定弹层安全区、原生 picker/slider 表现。
5. **工程化补强**：CI 已配置测试/类型检查/四端构建/H5 交互 smoke/文档构建；后续补媒体组件 E2E、真机矩阵与截图回归基线。

## 8. 相关文档

- 使用与构建：[`11-quickstart.md`](11-quickstart.md)
- 主题 Token 参考：[`12-theme-tokens.md`](12-theme-tokens.md)
- 验证报告（含阻塞说明与复现命令）：[`13-verification-report.md`](13-verification-report.md)
- 规划基线：[`README.md`](README.md)、[`03-architecture-design.md`](03-architecture-design.md)、[`04-component-catalog-matrix.md`](04-component-catalog-matrix.md)
