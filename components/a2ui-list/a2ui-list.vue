<script setup>
import { computed } from 'vue'

const props = defineProps({
  direction: { type: String, default: 'vertical' },
  align: { type: String, default: 'stretch' },
  componentId: { type: String, default: '' },
  a11y: { type: Object, default: () => ({}) }
})

const alignMap = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch' }
const isHorizontal = computed(() => props.direction === 'horizontal')
const listStyle = computed(() => ({ alignItems: alignMap[props.align] || 'stretch' }))
const ariaLabel = computed(() => (props.a11y && props.a11y.label ? props.a11y.label : undefined))
</script>

<template>
  <view
    class="a2ui-list"
    :class="isHorizontal ? 'a2ui-list--horizontal' : 'a2ui-list--vertical'"
    :style="listStyle"
    :aria-label="ariaLabel"
    :aria-hidden="a11y && a11y.hidden ? 'true' : undefined"
  >
    <slot />
  </view>
</template>

<style scoped>
.a2ui-list {
  display: flex;
  width: 100%;
  box-sizing: border-box;
}
.a2ui-list--vertical {
  flex-direction: column;
}
.a2ui-list--horizontal {
  flex-direction: row;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
}
</style>
