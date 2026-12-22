<script setup>
import { computed } from 'vue'

const props = defineProps({
  axis: { type: String, default: 'horizontal' },
  a11y: { type: Object, default: () => ({}) }
})
const isVertical = computed(() => props.axis === 'vertical')
</script>

<template>
  <view
    class="a2ui-divider"
    :class="isVertical ? 'a2ui-divider--vertical' : 'a2ui-divider--horizontal'"
    :aria-hidden="a11y && a11y.hidden ? 'true' : 'true'"
    role="separator"
  />
</template>

<style scoped>
.a2ui-divider {
  background: var(--a2ui-color-border, #e2e8f0);
  flex-shrink: 0;
}
.a2ui-divider--horizontal {
  display: block;
  width: 100%;
  height: 1rpx;
  margin: 4rpx 0;
}
.a2ui-divider--vertical {
  display: inline-block;
  width: 1rpx;
  min-height: 40rpx;
  align-self: stretch;
  margin: 0 8rpx;
}
</style>
