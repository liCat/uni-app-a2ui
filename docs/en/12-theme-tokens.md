# Theme Token System

English | [简体中文](../12-theme-tokens.md)

> Code: [`lib/theme.js`](../../lib/theme.js), [`theme/tokens.css`](../../theme/tokens.css), [`components/a2ui-surface/a2ui-surface.vue`](../../components/a2ui-surface/a2ui-surface.vue)
> Updated: 2026-12-23

## 1. Design Goals

1. **One token set drives all components**: colors, fonts, sizes, weights, radii, spacing, control sizes, shadows and motion come from `DEFAULT_THEME` plus partial overrides. Component CSS uses `var(--a2ui-*, fallback)` and does not hard-code brand colors.
2. **Agents cannot inject styles**: A2UI messages contain no arbitrary CSS. Components accept only protocol-defined enums (e.g. Button `variant`, semantic Text levels) and values generated from Theme Tokens.
3. **Predictable overrides**: `createTheme(partial)` deep-merges with defaults; unknown/empty values do not break defaults; three presets work out of the box.
4. **Host chrome matches components**: `themeToCssVars(theme)` can be bound to the host page root so custom heroes, backgrounds and buttons share the same tokens as the A2UI surface.
5. **Mini-program friendly**: component CSS variables include complete fallbacks; the theme object is also used in JS for components that need computed styles (Text Markdown, Slider, etc.), without relying on browser CSSOM.

## 2. Three Presets

| Preset key | Name | Primary | Background / surface | Text | Best for |
| --- | --- | --- | --- | --- | --- |
| `aurora` | Aurora (云境蓝, default) | `#2563eb` | `#f3f6fb` / `#ffffff` | `#0f172a` | General, professional, clear |
| `jade` | Jade (松石青) | `#0f766e` | `#f1f7f4` / `#ffffff` | `#102a2a` | Content, wellness, reading, calm |
| `midnight` | Midnight (曜石黑) | `#8aa7ff` | `#0a1120` / `#121c30` | `#f2f6ff` | Dark, immersive, focused |

Switching:

```js
import { createTheme } from '@keliyxyz/uni-app-a2ui'

createTheme('aurora')
createTheme('jade')
createTheme('midnight')
createTheme({ key: 'jade', overrides: { color: { primary: '#0b6b62' } } })
```

The demo theme panel demonstrates runtime switching: it changes both the page wrapper's `themeToCssVars` and `<a2ui-surface :theme>`, and writes the theme name back to data model `/ui/themeName`. It also offers Compact / Standard / Round radius presets and a "Copy CSS" button that copies all current theme CSS variables.

## 3. Token Reference (Defaults) and CSS Variables

### 3.1 Color

| Token key | Default | CSS variable |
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

> Presets: `jade` and `midnight` override most colors and shadows above; unspecified keys inherit defaults. `successSoft` is kept as a public token even though v0.1.0 component CSS does not reference it directly.

### 3.2 Typography

| Token key | Default | Canonical CSS variable | Component alias |
| --- | --- | --- | --- |
| `fontFamily` | `-apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Helvetica Neue", Arial, sans-serif` | `--a2ui-typography-font-family` | — |
| `monoFamily` | `"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace` | `--a2ui-typography-mono-family` | — |
| `sizeXs`–`sizeLg` | `22rpx` / `24rpx` / `28rpx` / `32rpx` | `--a2ui-typography-size-xs` … `-lg` | `--a2ui-font-size-xs` … `-lg` |
| `sizeXl` / `size2xl` / `size3xl` | `38rpx` / `46rpx` / `56rpx` | `--a2ui-typography-size-xl`, `--a2ui-typography-size2xl`, `--a2ui-typography-size3xl` | `--a2ui-font-size-xl`, `--a2ui-font-size-2xl`, `--a2ui-font-size-3xl` |
| `lineTight` / `lineNormal` / `lineRelaxed` | `1.22` / `1.55` / `1.75` | `--a2ui-typography-line-tight`, etc. | — |
| `weightRegular`–`weightBold` | `400` / `500` / `600` / `700` | `--a2ui-typography-weight-regular`, etc. | `--a2ui-font-weight-regular`, etc. |

> Component CSS actually consumes `--a2ui-font-size-*`, `--a2ui-font-weight-*`, `--a2ui-typography-font-family` and `--a2ui-typography-mono-family`. `themeToCssVars` emits both naming schemes, so overriding `typography.sizeMd` updates the aliases too; unit tests assert this.

### 3.3 Radius

| Token key | xs | sm | md | lg | xl | pill | full |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Default | `8rpx` | `14rpx` | `20rpx` | `28rpx` | `36rpx` | `999rpx` | `50%` |
| CSS variable | `--a2ui-radius-xs` | `--a2ui-radius-sm` | `--a2ui-radius-md` | `--a2ui-radius-lg` | `--a2ui-radius-xl` | `--a2ui-radius-pill` | `--a2ui-radius-full` |

### 3.4 Spacing

| Token key | xxs | xs | sm | md | lg | xl | xxl | section |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Default | `6rpx` | `10rpx` | `14rpx` | `20rpx` | `28rpx` | `36rpx` | `48rpx` | `64rpx` |
| CSS variable | `--a2ui-spacing-xxs` | `--a2ui-spacing-xs` | `--a2ui-spacing-sm` | `--a2ui-spacing-md` | `--a2ui-spacing-lg` | `--a2ui-spacing-xl` | `--a2ui-spacing-xxl` | `--a2ui-spacing-section` |

### 3.5 Size

| Token key | Default | CSS variable |
| --- | --- | --- |
| `controlSm` / `controlMd` / `controlLg` | `68rpx` / `88rpx` / `100rpx` | `--a2ui-size-control-sm` / `-md` / `-lg` |
| `tabBar` | `76rpx` | `--a2ui-size-tab-bar` |
| `avatar` | `72rpx` | `--a2ui-size-avatar` |
| `iconSm` / `iconMd` / `iconLg` | `32rpx` / `40rpx` / `52rpx` | `--a2ui-size-icon-sm` / `-md` / `-lg` |
| `hero` | `340rpx` | `--a2ui-size-hero` |

### 3.6 Shadow

| Token key | Default | CSS variable |
| --- | --- | --- |
| `card` | `0 16rpx 44rpx rgba(15, 23, 42, 0.07)` | `--a2ui-shadow-card` |
| `floating` | `0 24rpx 64rpx rgba(15, 23, 42, 0.14)` | `--a2ui-shadow-floating` |
| `button` | `0 12rpx 30rpx rgba(37, 99, 235, 0.24)` | `--a2ui-shadow-button` |
| `inset` | `inset 0 1rpx 0 rgba(255, 255, 255, 0.55)` | `--a2ui-shadow-inset` |

> Presets `jade` and `midnight` override appropriate `card`, `floating`, `button` and `inset` values to match their palettes.

### 3.7 Motion

| Token key | Default | CSS variable |
| --- | --- | --- |
| `fast` | `160ms` | `--a2ui-motion-fast` |
| `normal` | `240ms` | `--a2ui-motion-normal` |
| `easing` | `cubic-bezier(0.22, 1, 0.36, 1)` | `--a2ui-motion-easing` |

## 4. Usage

### 4.1 Pass to components

```html
<a2ui-surface :session="session" surface-id="showcase" :theme="theme" />
<a2ui-renderer :session="session" :theme="theme" />
```

`theme` may be:

- a preset string: `'aurora'` / `'jade'` / `'midnight'`;
- a partial token object: `createTheme({ color: { primary: '#ff5500' } })`;
- an existing complete theme: `createTheme('jade')`;
- `{ key: 'jade', overrides: {...} }`.

Internally it is normalized with `createTheme()`. `a2ui-surface` binds `themeToCssVars(resolvedTheme)` on its root and `provide`s the theme object to descendants (components receive both the JS theme and CSS variables).

### 4.2 Share tokens with host chrome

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

### 4.3 Static stylesheet

`theme/tokens.css` provides static variables for the three presets:

```css
/* H5/build tools can import this; mini programs can copy it into app.wxss/acss or bind themeToCssVars to style */
@import "@keliyxyz/uni-app-a2ui/theme/tokens.css";
```

It contains `:root, .a2ui-theme-aurora`, `.a2ui-theme-jade` and `.a2ui-theme-midnight`. If using those classes, add the matching class to the page root.

### 4.4 Full override example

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

> `withTheme(base, patch)` overlays a partial override on an existing theme and returns a new theme.

## 5. How the Demo Couples Theme and Data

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

- `pageStyle` updates the host page's CSS variables (background, hero text, theme panel, cards, etc.).
- `<a2ui-surface :theme="activeTheme">` updates all A2UI component CSS variables and JS-computed styles (Text Markdown, etc.).
- `updateDataModel` writes the theme name into the data model so the context card at the top of the A2UI surface shows the current theme—proving data binding and theme switching do not conflict.

## 6. Platform Caveats and Limits

- **CSS variables**: WeChat/Alipay WebView engines support CSS custom properties; all component declarations include fallbacks, so very old engines fall back to the default light values. If a host finds a base library that does not inherit variables, import `theme/tokens.css` or override variables directly in WXSS/ACSS.
- **Inline styles**: `a2ui-surface` passes `--a2ui-*` custom properties via `:style`. Avoid clearing the `style` attribute on outer `<a2ui-surface>` wrappers in host styling.
- **rpx units**: default tokens use `rpx` to match uni-app responsive units; H5 converts against a 750rpx baseline. Hosts using px can override tokens with px values, but do not mix unit baselines inside one token.
- **No Agent styles**: Theme is configured in host code only; unknown style fields in protocol messages are ignored. Do not let an Agent send CSS strings for "dynamic theming".
- **Tokens are separate from A2UI component properties**: for example, `Text` has no `color` prop; use semantic variants/theme instead of letting an Agent control colors.
- **Dark theme is not automatic**: v0.1.0 does not follow `prefers-color-scheme`; choose a preset/theme in host code. Hosts can read `uni.getSystemInfoSync().theme` and call `createTheme` to switch if desired.
- **`theme/tokens.css` is static**: custom overrides should use `createTheme` + `themeToCssVars`; the static file only contains the three presets.
- **Typography alias spelling**: for `size2xl` / `size3xl`, canonical variables are `--a2ui-typography-size2xl` / `size3xl`, while component aliases are `--a2ui-font-size-2xl` / `-3xl`. Do not add an extra hyphen to the canonical variables.
- **Verification boundary**: theme CSS variables and all three presets are verified in H5 E2E, the WeChat DevTools simulator and the Alipay simulator (page variables, surface data and component styles change together; see theme screenshots in [Verification Report](13-verification-report.md)). Real-device verification remains.

## 7. Adding a Custom Theme

1. Add a key (partial override) to `PRESET_THEMES` in `lib/theme.js`.
2. Update `theme/tokens.css` (currently generated from `createTheme` + `themeToCssVars`; see the file header) or add a generation script.
3. Add an option in the demo `themeOptions` if it should be shown.
4. Run `node --test tests/*.test.mjs` and rebuild H5/WeChat/Alipay.

For distribution of third-party themes, a future `scripts/build-theme-css.mjs` and a theme package format are recommended instead of editing built-in presets.
