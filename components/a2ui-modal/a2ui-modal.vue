<script setup>
import { computed, inject } from 'vue'
import { DEFAULT_MESSAGES } from '../../lib/i18n.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  componentId: { type: String, default: '' },
  a11y: { type: Object, default: () => ({}) }
})
const messages = inject('a2uiMessages', DEFAULT_MESSAGES)
const emit = defineEmits(['open', 'close'])
const ariaLabel = computed(() => (props.a11y && props.a11y.label ? props.a11y.label : messages.modalAria))
</script>

<template>
  <view class="a2ui-modal-root">
    <view class="a2ui-modal-trigger" @tap="emit('open')">
      <slot name="trigger" />
    </view>
    <view v-if="open" class="a2ui-modal-overlay" @tap="emit('close')">
      <view class="a2ui-modal-sheet" role="dialog" aria-modal="true" :aria-label="ariaLabel" @tap.stop>
        <view class="a2ui-modal-handle-row">
          <view class="a2ui-modal-handle" />
          <text class="a2ui-modal-eyebrow">A2UI</text>
        </view>
        <view class="a2ui-modal-close" role="button" :aria-label="messages.modalClose" @tap.stop="emit('close')">
          <text class="a2ui-modal-close-text">×</text>
        </view>
        <view class="a2ui-modal-body">
          <slot name="content" />
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.a2ui-modal-root {
  display: block;
  width: 100%;
}
.a2ui-modal-trigger {
  display: block;
  width: 100%;
}
.a2ui-modal-overlay {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 900;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: stretch;
  background: var(--a2ui-color-overlay, rgba(15, 23, 42, 0.48));
}
.a2ui-modal-sheet {
  position: relative;
  display: block;
  width: 100%;
  max-height: 84vh;
  padding: 20rpx var(--a2ui-spacing-lg, 28rpx) calc(var(--a2ui-spacing-xl, 36rpx) + env(safe-area-inset-bottom, 0px));
  background: var(--a2ui-color-surface, #ffffff);
  border-radius: 36rpx 36rpx 0 0;
  box-shadow: var(--a2ui-shadow-floating, 0 24rpx 64rpx rgba(15, 23, 42, 0.14));
  box-sizing: border-box;
  overflow-y: auto;
}
.a2ui-modal-handle-row {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  height: 44rpx;
}
.a2ui-modal-handle {
  width: 72rpx;
  height: 8rpx;
  background: var(--a2ui-color-border-strong, #cbd5e1);
  border-radius: var(--a2ui-radius-pill, 999rpx);
}
.a2ui-modal-eyebrow {
  position: absolute;
  right: 86rpx;
  font-size: var(--a2ui-font-size-xs, 22rpx);
  font-weight: var(--a2ui-font-weight-semibold, 600);
  letter-spacing: 2rpx;
  color: var(--a2ui-color-text-muted, #94a3b8);
}
.a2ui-modal-close {
  position: absolute;
  top: 24rpx;
  right: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: var(--a2ui-color-surface-strong, #eef2f7);
}
.a2ui-modal-close-text {
  font-size: 34rpx;
  line-height: 1;
  color: var(--a2ui-color-text-secondary, #475569);
}
.a2ui-modal-body {
  display: block;
  margin-top: var(--a2ui-spacing-md, 20rpx);
}
</style>
