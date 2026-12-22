<script setup>
import { computed } from 'vue'
import { ICON_BODIES, buildIconDataUri } from '../../lib/icons.js'

const props = defineProps({
  name: { type: [String, Object], default: '' },
  size: { type: [String, Number], default: '' },
  color: { type: String, default: '' },
  a11y: { type: Object, default: () => ({}) }
})

const allowedColorTokens = new Set(['primary', 'text', 'textSecondary', 'success', 'warning', 'danger', 'muted', 'onPrimary'])

const iconBody = computed(() => {
  if (props.name && typeof props.name === 'object') {
    const svgPath = props.name.svgPath
    if (typeof svgPath === 'string' && svgPath.length <= 8000 && /^[0-9A-Za-z\s,.\-+#%()]+$/.test(svgPath)) {
      return `<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${svgPath}"/>`
    }
    return ''
  }
  return ICON_BODIES[props.name] || ''
})

const resolvedSize = computed(() => {
  if (props.size === '' || props.size === null || props.size === undefined) return 'var(--a2ui-size-icon-md, 40rpx)'
  if (typeof props.size === 'number') return `${props.size}rpx`
  return /^\d+(\.\d+)?$/.test(String(props.size)) ? `${props.size}rpx` : String(props.size)
})

const resolvedColor = computed(() => {
  const key = props.color || (props.name && typeof props.name === 'object' ? props.name.color : '') || 'primary'
  if (allowedColorTokens.has(key)) {
    if (key === 'muted') return 'var(--a2ui-color-text-muted, #94a3b8)'
    if (key === 'onPrimary') return 'var(--a2ui-color-on-primary, #ffffff)'
    const cssKey = key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)
    return `var(--a2ui-color-${cssKey}, var(--a2ui-color-primary, #2563eb))`
  }
  if (String(key).startsWith('var(--a2ui-')) return String(key)
  return 'var(--a2ui-color-primary, #2563eb)'
})

const iconStyle = computed(() => {
  const size = resolvedSize.value
  const base = `width:${size};height:${size};`
  const body = iconBody.value
  if (!body) return base
  const uri = buildIconDataUri(body)
  // A plain CSS string keeps vendor-prefixed mask properties intact after
  // uni-app compiles inline style objects for WeChat/Alipay (where
  // `WebkitMaskImage` would otherwise become the invalid `webkit-mask-image`).
  return (
    `${base}background-color:${resolvedColor.value};` +
    `-webkit-mask-image:url("${uri}");mask-image:url("${uri}");` +
    '-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;' +
    '-webkit-mask-position:center;mask-position:center;' +
    '-webkit-mask-size:contain;mask-size:contain;'
  )
})

const hasIcon = computed(() => Boolean(iconBody.value))
const fallbackGlyph = computed(() => {
  if (typeof props.name === 'string' && props.name) return props.name.slice(0, 1).toUpperCase()
  return '•'
})
const ariaLabel = computed(() => (props.a11y && props.a11y.label ? props.a11y.label : undefined))
const ariaHidden = computed(() => (props.a11y && props.a11y.hidden ? 'true' : ariaLabel.value ? undefined : 'true'))
</script>

<template>
  <view class="a2ui-icon-wrap" aria-hidden="false">
    <view
      v-if="hasIcon"
      class="a2ui-icon"
      :style="iconStyle"
      role="img"
      :aria-label="ariaLabel"
      :aria-hidden="ariaHidden"
    />
    <text
      v-else
      class="a2ui-icon-fallback"
      :style="{ width: resolvedSize, height: resolvedSize, lineHeight: resolvedSize, fontSize: 'calc(' + resolvedSize + ' * 0.48)', color: resolvedColor }"
      :aria-label="ariaLabel"
      :aria-hidden="ariaHidden"
    >{{ fallbackGlyph }}</text>
  </view>
</template>

<style scoped>
.a2ui-icon-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  vertical-align: middle;
}
.a2ui-icon {
  display: block;
  flex-shrink: 0;
}
.a2ui-icon-fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--a2ui-typography-weight-semibold, 600);
  border-radius: var(--a2ui-radius-full, 50%);
  background: var(--a2ui-color-primary-soft, #eaf1ff);
}
</style>
