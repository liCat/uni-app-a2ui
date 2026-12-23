# @keliyxyz/uni-app-a2ui

简体中文 | [English](README.en.md)

为 **uni-app（Vue 3）** 打造的 A2UI v1.0 渲染器与组件库。它用声明式 A2UI 消息驱动 H5、微信小程序、支付宝小程序与 App-Vue 中的原生界面，自带一套克制、通用、大气的主题 Token 系统，并支持宿主深度定制主题。

- npm 主包：`@keliyxyz/uni-app-a2ui`
- 仓库：<https://github.com/liCat/uni-app-a2ui>
- 协议目标：A2UI v1.0（Basic Catalog 18 个组件 / 14 个目录函数 + `@index`）
- 当前版本：`0.1.2`（已发布至 npm，持续迭代中）

## 界面预览

以下截图来自生产构建与真实模拟器运行验收（H5 无头 Chrome、微信开发者工具模拟器、支付宝小程序模拟器）。

### H5

| 默认主题（云境蓝） | 组件画廊 · 排版与图标 |
| --- | --- |
| ![H5 默认主题](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/h5-aurora-home.png) | ![H5 排版与图标](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/h5-gallery-typography.png) |

| Modal 预订弹层 | 表单提交成功回写 |
| --- | --- |
| ![H5 预订弹层](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/h5-booking-modal.png) | ![H5 表单提交成功](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/h5-form-submitted.png) |

| 全组件画廊 · 媒体与分隔（Video / AudioPlayer / Divider，共 18 个组件） | 全部 18 个 Basic Catalog 组件清单 |
| --- | --- |
| ![H5 媒体与分隔](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/h5-gallery-media.png) | ![H5 全部组件清单](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/h5-catalog-matrix.png) |

| 真实大模型 A2UI 生成面板 | 真实模型生成的咖啡店点单界面 |
| --- | --- |
| ![H5 真实大模型面板](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/h5-ai-panel.png) | ![H5 真实模型生成结果](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/h5-ai-generated.png) |

> 真实大模型截图为 2026-12-23 通过公共 OpenAI 兼容端点 `https://text.pollinations.ai/openai`（`openai-fast`）实时生成并渲染的结果，证据见 [`docs/evidence/llm-results.json`](docs/evidence/llm-results.json)。

### 微信小程序（微信开发者工具模拟器）

| 默认主题 | 曜石黑主题 |
| --- | --- |
| ![微信小程序默认主题](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/wechat-aurora-home.png) | ![微信小程序曜石黑主题](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/wechat-midnight-home.png) |

| Modal 预订弹层 | 表单提交成功回写 |
| --- | --- |
| ![微信小程序 Modal](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/wechat-modal.png) | ![微信小程序提交成功](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/wechat-form-submitted.png) |

### 支付宝小程序（支付宝小程序模拟器）

| 默认主题 | 曜石黑主题 |
| --- | --- |
| ![支付宝小程序默认主题](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/alipay-aurora-home.png) | ![支付宝小程序曜石黑主题](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/alipay-midnight-home.png) |

| 组件画廊 · 输入与选择 | 表单提交成功回写 |
| --- | --- |
| ![支付宝小程序组件画廊](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/alipay-gallery-filled.png) | ![支付宝小程序提交成功](https://raw.githubusercontent.com/liCat/uni-app-a2ui/main/assets/screenshots/alipay-form-submitted.png) |

> 截图对应 `docs/assets/` 中的验证原图；小程序端仅提供模拟器验收截图，真机截图待后续补充。

## 真实大模型 A2UI 生成

Demo 顶部的「真实大模型 · A2UI 实时生成」面板会把自然语言需求发送给 OpenAI 兼容的 `/chat/completions` 接口，解析模型返回的 A2UI v1.0 `createSurface` 消息，归一化后直接渲染到独立 `ai` surface。默认使用公共匿名端点 `https://text.pollinations.ai/openai` / `openai-fast`（无需 API Key，匿名额度约每 45 秒 1 次请求）；也可以在 `index.html` 或宿主启动前覆盖：

```html
<script>
  window.__A2UI_LLM_CONFIG__ = {
    endpoint: 'https://api.deepseek.com/chat/completions',
    model: 'deepseek-chat',
    apiKey: 'YOUR_API_KEY'
  }
</script>
```

生产环境请通过服务端代理转发模型请求，不要把 API Key 暴露在 H5。模型输出由 `examples/demo-app/src/demo/llm-agent.js` 统一清洗（补齐 root、展开内联子组件、归一化选择器数组、移除非法属性、绑定 `/status`），并在 `npm test` 中有覆盖。

## 文档

详细的双语文档已纳入本仓库 `docs/`，并提供 VitePress 双语文档站（`npm run docs:dev` / `npm run docs:build`）：

- 中文：[文档索引](https://github.com/liCat/uni-app-a2ui/blob/main/docs/README.md) · [快速开始](https://github.com/liCat/uni-app-a2ui/blob/main/docs/11-quickstart.md) · [实施进展](https://github.com/liCat/uni-app-a2ui/blob/main/docs/10-implementation-status.md) · [Theme Token](https://github.com/liCat/uni-app-a2ui/blob/main/docs/12-theme-tokens.md) · [验证报告](https://github.com/liCat/uni-app-a2ui/blob/main/docs/13-verification-report.md)
- English: [Documentation Index](https://github.com/liCat/uni-app-a2ui/blob/main/docs/en/README.md) · [Quickstart](https://github.com/liCat/uni-app-a2ui/blob/main/docs/en/11-quickstart.md) · [Implementation Status](https://github.com/liCat/uni-app-a2ui/blob/main/docs/en/10-implementation-status.md) · [Theme Tokens](https://github.com/liCat/uni-app-a2ui/blob/main/docs/en/12-theme-tokens.md) · [Verification Report](https://github.com/liCat/uni-app-a2ui/blob/main/docs/en/13-verification-report.md)

## 特性

- **消息驱动**：`createA2uiSession()` 处理 `createSurface` / `updateComponents` / `updateDataModel` / `deleteSurface` / `callRendererFunction`、出站 `action` 与 `callAgentFunction` / `agentFunctionResponse` 异步 Agent 函数（pending、超时、surface 删除取消）。
- **官方 Schema 对齐**：内置官方 A2UI v1.0 JSON Schema（固定上游 commit）与 schema 级一致性测试，验证入站 `agentFunctionResponse`、出站 `action` / `callAgentFunction` / `rendererFunctionResponse` / `error` envelope；上游归属与哈希见 `schemas/upstream/SOURCE.lock.json`。
- **响应式数据绑定**：RFC 6901 JSON Pointer、绝对/相对路径、模板 List 作用域、`@index`、`formatString` 表达式解释器（不使用 `eval` / `new Function`）。
- **校验与动作**：`@checks`（required / regex / length / numeric / email / and / or / not）、`action.event`、`action.functionCall`、Button 自动禁用/解锁。
- **18 个 A2UI 组件**：Text、Image、Icon、Video、AudioPlayer、Row、Column、List、Card、Tabs、Modal、Divider、Button、TextField、CheckBox、ChoicePicker、Slider、DateTimeInput。
- **主题 Token 系统**：默认「云境蓝 / Aurora」，内置「松石青 / Jade」「曜石黑 / Midnight」预设；颜色、字号、字重、圆角、间距、尺寸、阴影、动效全部可覆盖。
- **内置文案 i18n**：`createA2uiSession({ locale: 'en-US' })` 即切换组件内置文案（`zh-CN` 默认、`en-US` 支持），组件不再硬编码中文提示。
- **跨端友好**：静态分发 + 递归 `a2ui-node`（构建产物已自动注册自引用）；不依赖 DOM / 浏览器 API；Text 使用原生 `<view>/<text>` 分段渲染，无 HTML 注入。
- **递归与模板**：`a2ui-node` 在微信与支付宝编译产物中均自动注入 `usingComponents` 自引用；动态 List 模板、嵌套列表与相对路径已通过单测和 H5 交互验收。

## 安装与接入

> v0.1.2 已发布至 npm 公共注册表（包名 `@keliyxyz/uni-app-a2ui`）。安装：

```bash
npm install @keliyxyz/uni-app-a2ui
```

在 `pages.json` 配置 easycom（组件的递归节点也通过同一规则解析，请勿只映射 surface）：

```json
{
  "easycom": {
    "autoscan": true,
    "custom": {
      "^a2ui-(.*)": "@keliyxyz/uni-app-a2ui/components/a2ui-$1/a2ui-$1.vue"
    }
  }
}
```

页面中使用：

```html
<a2ui-surface :session="session" surface-id="showcase" :theme="activeTheme" />
```

> 也提供 `<a2ui-renderer :session="session" :theme="theme" />` 渲染 session 中的全部 surface。

### 最小示例

```js
import { createA2uiSession, createTheme } from '@keliyxyz/uni-app-a2ui'

const session = createA2uiSession({ locale: 'zh-CN' })

session.ingest([
  {
    version: '1.0',
    createSurface: {
      surfaceId: 'showcase',
      components: [
        { id: 'root', component: 'Column', children: ['card'] },
        { id: 'card', component: 'Card', child: 'body' },
        { id: 'body', component: 'Column', children: ['title', 'form'] },
        { id: 'title', component: 'Text', text: '# 你好，A2UI' },
        {
          id: 'form',
          component: 'TextField',
          label: '姓名',
          placeholder: '请输入姓名',
          value: { '@path': '/profile/name' },
          '@checks': [
            { condition: { '@call': 'required', args: { value: { '@path': '/profile/name' } } }, message: '请填写姓名' }
          ]
        }
      ],
      dataModel: { profile: { name: '' } }
    }
  }
])

const activeTheme = createTheme('aurora')
```

宿主通过 `session.onOutbound((envelope, metadata) => ...)` 接收 `action` / `functionResponse`，再调用 `session.ingest(...)` 回写 `updateDataModel` / `updateComponents`。`examples/demo-app/src/demo/mock-agent.js` 提供了一个约 70 行的离线模拟 Agent 示例。

## 主题 Token 定制

`theme` 可接受预设名、部分 Token 对象或 `{ key, overrides }`：

```js
import { createTheme, themeToCssVars } from '@keliyxyz/uni-app-a2ui'

const brandTheme = createTheme({
  color: {
    primary: '#0f766e',
    primaryStrong: '#115e59',
    primarySoft: '#e3f5f1',
    background: '#f1f7f4',
    surface: '#ffffff',
    text: '#102a2a'
  },
  typography: { sizeMd: '28rpx', weightSemibold: '600' },
  radius: { lg: '32rpx', xl: '40rpx' },
  spacing: { lg: '30rpx' },
  shadow: { card: '0 16rpx 44rpx rgba(16, 42, 42, 0.08)' }
})

// 可把同一套 Token 提供给宿主页面（自定义头部、背景等）
const pageStyle = themeToCssVars(brandTheme)
```

```html
<view :style="pageStyle">
  <a2ui-surface :session="session" surface-id="showcase" :theme="brandTheme" />
</view>
```

### Token 分组

| 分组 | 示例键 | 生成的 CSS 变量 |
| --- | --- | --- |
| `color` | `primary`、`background`、`surface`、`text`、`textSecondary`、`border`、`success`、`warning`、`danger`、`overlay`、`shadow` | `--a2ui-color-primary` 等 |
| `typography` | `fontFamily`、`monoFamily`、`sizeXs`–`size3xl`、`weightRegular`–`weightBold`、`lineTight/Normal/Relaxed` | `--a2ui-typography-*`、`--a2ui-font-size-*`、`--a2ui-font-weight-*` |
| `radius` | `xs`、`sm`、`md`、`lg`、`xl`、`pill`、`full` | `--a2ui-radius-lg` 等 |
| `spacing` | `xxs`、`xs`、`sm`、`md`、`lg`、`xl`、`xxl`、`section` | `--a2ui-spacing-md` 等 |
| `size` | `controlSm/Md/Lg`、`tabBar`、`iconSm/Md/Lg`、`avatar`、`hero` | `--a2ui-size-control-md` 等 |
| `shadow` | `card`、`floating`、`button`、`inset` | `--a2ui-shadow-card` 等 |
| `motion` | `fast`、`normal`、`easing` | `--a2ui-motion-fast` 等 |

亦提供静态样式表 [`theme/tokens.css`](theme/tokens.css)，包含三套预设的 CSS 变量与 `.a2ui-theme-*` 类名。组件内所有 CSS 变量都带默认回退值，Agent 无法向组件注入任意颜色或 CSS 字符串。

## A2UI 支持范围（v0.1.2）

| 能力 | 状态 |
| --- | --- |
| `createSurface`（含内联 components/dataModel）、`updateComponents`、`updateDataModel`、`deleteSurface` | ✅ 已实现 |
| 数据绑定 `@path`、模板 List、相对/绝对作用域、`@index` | ✅ 已实现并有单测/H5 交互验证 |
| 14 个 Basic Catalog 目录函数 + `@index` | ✅ 已实现（`openUrl` 通过宿主 `host.openUrl` 回调；`regex` 含基础安全约束） |
| `@checks` 聚合、Button 禁用/解锁 | ✅ 已实现 |
| `action.event` 出站、上下文数据绑定解析、timestamp | ✅ 已实现 |
| `action.functionCall` 本地执行，未知函数回退 `callAgentFunction` | ✅ 已实现（本地函数同步返回；未知函数返回 Promise 并按 Agent 协议派发） |
| `callRendererFunction` 本地响应 | ✅ 基础实现 |
| `agentFunctionResponse` 异步恢复 / pending 状态 | ✅ 基础实现：pending 查询、成功/错误响应、超时（默认 15s，可配置 `agentTimeout`）、surface 删除/销毁取消、迟到响应忽略与回调 |
| 运行时完整 JSON Schema 校验 / 严格 Catalog 扩展 | 🚧 v0.2（当前内置基础校验与容错） |
| 自定义 Catalog 组件 codegen | 🚧 规划中（当前可从源码扩展 registry 后重新编译） |
| Text Markdown | 标题、段落、粗体/斜体、行内代码、列表、引用、代码块、分隔线（安全纯文本渲染） |
| Icon | 59 个命名图标（Lucide 线性图标路径 + CSS mask 着色）、`svgPath` 动态图标与回退 |
| Video / AudioPlayer | 已实现基础播放、事件、错误与卸载清理；未在首屏 Demo 放置远程媒体源 |
| `openUrl` 平台跳转 | 通过统一宿主适配接口；小程序外链白名单/降级待各项目按宿主配置 |

## 验证状态

| 验证项 | 结果 |
| --- | --- |
| `node --test tests/*.test.mjs` | ✅ 32/32 通过（core、函数、Markdown、主题、两端编译产物图、i18n、异步协议、官方 schema 与 Catalog-aware 校验、Demo LLM） |
| Demo `vue-tsc --noEmit` | ✅ 通过（`npm run type-check`） |
| App-Vue 生产构建 `build:app` | ✅ `DONE Build complete.`（HBuilderX / 真机运行时待验证） |
| VitePress 双语文档站 `npm run docs:build` | ✅ 构建通过（GitHub Pages workflow 已配置） |
| H5 生产构建 + 无头 Chrome 交互 E2E | ✅ 已通过：三套主题切换与 Token 生效、Tabs、Modal、ChoicePicker、Slider、TextField、CheckBox、`@checks` 解锁/禁用、`submit_booking` action → mock Agent → `updateDataModel` → 状态回显、重置表单 |
| 微信小程序生产构建 `build:mp-weixin` | ✅ 编译通过；`a2ui-node` 自引用注册、18 组件依赖图、icon `-webkit-mask-image` 静态检查通过 |
| **微信开发者工具模拟器运行/交互验收** | ✅ 通过：真实微信运行时 248 个组件节点；三套主题、模板 List、Tabs、Modal、TextField、ChoicePicker、DateTimeInput、Slider、CheckBox、提交 action → mock Agent 回写、重置全部验证通过（事件处理器驱动 + 模拟器截图；脚本 `scripts/verify-wechat.mjs`） |
| 支付宝小程序生产构建 `build:mp-alipay` | ✅ 编译通过；`a2ui-node` 自引用注册、18 组件依赖图、icon `-webkit-mask-image` 静态检查通过 |
| **支付宝小程序模拟器运行/交互验收** | ✅ 通过：官方 `minicli simulator dom` 真实 tap/fill 驱动；三套主题、模板 List、Modal、Tabs、TextField、ChoicePicker、CheckBox、提交 action → mock Agent 回写、重置通过（脚本 `scripts/verify-alipay.mjs`；真实模拟器截图与结果见 docs/13） |
| `npm pack` tarball 在干净项目安装并重建双端 | ✅ 通过（633 依赖安装成功；双端 `DONE Build complete`；递归注册保留） |
| iOS/Android 真机验收 | ⏳ 未执行 |

### 本地构建与查看

```bash
cd examples/demo-app
npm install
npm run build:h5
npm run build:mp-weixin
npm run build:mp-alipay
```

- H5：`dist/build/h5`（可用 `npx serve` / 任意静态服务器打开）
- 微信：用微信开发者工具导入 `examples/demo-app/dist/build/mp-weixin`
- 支付宝：用支付宝小程序开发者工具导入 `examples/demo-app/dist/build/mp-alipay`
- 根包已包含验证用 `devDependencies`（`puppeteer-core`、`miniprogram-automator`），执行 `npm install` 即可运行验证脚本。
- H5 交互验收：先构建 H5、启动本地静态服务，再运行 `SHOT_DIR=/tmp/a2ui-shots/h5 node scripts/verify-h5.mjs`。
- 微信模拟器验收：用微信开发者工具打开 `dist/build/mp-weixin` 并启用自动化端口 `9421`，再运行 `WECHAT_AUTO_PORT=9421 node scripts/verify-wechat.mjs`；脚本通过真实运行时事件处理器驱动并截图，详见脚本头注释与 docs/13。
- 支付宝模拟器验收：用支付宝开发者工具打开 `dist/build/mp-alipay`，等待 `project status` 为 `Project` 并启动模拟器（首次打开/编译可能约 2 分钟），再运行 `SHOT_DIR=/tmp/a2ui-shots/alipay node scripts/verify-alipay.mjs`；脚本通过官方 `minicli simulator dom` 真实点击/填充/截图。

> 支付宝 Demo 的 `src/manifest.json` 中 `mp-alipay.appid` 为本地验收占位 `2021000000000000`；**发布或真机预览前请替换为有权限的支付宝小程序 AppID**。

依赖安装如遇 npm 缓存权限问题，可指定新的缓存目录，例如 `npm_config_cache=/tmp/a2ui-npm-cache npm install`。

## 目录结构

```text
components/                 A2UI 组件（easycom 路径 components/a2ui-*/a2ui-*.vue）
  a2ui-surface/             surface 入口（主题 provide、消息订阅）
  a2ui-renderer/            多 surface 渲染入口
  a2ui-node/                静态分发 + 递归节点 + 子组件合成
  a2ui-*/                   Text / Image / Icon / Row / Column / Card / Tabs / Modal / ...
lib/
  session.js                协议内核、消息处理器、作用域、绑定、校验、动作
  functions.js              Basic Catalog 函数与 formatString 表达式解释器
  json-pointer.js           RFC 6901 JSON Pointer
  markdown.js               安全 Markdown 子集
  icons.js                  Lucide 路径映射（自动生成，见 scripts/generate-icons.mjs）
  theme.js                  Token 定义、预设、CSS 变量生成
  index.js / index.d.ts     公共导出与类型
theme/tokens.css            三套预设的静态 CSS Token
examples/demo-app/          uni-app Vue3 + Vite 演示（含三套主题、场景、组件画廊、校验表单）
tests/                      单元测试与小/小程序编译产物结构测试
scripts/generate-icons.mjs  从 @iconify-json/lucide 重新生成 icons.js
scripts/verify-h5.mjs       H5 无头 Chrome 交互验收脚本
scripts/verify-wechat.mjs   微信开发者工具模拟器真实运行时验收脚本
scripts/verify-alipay.mjs   支付宝模拟器官方 minicli DOM 自动化验收脚本
```

## 设计原则

- **不把样式交给 Agent**：颜色、字号、圆角、阴影只来自主题 Token 与宿主配置；组件的动态样式仅限枚举布局值与 Token 变量。
- **通用大气**：中性背景 + 轻量卡片层次 + 克制主色 + 足够留白；支持深色主题而不依赖任何第三方 UI 库。
- **跨端先行**：不依赖 DOM；静态分发与自注册递归节点已进入编译产物；组件样式使用 `rpx` 与 CSS 变量回退。

## 许可与致谢

- 项目代码：MIT（见 `LICENSE`）。
- 官方 A2UI v1.0 JSON Schema、Basic Catalog 与选定的 schema 级一致性夹具以未修改形式存放于 `schemas/upstream/`（Apache-2.0，见 `schemas/upstream/LICENSE` 与 `SOURCE.lock.json`）。
- 图标路径来自 [Lucide](https://lucide.dev)（ISC License；部分源自 Feather，MIT），详见 `NOTICE`。
- A2UI 协议规范与 Basic Catalog 由 A2UI 项目维护（Apache-2.0），本项目不包含其源码或运行时，仅实现协议语义与参考函数。

## 已知限制

- 模拟器核心场景已通过 H5、微信与支付宝三端；**iOS/Android 真机与人工物理触摸仍未执行**；支付宝原生日期/时间 picker 与 Slider 拖动的自动化覆盖有限，仍建议按 docs/13 清单做人工与真机回归。
- App-Vue 已通过生产构建验证（`npm run build:app`），但尚未在 HBuilderX / 真机运行，运行时与设备验证仍待补齐。
- 微信端验收使用编译后事件处理器驱动（真实 AppService 运行时 + 模拟器截图），不是物理触摸自动化；支付宝端使用官方 `minicli simulator dom` 真实输入事件（tap/fill）+ 截图。
- 支付宝 Demo 使用占位 AppID `2021000000000000` 仅用于本地模拟器验收；发布/真机预览前必须替换为有权限的 AppID。
- `Video` / `AudioPlayer` 需要宿主配置合法的媒体域名/权限；当前 Demo 未放远程媒体。
- 小程序中 CSS mask 图标、`backdrop`/`clip-path` 等表现依赖基础库版本；命名图标采用 SVG mask + 字符回退，若目标基础库不支持将显示字母占位。微信端已修复 `WebkitMaskImage` 被编译为无效 `webkit-mask-image` 的问题并验证通过。
- 异步 Agent 函数（`callAgentFunction` / `agentFunctionResponse`、pending、超时、取消）已提供基础实现；完整官方 JSON Schema 严格模式和自定义 Catalog codegen 仍计划在 0.2.0 补齐。

## 贡献与安全

- [贡献指南](CONTRIBUTING.md) · [安全策略](SECURITY.md) · [社区行为准则](CODE_OF_CONDUCT.md)
