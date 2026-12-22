<script setup>
import { computed } from 'vue'

const props = defineProps({
  tabs: { type: Array, default: () => [] },
  activeIndex: { type: Number, default: 0 },
  componentId: { type: String, default: '' },
  a11y: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['change'])
const safeActive = computed(() => Math.min(Math.max(props.activeIndex, 0), Math.max(0, props.tabs.length - 1)))
const ariaLabel = computed(() => (props.a11y && props.a11y.label ? props.a11y.label : undefined))

function selectTab(index) {
  if (index !== safeActive.value) emit('change', index)
}
</script>

<template>
  <view class="a2ui-tabs" :aria-label="ariaLabel">
    <view class="a2ui-tabs-bar" role="tablist">
      <view
        v-for="(tab, index) in tabs"
        :key="index"
        class="a2ui-tab"
        :class="{ 'is-active': index === safeActive }"
        role="tab"
        :aria-selected="index === safeActive ? 'true' : 'false'"
        @tap="selectTab(index)"
      >
        <text class="a2ui-tab-text">{{ tab.title }}</text>
      </view>
    </view>
    <view class="a2ui-tabs-content">
      <slot />
    </view>
  </view>
</template>

<style scoped>
.a2ui-tabs {
  display: block;
  width: 100%;
  box-sizing: border-box;
}
.a2ui-tabs-bar {
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  padding: 6rpx;
  background: var(--a2ui-color-surface-strong, #eef2f7);
  border-radius: var(--a2ui-radius-md, 20rpx);
  box-sizing: border-box;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}
.a2ui-tab {
  flex: 1 1 0;
  min-width: 0;
  height: var(--a2ui-size-tab-bar, 76rpx);
  padding: 0 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: calc(var(--a2ui-radius-md, 20rpx) - 4rpx);
  transition: background var(--a2ui-motion-fast, 160ms) ease, box-shadow var(--a2ui-motion-fast, 160ms) ease;
}
.a2ui-tab.is-active {
  background: var(--a2ui-color-surface, #ffffff);
  box-shadow: 0 4rpx 14rpx var(--a2ui-color-shadow, rgba(15, 23, 42, 0.08));
}
.a2ui-tab-text {
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: var(--a2ui-font-size-md, 28rpx);
  font-weight: var(--a2ui-font-weight-medium, 500);
  color: var(--a2ui-color-text-secondary, #475569);
}
.a2ui-tab.is-active .a2ui-tab-text {
  color: var(--a2ui-color-primary, #2563eb);
  font-weight: var(--a2ui-font-weight-semibold, 600);
}
.a2ui-tabs-content {
  display: block;
  width: 100%;
  margin-top: var(--a2ui-spacing-lg, 28rpx);
}
</style>
