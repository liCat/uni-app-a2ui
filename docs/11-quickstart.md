# 快速开始：安装、接入与三端构建

[简体中文](11-quickstart.md) | [English](en/11-quickstart.md)

> 适用版本：`@keliyxyz/uni-app-a2ui@0.1.0`（uni-app Vue 3 + Vite）
> 更新日期：2026-12-23
> 主包名：`@keliyxyz/uni-app-a2ui`
> 当前分发状态：已发布至 npm 公共注册表，最新版本 `@keliyxyz/uni-app-a2ui@0.1.2`；可通过 `npm install @keliyxyz/uni-app-a2ui` 安装。

## 1. 环境要求

- Node.js ≥ 18（本机验证环境 Node 24.11.0 / npm 11.6.1）。
- uni-app Vue 3 项目（本仓库 Demo 使用 `@dcloudio/*` `3.0.0-5030920261208003`、Vue `^3.4.21`、Vite `5.2.8`、TypeScript `^4.9.4`）。
- 如需运行小程序：微信开发者工具、支付宝小程序开发者工具（需登录/可用模拟器）。
- 本机 npm 缓存若出现 `EPERM`，统一指定可写缓存：`export npm_config_cache=/tmp/a2ui-npm-cache`（下同）。

## 2. 安装

### 2.1 发布后（推荐）

```bash
npm install @keliyxyz/uni-app-a2ui
```

### 2.2 本地 tarball（本轮已验证方式）

```bash
cd /Users/keli/Documents/a2ui/union-app-a2ui
npm pack --pack-destination /tmp/a2ui-pack
# 在你的 uni-app 项目中：
npm install /tmp/a2ui-pack/licat-uni-app-a2ui-0.1.0.tgz
```

本轮已在一个干净临时项目（仅复制 Demo 源码）中从 tarball 安装，安装目录为真实解包目录（非 symlink），随后 `npm run build:mp-weixin` 与 `npm run build:mp-alipay` 均成功，且递归节点自引用注册存在。

## 3. 配置 easycom

在 uni-app 项目的 `src/pages.json` 中配置：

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

要点：

- 使用通配 `^a2ui-(.*)`，让 `a2ui-surface`、`a2ui-node`、`a2ui-text` 等都能解析到包内 `components/a2ui-*/a2ui-*.vue`。
- 不要只映射 `a2ui-surface` / `a2ui-renderer`：`a2ui-node` 的模板中有递归 `<a2ui-node>`，编译器需要通过 easycom 识别它并写入构建产物 `usingComponents` 的自引用；否则运行时会静默丢失子树。
- 不要把 easycom 写成错误的 `components/a2ui-node/a2ui-node.vue` 之外的旧 `internal/` 路径（v0.1.0 已无 `internal/` 目录）。

## 4. 最小接入

### 4.1 页面模板

```html
<template>
  <view :style="pageStyle">
    <a2ui-surface :session="session" surface-id="showcase" :theme="activeTheme" />
  </view>
</template>

<script setup>
import { computed, onBeforeUnmount } from 'vue'
import { createA2uiSession, createTheme, themeToCssVars } from '@keliyxyz/uni-app-a2ui'

const session = createA2uiSession({ locale: 'zh-CN' }) // 组件内置文案支持 'zh-CN'（默认）/ 'en-US'
const activeTheme = createTheme('aurora')
const pageStyle = computed(() => themeToCssVars(activeTheme))

session.ingest([
  {
    version: '1.0',
    createSurface: {
      surfaceId: 'showcase',
      components: [
        { id: 'root', component: 'Column', children: ['card'] },
        { id: 'card', component: 'Card', child: 'body' },
        { id: 'body', component: 'Column', children: ['title', 'name'] },
        { id: 'title', component: 'Text', text: '# 你好，A2UI' },
        { id: 'name', component: 'TextField', label: '姓名', placeholder: '请输入', value: { '@path': '/profile/name' } }
      ],
      dataModel: { profile: { name: '' } }
    }
  }
])

onBeforeUnmount(() => session.dispose())
</script>
```

也可以使用多 surface 入口：

```html
<a2ui-renderer :session="session" :theme="activeTheme" />
```

### 4.2 处理出站 action 与回写

```js
const off = session.onOutbound((envelope, metadata) => {
  if (!envelope.action) return
  const { name, surfaceId, context } = envelope.action
  if (name === 'submit_booking') {
    session.ingest({
      version: '1.0',
      updateDataModel: {
        surfaceId,
        path: '/booking/status',
        value: `已为 ${context.name} 预留名额。`
      }
    })
  }
})
// 页面卸载：off(); session.dispose()
```

完整可运行例子见 Demo 的 [`demo-data.js`](../examples/demo-app/src/demo/demo-data.js) 与 [`mock-agent.js`](../examples/demo-app/src/demo/mock-agent.js)。

## 5. 运行 Demo

```bash
cd /Users/keli/Documents/a2ui/union-app-a2ui/examples/demo-app
export npm_config_cache=/tmp/a2ui-npm-cache
npm install

# 四个构建目标
npm run build:h5
npm run build:mp-weixin
npm run build:mp-alipay
npm run build:app
```

产物位置：

| 平台 | 命令 | 产物目录 |
| --- | --- | --- |
| H5 | `npm run build:h5` | `examples/demo-app/dist/build/h5` |
| 微信小程序 | `npm run build:mp-weixin` | `examples/demo-app/dist/build/mp-weixin` |
| 支付宝小程序 | `npm run build:mp-alipay` | `examples/demo-app/dist/build/mp-alipay` |
| App-Vue | `npm run build:app` | `examples/demo-app/dist/build/app`（用 HBuilderX 导入运行；真机待验证） |

### 5.1 H5 本地预览

```bash
cd examples/demo-app/dist/build/h5
python3 -m http.server 8765 --bind 127.0.0.1
# 浏览器打开 http://127.0.0.1:8765/#/
```

演示内容：

- 顶部 hero + 三套主题切换（云境蓝 / 松石青 / 曜石黑，Theme Tokens 实时生效）。
- `场景体验`：数据绑定问候语、指标 Card、模板 List 行程、Modal 预订、收藏按钮、action → mock Agent 回写通知。
- `组件画廊`：Markdown 排版、图标、本地封面插画、**媒体与分隔（Video 本地 MP4 + 海报 / AudioPlayer 本地 MP3 / Divider）**、全部 18 个 Basic Catalog 组件清单、TextField / ChoicePicker（chips + filterable）/ Slider / CheckBox、三种按钮。
- `表单校验`：姓名、邮箱（required + email）、体验方案、DateTimeInput、CheckBox 同意项；全部通过后提交按钮解锁；提交后 mock Agent 更新状态；重置表单恢复空值并重新禁用提交按钮。
- `真实大模型`：页面顶部提供 Prompt 输入与快捷提示，调用 OpenAI 兼容 `/chat/completions`（默认 `https://text.pollinations.ai/openai` / `openai-fast`，可用 `window.__A2UI_LLM_CONFIG__` 覆盖端点/模型/Key）生成 A2UI 消息并渲染到独立 `ai` surface；模型输出由 `src/demo/llm-agent.js` 归一化。

### 5.2 微信开发者工具

1. 打开微信开发者工具并登录。
2. 导入项目目录：`examples/demo-app/dist/build/mp-weixin`。
3. AppID 使用测试号 `touristappid`（或替换 `src/manifest.json` 中的 `mp-weixin.appid` 后重新构建）。
4. 确认编译成功，在模拟器/真机预览中走查 Demo。

> 本机现状：微信开发者工具 2.01.2510290 已通过模拟器真实运行时验收（248 个组件节点、三套主题、Tabs、Modal、List、表单校验/提交回写/重置；截图与结果见 [`13-verification-report.md`](13-verification-report.md) §4）。自动化方法：先用 `cli open --project ... --port 9420` 打开（按提示确认服务端口），再用 `cli auto --project ... --auto-port 9421 --trust-project` 开启自动化，最后运行 `WECHAT_AUTO_PORT=9421 SHOT_DIR=/tmp/a2ui-shots/wechat node scripts/verify-wechat.mjs`。脚本通过真实编译事件处理器驱动并截图；人工物理触摸与真机回归仍建议按清单补做。

### 5.3 支付宝小程序开发者工具

1. 打开支付宝小程序开发者工具并登录。
2. 导入项目目录：`examples/demo-app/dist/build/mp-alipay`。
3. `src/manifest.json` 中 `mp-alipay.appid` 已配置本地验收占位 `2021000000000000`（生成产物 `mini.project.json` 不再使用微信的 `touristappid`）；**发布或真机预览前请替换为有权限的支付宝小程序 AppID** 并重新构建。
4. 在模拟器预览并走查 Demo。

> 本机现状：支付宝开发者工具 3.11.0 已通过模拟器真实运行时验收（官方 `minicli simulator dom` 真实 tap/fill + 截图；三套主题、List、Modal、Tabs、TextField、ChoicePicker、CheckBox、提交回写、重置；详见 [`13-verification-report.md`](13-verification-report.md) §5）。启动较慢：`minicli project open --recreate` 后约 60s 才进入 `Project`，`simulator start` 后约 50s 才 `devServerState: DONE`，请勿在 20–30s 时提前杀掉 IDE。验收命令：`SHOT_DIR=/tmp/a2ui-shots/alipay node scripts/verify-alipay.mjs`。原生日期/时间 picker 与 Slider 拖动的自动化覆盖有限，建议真机人工复核。

## 6. 主题定制（速览）

```js
import { createTheme } from '@keliyxyz/uni-app-a2ui'

const theme = createTheme({
  color: { primary: '#0f766e', background: '#f1f7f4', surface: '#ffffff' },
  typography: { sizeMd: '28rpx', weightSemibold: '600' },
  radius: { lg: '32rpx', xl: '40rpx' },
  shadow: { card: '0 16rpx 44rpx rgba(16, 42, 42, 0.08)' }
})
```

```html
<a2ui-surface :session="session" surface-id="showcase" :theme="theme" />
```

- 也可传预设名 `'aurora' | 'jade' | 'midnight'`，或 `{ key: 'jade', overrides: {...} }`。
- 宿主页面要使用同一套 Token 时，绑定 `themeToCssVars(theme)` 到根节点 style，或引入 `theme/tokens.css` 后使用 `.a2ui-theme-*` 类。
- 完整 token 键与生成的 CSS 变量见 [`12-theme-tokens.md`](12-theme-tokens.md)。

## 7. 测试与打包检查

```bash
cd /Users/keli/Documents/a2ui/union-app-a2ui
node --test tests/*.test.mjs          # 32 个测试：core / functions / markdown / 产物图 / i18n / 异步协议 / 官方 schema 与 Catalog-aware / Demo LLM
npm run type-check                    # Demo 的 vue-tsc --noEmit 类型检查
npm pack --dry-run                    # 检查包内容
npm run docs:build                    # 构建 VitePress 双语文档站
```

当前测试覆盖：主题深合并与变量别名、JSON Pointer 防污染、formatString 嵌套/转义、模板作用域与 `@index`、输入写回与 `@checks`、action metadata、surface 生命周期与删除、14 个目录函数、Markdown 样式隔离、双端产物递归注册与 18 组件依赖图、zh-CN/en-US 文案字典完整性、`callAgentFunction` / `agentFunctionResponse` 异步 pending、超时、取消、迟到响应与 envelope 校验；以及基于官方 A2UI v1.0 schema（`schemas/upstream/`）的入站/出站 envelope、schema 级官方夹具校验，和 Demo 117 个组件通过官方 Basic Catalog 验证 schema。

端到端验收脚本（根包已包含 `puppeteer-core`、`miniprogram-automator` 作为 devDependencies，先在仓库根目录执行 `npm install`）：

- H5：`SHOT_DIR=/tmp/a2ui-shots/h5 node scripts/verify-h5.mjs`（先构建 H5、启动本地静态服务）。
- 微信：`WECHAT_AUTO_PORT=9421 SHOT_DIR=/tmp/a2ui-shots/wechat node scripts/verify-wechat.mjs`（先打开已登录的微信开发者工具并启用自动化端口）。
- 支付宝：`SHOT_DIR=/tmp/a2ui-shots/alipay node scripts/verify-alipay.mjs`（先打开支付宝项目并等待 `project status` 为 `Project`、模拟器运行；脚本开头会 `simulator restart`）。

## 8. 常见问题

| 现象 | 原因与处理 |
| --- | --- |
| 安装时 npm 报缓存 `EPERM` | 指定 `npm_config_cache=/tmp/a2ui-npm-cache`，避免使用不可写的旧缓存。 |
| Demo 的 Vite 配置报 `uni is not a function` | uni-app 项目根 `package.json` **不要**加 `"type": "module"`；Vite 配置需按官方模板在非 ESM 的 package 下加载。 |
| 小程序里只有卡片/标题，子组件不显示 | easycom 规则未覆盖 `a2ui-node` 或使用了旧 `components/internal/` 路径；请使用第 3 节的 `^a2ui-(.*)` 规则并重新构建。可在产物 `components/a2ui-node/a2ui-node.json` 的 `usingComponents` 中确认存在 `"a2ui-node": "./a2ui-node"`。 |
| 构建时 Rollup 找不到 `components/a2ui-node/a2ui-node.vue` | 旧版本源码路径；请确保包为最新 0.1.0 结构，或重新 `npm pack`/安装。 |
| 微信 CLI 报 `IDE service port disabled` | 需要先在开发者工具里开启服务端口（设置 → 安全设置），或按 CLI 交互提示确认；仅用于自动化验证，不影响手动导入构建产物。 |
| 支付宝开发者工具项目打开慢/暂时停在 Created | 首次打开与编译可耗时约 2 分钟；`project open` 命令超时退出后窗口仍会继续启动，持续用 `project status` 轮询到 `Project`，再 `simulator start` 并等 `devServerState: DONE`。若确实未登录，请在 IDE 中扫码登录。 |
| H5 中 `uni-input` 有内层白框 | 已通过组件内 `.a2ui-field-input .uni-input-wrapper` 等规则置透明；若宿主有全局样式覆盖，请检查选择器优先级。 |
| 模态框被弹到屏幕外/被裁剪 | Modal 使用页面内 `position: fixed` 底部弹层；宿主祖先不要设置 `transform`/`filter` 等会创建 containing block 的属性。 |
| 图标在低版本基础库显示字母占位 | 当前采用 CSS `mask-image` + SVG data URI，旧基础库不支持时回退为单字母；可升级基础库或使用 `svgPath`/扩展图标方案。 |
| 不想让 Demo 触发 uni 统计上报 | Demo 的 `src/manifest.json` 已设置 `"uniStatistics": { "enable": false }`，保持该设置可离线运行。 |

## 9. 当前未包含（v0.1.0）

- 异步 `agentFunctionResponse` / pending 状态恢复、完整 JSON Schema 严格校验、自定义 Catalog codegen。
- `uni_modules` / HBuilderX 插件市场发布包（待确认作者 ID 与插件 ID）。
- iOS/Android 真机与人工物理触摸验收；支付宝原生日期/时间 picker 与 Slider 拖动的人工操作复核（H5 与微信运行时已覆盖对应事件逻辑）。
- 远程媒体 URL 与宿主域名白名单配置示例（`Video`/`AudioPlayer` 逻辑已实现，Demo 未放远程媒体）。
