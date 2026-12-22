<script setup>
import { computed, inject } from 'vue'
import { DEFAULT_MESSAGES } from '../../lib/i18n.js'

const props = defineProps({
  session: { type: Object, required: true },
  surfaceId: { type: String, required: true },
  componentId: { type: String, default: '' },
  valuePath: { type: String, default: null },
  label: { type: String, default: '' },
  value: { type: [Boolean, String, Number], default: false },
  errors: { type: Array, default: () => [] },
  a11y: { type: Object, default: () => ({}) }
})
const messages = inject('a2uiMessages', DEFAULT_MESSAGES)
const checked = computed(() => {
  if (typeof props.value === 'boolean') return props.value
  if (typeof props.value === 'string') return props.value.toLowerCase() === 'true'
  return Boolean(props.value)
})
const errorMessage = computed(() => (props.errors && props.errors.length ? props.errors[0].message : ''))
const ariaLabel = computed(() => (props.a11y && props.a11y.label) || props.label || messages.checkboxAria)

function toggle() {
  if (!props.valuePath) return
  props.session.writeValue(props.surfaceId, props.valuePath, !checked.value)
}
</script>

<template>
  <view class="a2ui-check" :class="{ 'has-error': Boolean(errorMessage) }">
    <view
      class="a2ui-check-row"
      role="checkbox"
      :aria-checked="checked ? 'true' : 'false'"
      :aria-label="ariaLabel"
      @tap="toggle"
    >
      <view class="a2ui-check-box" :class="{ 'is-checked': checked }">
        <text v-if="checked" class="a2ui-check-mark">✓</text>
      </view>
      <text class="a2ui-check-label">{{ label }}</text>
    </view>
    <text v-if="errorMessage" class="a2ui-check-error">{{ errorMessage }}</text>
  </view>
</template>

<style scoped>
.a2ui-check {
  display: block;
  width: 100%;
}
.a2ui-check-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  padding: 6rpx 0;
}
.a2ui-check-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40rpx;
  height: 40rpx;
  margin-top: 2rpx;
  margin-right: 18rpx;
  border: 2rpx solid var(--a2ui-color-border-strong, #cbd5e1);
  border-radius: 10rpx;
  background: var(--a2ui-color-surface, #ffffff);
  box-sizing: border-box;
  flex-shrink: 0;
  transition: background var(--a2ui-motion-fast, 160ms) ease, border-color var(--a2ui-motion-fast, 160ms) ease;
}
.a2ui-check-box.is-checked {
  background: var(--a2ui-color-primary, #2563eb);
  border-color: var(--a2ui-color-primary, #2563eb);
}
.a2ui-check-mark {
  font-size: 26rpx;
  font-weight: 700;
  line-height: 1;
  color: var(--a2ui-color-on-primary, #ffffff);
}
.a2ui-check-label {
  flex: 1;
  font-size: var(--a2ui-font-size-md, 28rpx);
  line-height: 1.55;
  color: var(--a2ui-color-text, #0f172a);
}
.a2ui-check.has-error .a2ui-check-box {
  border-color: var(--a2ui-color-danger, #dc2626);
}
.a2ui-check-error {
  display: block;
  margin-left: 58rpx;
  margin-top: 4rpx;
  font-size: var(--a2ui-font-size-xs, 22rpx);
  color: var(--a2ui-color-danger, #dc2626);
}
</style>
