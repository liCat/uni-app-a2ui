<script setup>
import { computed } from 'vue'
import A2uiIcon from '../a2ui-icon/a2ui-icon.vue'

const props = defineProps({
  childId: { type: String, default: null },
  label: { type: String, default: '' },
  iconName: { type: [String, Object], default: null },
  variant: { type: String, default: 'default' },
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  componentId: { type: String, default: '' },
  a11y: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['action'])

const variantClass = computed(() => `a2ui-button--${props.variant || 'default'}`)
const isBlocked = computed(() => props.disabled || props.loading)
const ariaLabel = computed(() => (props.a11y && props.a11y.label ? props.a11y.label : props.label || undefined))
const iconColor = computed(() => (props.variant === 'primary' ? 'onPrimary' : 'primary'))
const hoverClass = computed(() => (isBlocked.value ? 'none' : 'a2ui-button--pressed'))

function onTap() {
  if (isBlocked.value) return
  emit('action')
}
</script>

<template>
  <view
    class="a2ui-button"
    :class="[variantClass, { 'is-disabled': isBlocked }]"
    :hover-class="hoverClass"
    hover-stay-time="80"
    role="button"
    :aria-label="ariaLabel"
    :aria-disabled="isBlocked ? 'true' : 'false'"
    @tap="onTap"
  >
    <view v-if="loading" class="a2ui-button-spinner" />
    <a2ui-icon v-else-if="iconName" :name="iconName" size="34rpx" :color="iconColor" />
    <text v-if="label" class="a2ui-button-label">{{ label }}</text>
    <slot v-else-if="!iconName && !loading" />
  </view>
</template>

<style scoped>
.a2ui-button {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: var(--a2ui-size-control-md, 88rpx);
  padding: 0 var(--a2ui-spacing-lg, 28rpx);
  border-radius: var(--a2ui-radius-md, 20rpx);
  box-sizing: border-box;
  transition: transform var(--a2ui-motion-fast, 160ms) ease, opacity var(--a2ui-motion-fast, 160ms) ease;
}
.a2ui-button--default {
  color: var(--a2ui-color-text, #0f172a);
  background: var(--a2ui-color-surface-muted, #f8fafc);
  border: 1rpx solid var(--a2ui-color-border, #e2e8f0);
}
.a2ui-button--primary {
  color: var(--a2ui-color-on-primary, #ffffff);
  background: linear-gradient(135deg, var(--a2ui-color-primary, #2563eb), var(--a2ui-color-primary-strong, #1d4ed8));
  border: 1rpx solid transparent;
  box-shadow: var(--a2ui-shadow-button, 0 12rpx 30rpx rgba(37, 99, 235, 0.24));
}
.a2ui-button--borderless {
  color: var(--a2ui-color-primary, #2563eb);
  background: transparent;
  border: 1rpx solid transparent;
  box-shadow: none;
}
.a2ui-button--pressed {
  opacity: 0.86;
  transform: scale(0.985);
}
.a2ui-button.is-disabled {
  opacity: 0.46;
  box-shadow: none;
}
.a2ui-button-label {
  display: block;
  font-size: var(--a2ui-font-size-md, 28rpx);
  font-weight: var(--a2ui-font-weight-semibold, 600);
  line-height: 1.2;
  color: inherit;
  text-align: center;
}
.a2ui-button-spinner {
  width: 32rpx;
  height: 32rpx;
  margin-right: 12rpx;
  border: 4rpx solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: a2ui-spin 0.8s linear infinite;
}
@keyframes a2ui-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
