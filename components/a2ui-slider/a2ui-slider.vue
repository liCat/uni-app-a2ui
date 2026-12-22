<script setup>
import { computed, inject, ref } from 'vue'
import { createTheme } from '../../lib/theme.js'
import { DEFAULT_MESSAGES } from '../../lib/i18n.js'

const props = defineProps({
  session: { type: Object, required: true },
  surfaceId: { type: String, required: true },
  componentId: { type: String, default: '' },
  valuePath: { type: String, default: null },
  label: { type: String, default: '' },
  value: { type: [Number, String], default: 0 },
  min: { type: [Number, String], default: 0 },
  max: { type: [Number, String], default: 100 },
  steps: { type: [Number, String], default: null },
  errors: { type: Array, default: () => [] },
  a11y: { type: Object, default: () => ({}) }
})

const themeRef = inject('a2uiTheme', null)
const messages = inject('a2uiMessages', DEFAULT_MESSAGES)
const theme = computed(() => (themeRef && themeRef.value ? themeRef.value : createTheme()))
const draggingValue = ref(null)
const minValue = computed(() => (Number.isFinite(Number(props.min)) ? Number(props.min) : 0))
const maxValue = computed(() => {
  const num = Number(props.max)
  return Number.isFinite(num) && num > minValue.value ? num : minValue.value + 100
})
const stepValue = computed(() => {
  const steps = Number(props.steps)
  if (Number.isFinite(steps) && steps >= 1) {
    const span = maxValue.value - minValue.value
    return span / Math.floor(steps)
  }
  return 1
})
const modelValue = computed(() => {
  const raw = Number(props.value)
  const base = Number.isFinite(raw) ? raw : minValue.value
  return Math.min(maxValue.value, Math.max(minValue.value, base))
})
const displayValue = computed(() => (draggingValue.value === null ? modelValue.value : draggingValue.value))
const formattedValue = computed(() => {
  const val = displayValue.value
  return Number.isInteger(val) ? String(val) : String(Math.round(val * 100) / 100)
})
const errorMessage = computed(() => (props.errors && props.errors.length ? props.errors[0].message : ''))
const ariaLabel = computed(() => (props.a11y && props.a11y.label) || props.label || messages.sliderAria)

function onChange(event) {
  const value = event && event.detail ? Number(event.detail.value) : Number(event)
  draggingValue.value = null
  if (!props.valuePath || !Number.isFinite(value)) return
  props.session.writeValue(props.surfaceId, props.valuePath, value)
}
function onChanging(event) {
  const value = event && event.detail ? Number(event.detail.value) : NaN
  if (Number.isFinite(value)) draggingValue.value = value
}
</script>

<template>
  <view class="a2ui-slider">
    <view v-if="label || a11y.label" class="a2ui-slider-head">
      <text class="a2ui-slider-label">{{ label }}</text>
      <text class="a2ui-slider-value">{{ formattedValue }}</text>
    </view>
    <slider
      class="a2ui-slider-control"
      :value="displayValue"
      :min="minValue"
      :max="maxValue"
      :step="stepValue"
      :activeColor="theme.color.primary"
      :backgroundColor="theme.color.border"
      :blockColor="theme.color.surface"
      block-size="22"
      :aria-label="ariaLabel"
      @changing="onChanging"
      @change="onChange"
    />
    <view class="a2ui-slider-scale">
      <text class="a2ui-slider-scale-text">{{ minValue }}</text>
      <text class="a2ui-slider-scale-text">{{ maxValue }}</text>
    </view>
    <text v-if="errorMessage" class="a2ui-slider-error">{{ errorMessage }}</text>
  </view>
</template>

<style scoped>
.a2ui-slider {
  display: block;
  width: 100%;
}
.a2ui-slider-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6rpx;
}
.a2ui-slider-label {
  font-size: var(--a2ui-font-size-sm, 24rpx);
  font-weight: var(--a2ui-font-weight-medium, 500);
  color: var(--a2ui-color-text-secondary, #475569);
}
.a2ui-slider-value {
  min-width: 72rpx;
  padding: 4rpx 16rpx;
  text-align: center;
  font-size: var(--a2ui-font-size-sm, 24rpx);
  font-weight: var(--a2ui-font-weight-semibold, 600);
  color: var(--a2ui-color-primary, #2563eb);
  background: var(--a2ui-color-primary-soft, #eaf1ff);
  border-radius: var(--a2ui-radius-pill, 999rpx);
}
.a2ui-slider-control {
  display: block;
  width: 100%;
  margin: 0 4rpx;
}
.a2ui-slider-scale {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  padding: 0 8rpx;
  margin-top: -4rpx;
}
.a2ui-slider-scale-text {
  font-size: var(--a2ui-font-size-xs, 22rpx);
  color: var(--a2ui-color-text-muted, #94a3b8);
}
.a2ui-slider-error {
  display: block;
  margin-top: 8rpx;
  font-size: var(--a2ui-font-size-xs, 22rpx);
  color: var(--a2ui-color-danger, #dc2626);
}
</style>
