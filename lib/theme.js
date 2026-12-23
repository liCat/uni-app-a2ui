/**
 * Theme tokens for @keliyxyz/uni-app-a2ui.
 *
 * Every visual value used by the component library is derived from these tokens.
 * Hosts can pass a partial theme to <a2ui-surface :theme="..."> / <a2ui-renderer>
 * or call createTheme() directly. Components never accept arbitrary CSS from an
 * A2UI agent message.
 */

export const DEFAULT_THEME = {
  color: {
    primary: '#2563eb',
    primaryStrong: '#1d4ed8',
    primarySoft: '#eaf1ff',
    onPrimary: '#ffffff',
    background: '#f3f6fb',
    surface: '#ffffff',
    surfaceMuted: '#f8fafc',
    surfaceStrong: '#eef2f7',
    text: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#94a3b8',
    border: '#e2e8f0',
    borderStrong: '#cbd5e1',
    success: '#0f9f6e',
    successSoft: '#e7f8f2',
    warning: '#d97706',
    warningSoft: '#fff7e8',
    danger: '#dc2626',
    dangerSoft: '#fef2f2',
    overlay: 'rgba(15, 23, 42, 0.48)',
    shadow: 'rgba(15, 23, 42, 0.08)',
    shadowStrong: 'rgba(15, 23, 42, 0.16)'
  },
  typography: {
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Helvetica Neue", Arial, sans-serif',
    monoFamily: '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace',
    sizeXs: '22rpx',
    sizeSm: '24rpx',
    sizeMd: '28rpx',
    sizeLg: '32rpx',
    sizeXl: '38rpx',
    size2xl: '46rpx',
    size3xl: '56rpx',
    lineTight: '1.22',
    lineNormal: '1.55',
    lineRelaxed: '1.75',
    weightRegular: '400',
    weightMedium: '500',
    weightSemibold: '600',
    weightBold: '700'
  },
  radius: {
    xs: '8rpx',
    sm: '14rpx',
    md: '20rpx',
    lg: '28rpx',
    xl: '36rpx',
    pill: '999rpx',
    full: '50%'
  },
  spacing: {
    xxs: '6rpx',
    xs: '10rpx',
    sm: '14rpx',
    md: '20rpx',
    lg: '28rpx',
    xl: '36rpx',
    xxl: '48rpx',
    section: '64rpx'
  },
  size: {
    controlSm: '68rpx',
    controlMd: '88rpx',
    controlLg: '100rpx',
    tabBar: '76rpx',
    avatar: '72rpx',
    iconSm: '32rpx',
    iconMd: '40rpx',
    iconLg: '52rpx',
    hero: '340rpx'
  },
  shadow: {
    card: '0 16rpx 44rpx rgba(15, 23, 42, 0.07)',
    floating: '0 24rpx 64rpx rgba(15, 23, 42, 0.14)',
    button: '0 12rpx 30rpx rgba(37, 99, 235, 0.24)',
    inset: 'inset 0 1rpx 0 rgba(255, 255, 255, 0.55)'
  },
  motion: {
    fast: '160ms',
    normal: '240ms',
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
  }
}

export const PRESET_THEMES = {
  aurora: {},
  jade: {
    color: {
      primary: '#0f766e',
      primaryStrong: '#115e59',
      primarySoft: '#e3f5f1',
      onPrimary: '#ffffff',
      background: '#f1f7f4',
      surface: '#ffffff',
      surfaceMuted: '#f5faf8',
      surfaceStrong: '#e8f2ee',
      text: '#102a2a',
      textSecondary: '#456361',
      textMuted: '#8aa5a0',
      border: '#dceae5',
      borderStrong: '#bfd6cf',
      success: '#0f9f6e',
      successSoft: '#e6f8f0',
      warning: '#b7791f',
      warningSoft: '#fff8e7',
      danger: '#d14343',
      dangerSoft: '#fdf0f0',
      shadow: 'rgba(16, 42, 42, 0.08)',
      shadowStrong: 'rgba(16, 42, 42, 0.16)'
    },
    shadow: {
      card: '0 16rpx 44rpx rgba(16, 42, 42, 0.07)',
      floating: '0 24rpx 64rpx rgba(16, 42, 42, 0.14)',
      button: '0 12rpx 30rpx rgba(15, 118, 110, 0.24)'
    }
  },
  midnight: {
    color: {
      primary: '#8aa7ff',
      primaryStrong: '#6f8fff',
      primarySoft: '#1c2a4b',
      onPrimary: '#0a1020',
      background: '#0a1120',
      surface: '#121c30',
      surfaceMuted: '#162238',
      surfaceStrong: '#1e2d48',
      text: '#f2f6ff',
      textSecondary: '#b8c4dc',
      textMuted: '#7d8caa',
      border: '#243451',
      borderStrong: '#34486b',
      success: '#57d6a4',
      successSoft: '#13372f',
      warning: '#f0b35a',
      warningSoft: '#3a2d1c',
      danger: '#ff7b7b',
      dangerSoft: '#3d2028',
      overlay: 'rgba(2, 6, 18, 0.68)',
      shadow: 'rgba(0, 0, 0, 0.22)',
      shadowStrong: 'rgba(0, 0, 0, 0.4)'
    },
    shadow: {
      card: '0 18rpx 48rpx rgba(0, 0, 0, 0.24)',
      floating: '0 28rpx 70rpx rgba(0, 0, 0, 0.42)',
      button: '0 12rpx 32rpx rgba(111, 143, 255, 0.22)',
      inset: 'inset 0 1rpx 0 rgba(255, 255, 255, 0.06)'
    }
  }
}

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]'
}

export function deepMerge(base, patch) {
  if (!isPlainObject(base) || !isPlainObject(patch)) {
    return patch === undefined ? base : patch
  }
  const result = { ...base }
  Object.keys(patch).forEach((key) => {
    const next = patch[key]
    if (next === undefined) return
    result[key] = isPlainObject(next) && isPlainObject(base[key]) ? deepMerge(base[key], next) : next
  })
  return result
}

/**
 * Accepts a preset name, a partial tokens object or a complete theme.
 */
export function createTheme(input = {}) {
  if (input && input.__a2uiTheme) return input
  let patch = input
  if (typeof input === 'string') {
    patch = PRESET_THEMES[input] || {}
  } else if (input && typeof input.key === 'string') {
    patch = deepMerge(PRESET_THEMES[input.key] || {}, input.overrides || {})
  }
  if (input && input.tokens && isPlainObject(input.tokens)) {
    patch = deepMerge(patch || {}, input.tokens)
  }
  const theme = deepMerge(DEFAULT_THEME, patch || {})
  Object.defineProperty(theme, '__a2uiTheme', { value: true, enumerable: false })
  return theme
}

function toKebab(value) {
  return String(value).replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)
}

/**
 * Flattens nested theme tokens into CSS custom properties.
 * Example: theme.color.primary -> --a2ui-color-primary
 */
export function themeToCssVars(input = {}) {
  const theme = createTheme(input)
  const vars = {}
  const walk = (value, path) => {
    if (isPlainObject(value)) {
      Object.keys(value).forEach((key) => walk(value[key], path.concat(toKebab(key))))
      return
    }
    if (value === undefined || value === null) return
    vars[`--a2ui-${path.join('-')}`] = String(value)
  }
  walk(theme, [])
  // Friendly aliases used by component CSS and host applications.
  Object.keys(theme.typography || {}).forEach((key) => {
    const suffix = toKebab(key.replace(/^(size|weight)/, '')).replace(/^-/, '')
    if (key.startsWith('size')) {
      vars[`--a2ui-font-size-${suffix}`] = String(theme.typography[key])
    } else if (key.startsWith('weight')) {
      vars[`--a2ui-font-weight-${suffix}`] = String(theme.typography[key])
    }
  })
  return vars
}

export function themeToStyle(input = {}) {
  return themeToCssVars(input)
}

export function withTheme(input, patch) {
  return createTheme(deepMerge(createTheme(input), patch || {}))
}
