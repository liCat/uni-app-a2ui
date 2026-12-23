# Theme Token 主题系统

[简体中文](12-theme-tokens.md) | [English](en/12-theme-tokens.md)

> 对应代码：[`lib/theme.js`](../lib/theme.js)、[`theme/tokens.css`](../theme/tokens.css)、[`components/a2ui-surface/a2ui-surface.vue`](../components/a2ui-surface/a2ui-surface.vue)  
> 更新日期：2026-12-23

## 1. 设计目标

1. **一套 Token 驱动全部组件**：颜色、字体、字号、字重、圆角、间距、控件尺寸、阴影、动效全部来自 `DEFAULT_THEME` 与部分覆盖；组件 CSS 使用 `var(--a2ui-*, 回退值)`，不写死品牌色。
2. **Agent 不可注入样式**：A2UI 消息不包含任意 CSS；组件只接受协议定义的枚举（如 Button 的 `variant`、Text 的语义层级）与主题 Token 生成的值。
3. **可预测的主题覆盖**：`createTheme(partial)` 做深度合并；未知/空值不破坏默认；三套预设开箱可用。
4. **宿主页面与组件一致**：`themeToCssVars(theme)` 可同时绑定到宿主页面根节点，让自定义 Hero、背景、按钮等与 A2UI surface 共用同一套 Token。
5. **小程序友好**：CSS 变量带完整默认回退；主题对象在 JS 侧同时也用于需要计算样式的组件（Text、Slider 等），不依赖浏览器 CSS 计算。

## 2. 三套预设

| 预设 key | 名称 | 主色 | 背景 / 卡片 | 文字 | 适用场景 |
| --- | --- | --- | --- | --- | --- |
| `aurora` | 云境蓝（默认） | `#2563eb` | `#f3f6fb` / `#ffffff` | `#0f172a` | 通用、专业、清透 |
| `jade` | 松石青 | `#0f766e` | `#f1f7f4` / `#ffffff` | `#102a2a` | 内容、康养、阅读、温和松弛 |
| `midnight` | 曜石黑 | `#8aa7ff` | `#0a1120` / `#121c30` | `#f2f6ff` | 深色、沉浸、专注 |

切换方式：

```js
import { createTheme } from '@keliyxyz/uni-app-a2ui'

createTheme('aurora')
createTheme('jade')
createTheme('midnight')
createTheme({ key: 'jade', overrides: { color: { primary: '#0b6b62' } } })
```

Demo 的顶栏主题面板演示了运行时切换：同时改变页面 wrapper 的 `themeToCssVars` 与 `<a2ui-surface :theme>`，并把主题名写回数据模型 `/ui/themeName`。面板还提供「紧凑 / 标准 / 圆润」圆角预设以及「复制 CSS」按钮，可一键复制当前主题的全部 CSS 变量。

## 3. Token 全表（默认值）与 CSS 变量

### 3.1 Color（颜色）

| Token 键 | 默认值 | CSS 变量 |
| --- | --- | --- |
| `primary` | `#2563eb` | `--a2ui-color-primary` |
| `primaryStrong` | `#1d4ed8` | `--a2ui-color-primary-strong` |
| `primarySoft` | `#eaf1ff` | `--a2ui-color-primary-soft` |
| `onPrimary` | `#ffffff` | `--a2ui-color-on-primary` |
| `background` | `#f3f6fb` | `--a2ui-color-background` |
| `surface` | `#ffffff` | `--a2ui-color-surface` |
| `surfaceMuted` | `#f8fafc` | `--a2ui-color-surface-muted` |
| `surfaceStrong` | `#eef2f7` | `--a2ui-color-surface-strong` |
| `text` | `#0f172a` | `--a2ui-color-text` |
| `textSecondary` | `#475569` | `--a2ui-color-text-secondary` |
| `textMuted` | `#94a3b8` | `--a2ui-color-text-muted` |
| `border` | `#e2e8f0` | `--a2ui-color-border` |
| `borderStrong` | `#cbd5e1` | `--a2ui-color-border-strong` |
| `success` | `#0f9f6e` | `--a2ui-color-success` |
| `successSoft` | `#e7f8f2` | `--a2ui-color-success-soft` |
| `warning` | `#d97706` | `--a2ui-color-warning` |
| `warningSoft` | `#fff7e8` | `--a2ui-color-warning-soft` |
| `danger` | `#dc2626` | `--a2ui-color-danger` |
| `dangerSoft` | `#fef2f2` | `--a2ui-color-danger-soft` |
| `overlay` | `rgba(15, 23, 42, 0.48)` | `--a2ui-color-overlay` |
| `shadow` | `rgba(15, 23, 42, 0.08)` | `--a2ui-color-shadow` |
| `shadowStrong` | `rgba(15, 23, 42, 0.16)` | `--a2ui-color-shadow-strong` |

> 预设说明：`jade` / `midnight` 覆盖了上表大部分颜色与阴影；未列出的键继承默认值。`successSoft` 虽未在 v0.1.0 组件 CSS 中直接使用，但保留为公共 Token。

### 3.2 Typography（字体与排版）

| Token 键 | 默认值 | CSS 变量（规范名） | 组件别名 |
| --- | --- | --- | --- |
| `fontFamily` | `-apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Helvetica Neue", Arial, sans-serif` | `--a2ui-typography-font-family` | — |
| `monoFamily` | `"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace` | `--a2ui-typography-mono-family` | — |
| `sizeXs`–`sizeLg` | `22rpx` / `24rpx` / `28rpx` / `32rpx` | `--a2ui-typography-size-xs` … `-lg` | `--a2ui-font-size-xs` … `-lg` |
| `sizeXl` / `size2xl` / `size3xl` | `38rpx` / `46rpx` / `56rpx` | `--a2ui-typography-size-xl`、`--a2ui-typography-size2xl`、`--a2ui-typography-size3xl` | `--a2ui-font-size-xl`、`--a2ui-font-size-2xl`、`--a2ui-font-size-3xl` |
| `lineTight` / `lineNormal` / `lineRelaxed` | `1.22` / `1.55` / `1.75` | `--a2ui-typography-line-tight` 等 | — |
| `weightRegular`–`weightBold` | `400` / `500` / `600` / `700` | `--a2ui-typography-weight-regular` 等 | `--a2ui-font-weight-regular` 等 |

> 组件 CSS 实际消费 `--a2ui-font-size-*`、`--a2ui-font-weight-*`、`--a2ui-typography-font-family`、`--a2ui-typography-mono-family`。`themeToCssVars` 生成两种命名，因此覆盖 `typography.sizeMd` 等会同时更新别名，单测已断言。

### 3.3 Radius（圆角）

| Token 键 | xs | sm | md | lg | xl | pill | full |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 默认值 | `8rpx` | `14rpx` | `20rpx` | `28rpx` | `36rpx` | `999rpx` | `50%` |
| CSS 变量 | `--a2ui-radius-xs` | `--a2ui-radius-sm` | `--a2ui-radius-md` | `--a2ui-radius-lg` | `--a2ui-radius-xl` | `--a2ui-radius-pill` | `--a2ui-radius-full` |

### 3.4 Spacing（间距）

| Token 键 | xxs | xs | sm | md | lg | xl | xxl | section |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 默认值 | `6rpx` | `10rpx` | `14rpx` | `20rpx` | `28rpx` | `36rpx` | `48rpx` | `64rpx` |
| CSS 变量 | `--a2ui-spacing-xxs` | `--a2ui-spacing-xs` | `--a2ui-spacing-sm` | `--a2ui-spacing-md` | `--a2ui-spacing-lg` | `--a2ui-spacing-xl` | `--a2ui-spacing-xxl` | `--a2ui-spacing-section` |

### 3.5 Size（控件与媒体尺寸）

| Token 键 | 默认值 | CSS 变量 |
| --- | --- | --- |
| `controlSm` / `controlMd` / `controlLg` | `68rpx` / `88rpx` / `100rpx` | `--a2ui-size-control-sm` / `-md` / `-lg` |
| `tabBar` | `76rpx` | `--a2ui-size-tab-bar` |
| `avatar` | `72rpx` | `--a2ui-size-avatar` |
| `iconSm` / `iconMd` / `iconLg` | `32rpx` / `40rpx` / `52rpx` | `--a2ui-size-icon-sm` / `-md` / `-lg` |
| `hero` | `340rpx` | `--a2ui-size-hero` |

### 3.6 Shadow（阴影）

| Token 键 | 默认值 | CSS 变量 |
| --- | --- | --- |
| `card` | `0 16rpx 44rpx rgba(15, 23, 42, 0.07)` | `--a2ui-shadow-card` |
| `floating` | `0 24rpx 64rpx rgba(15, 23, 42, 0.14)` | `--a2ui-shadow-floating` |
| `button` | `0 12rpx 30rpx rgba(37, 99, 235, 0.24)` | `--a2ui-shadow-button` |
| `inset` | `inset 0 1rpx 0 rgba(255, 255, 255, 0.55)` | `--a2ui-shadow-inset` |

> 预设 `jade` / `midnight` 会覆盖 `card`、`floating`、`button`、`inset` 中的适当项，以匹配各自色板。

### 3.7 Motion（动效）

| Token 键 | 默认值 | CSS 变量 |
| --- | --- | --- |
| `fast` | `160ms` | `--a2ui-motion-fast` |
| `normal` | `240ms` | `--a2ui-motion-normal` |
| `easing` | `cubic-bezier(0.22, 1, 0.36, 1)` | `--a2ui-motion-easing` |

## 4. 使用方式

### 4.1 传入组件

```html
<a2ui-surface :session="session" surface-id="showcase" :theme="theme" />
<a2ui-renderer :session="session" :theme="theme" />
```

`theme` 可以是：

- 预设名字符串：`'aurora'` / `'jade'` / `'midnight'`；
- 部分 Token 对象：`createTheme({ color: { primary: '#ff5500' } })`；
- 已有完整主题对象：`createTheme('jade')`；
- `{ key: 'jade', overrides: {...} }`。

内部会统一 `createTheme()`；`a2ui-surface` 将 `themeToCssVars(resolvedTheme)` 绑定到根节点，并通过 Vue `provide` 把主题对象传给子树（组件同时拿到 JS 主题与 CSS 变量）。

### 4.2 宿主页面共用 Token

```js
import { computed } from 'vue'
import { createTheme, themeToCssVars } from '@keliyxyz/uni-app-a2ui'

const theme = createTheme({
  color: { primary: '#0f766e', background: '#f1f7f4', surface: '#ffffff' }
})
const pageStyle = computed(() => themeToCssVars(theme))
```

```html
<view class="page" :style="pageStyle">
  <view class="custom-header">...</view>
  <a2ui-surface :session="session" surface-id="showcase" :theme="theme" />
</view>
```

```css
.custom-header {
  background: var(--a2ui-color-surface);
  color: var(--a2ui-color-text);
  border-bottom: 1rpx solid var(--a2ui-color-border);
  border-radius: var(--a2ui-radius-lg);
  box-shadow: var(--a2ui-shadow-card);
}
```

### 4.3 静态样式表

`theme/tokens.css` 提供三套预设的静态变量：

```css
/* H5 / 构建工具可导入；小程序可复制到 app.wxss/acss 或使用 themeToCssVars 绑定 style */
@import "@keliyxyz/uni-app-a2ui/theme/tokens.css";
```

文件中包含 `:root, .a2ui-theme-aurora`、`.a2ui-theme-jade`、`.a2ui-theme-midnight`。若宿主使用该类名，请确保在页面根节点添加对应 class。

### 4.4 完整覆盖示例

```js
const brand = createTheme({
  color: {
    primary: '#7c3aed',
    primaryStrong: '#6d28d9',
    primarySoft: '#f1ebff',
    onPrimary: '#ffffff',
    background: '#f8f7fc',
    surface: '#ffffff',
    surfaceMuted: '#fbfaff',
    surfaceStrong: '#f0edf8',
    text: '#1c1630',
    textSecondary: '#5b5470',
    textMuted: '#9891ab',
    border: '#e7e3f1',
    borderStrong: '#d4cde4',
    success: '#0f9f6e',
    warning: '#d97706',
    danger: '#dc2626',
    overlay: 'rgba(22, 16, 40, 0.5)',
    shadow: 'rgba(60, 40, 120, 0.08)'
  },
  typography: { sizeMd: '30rpx', weightSemibold: '600' },
  radius: { md: '22rpx', lg: '32rpx', xl: '40rpx' },
  spacing: { lg: '30rpx', xl: '40rpx' },
  shadow: { card: '0 16rpx 44rpx rgba(60, 40, 120, 0.08)' }
})
```

> `withTheme(base, patch)` 可在已有主题上叠加部分覆盖并返回新主题。

## 5. 主题在 Demo 中的双重联动

```js
const activeTheme = computed(() => createTheme(themeKey.value))
const pageStyle = computed(() => themeToCssVars(activeTheme.value))

function changeTheme(key) {
  themeKey.value = key
  session.ingest({
    version: '1.0',
    updateDataModel: {
      surfaceId: 'showcase',
      path: '/ui/themeName',
      value: themeOptions.find((t) => t.key === key).name
    }
  })
}
```

- `pageStyle` 改变宿主页面的 CSS 变量（背景、Hero 文字、主题面板、卡片等）。
- `<a2ui-surface :theme="activeTheme">` 改变所有 A2UI 组件的 CSS 变量和 JS 计算样式（Text Markdown 等）。
- `updateDataModel` 把主题名写入数据模型，使 A2UI surface 顶部 context 卡同步显示当前主题——验证数据绑定与主题切换互不冲突。

## 6. 平台注意事项与限制

- **CSS 变量**：微信/支付宝 WebView 内核支持 CSS 自定义属性；所有组件声明均带回退值，极端旧内核会退回默认浅色值。若宿主发现某低版本不支持主题变量，可先引入静态 `theme/tokens.css` 或在 WXSS/ACSS 中直接覆盖变量。
- **内联样式**：`a2ui-surface` 通过 `:style` 传递 `--a2ui-*` 自定义属性；如果宿主对 `<a2ui-surface>` 外层样式有覆盖，避免把 `style` 属性清空。
- **rpx 单位**：默认 Token 使用 `rpx`，与 uni-app 的响应式单位一致；H5 会按 750rpx 基准转换。宿主若用 px 体系，可覆盖对应 Token 为 px 值（同一 Token 内不要混用不同基准）。
- **不允许 Agent 传入样式**：Theme 只在宿主侧代码中配置；协议消息中的未知样式字段会被忽略。不要为了“动态主题”让 Agent 下发 CSS 字符串。
- **Theme Token 与 A2UI 组件属性分离**：例如 `Text` 没有 `color` 属性；需要强调请使用语义/主题，不应由 Agent 控制颜色。宿主可扩展自己的受控枚举并在主题中映射。
- **暗色主题非自动检测**：当前不跟随系统 `prefers-color-scheme`，由宿主显式选择预设或自定义主题；如需自动跟随，可读取 `uni.getSystemInfoSync().theme` 后调用 `createTheme` 切换。
- **`theme/tokens.css` 是静态预设**：自定义覆盖用 `createTheme` + `themeToCssVars` 更完整；静态文件仅含三套预设。
- **Typography 别名**：自定义 `typography.size2xl` / `size3xl` 时，规范变量为 `--a2ui-typography-size2xl` / `size3xl`，组件别名仍是 `--a2ui-font-size-2xl` / `3xl`；直接使用规范变量时不要写错连字符。
- **验证边界**：主题系统的 CSS 变量与三套预设已在 H5 E2E、**微信开发者工具模拟器**与**支付宝小程序模拟器**真实运行时验证（三套主题切换后页面变量、surface 数据与组件样式同步变化，见微信/支付宝主题截图）；真机与人工触摸仍待补（见 [`13-verification-report.md`](13-verification-report.md)）。

## 7. 如何新增自定义主题

1. 在 `lib/theme.js` 的 `PRESET_THEMES` 增加一个 key（部分覆盖即可）；
2. 运行 `node scripts/...` 无内置生成脚本时，手动更新 `theme/tokens.css`（该文件当前由 `createTheme` + `themeToCssVars` 生成，可参照文件头注释）；
3. 在 Demo `themeOptions` 中增加一个选项（如需展示）；
4. 运行 `node --test tests/*.test.mjs`，并重新构建 H5/微信/支付宝。

若要长期分发第三方主题，建议下一步提供 `scripts/build-theme-css.mjs` 并支持主题包格式，而不仅修改内置预设。
