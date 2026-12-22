<script setup>
import { computed } from 'vue'

const props = defineProps({
  componentId: { type: String, default: '' },
  a11y: { type: Object, default: () => ({}) }
})
const ariaLabel = computed(() => (props.a11y && props.a11y.label ? props.a11y.label : undefined))
</script>

<template>
  <view
    class="a2ui-card"
    :aria-label="ariaLabel"
    :aria-hidden="a11y && a11y.hidden ? 'true' : undefined"
  >
    <view class="a2ui-card-highlight" />
    <slot />
  </view>
</template>

<style scoped>
.a2ui-card {
  position: relative;
  display: block;
  width: 100%;
  padding: var(--a2ui-spacing-lg, 28rpx);
  border-radius: var(--a2ui-radius-lg, 28rpx);
  background: var(--a2ui-color-surface, #ffffff);
  border: 1rpx solid var(--a2ui-color-border, #e2e8f0);
  box-shadow: var(--a2ui-shadow-card, 0 16rpx 44rpx rgba(15, 23, 42, 0.07));
  box-sizing: border-box;
  overflow: hidden;
}
.a2ui-card-highlight {
  position: absolute;
  top: 0;
  left: var(--a2ui-spacing-lg, 28rpx);
  right: var(--a2ui-spacing-lg, 28rpx);
  height: 1rpx;
  background: linear-gradient(90deg, transparent, var(--a2ui-color-border, #e2e8f0), transparent);
  opacity: 0.7;
  pointer-events: none;
}
</style>
