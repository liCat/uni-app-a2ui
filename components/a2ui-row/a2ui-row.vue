<script setup>
import { computed } from 'vue'

const props = defineProps({
  justify: { type: String, default: 'start' },
  align: { type: String, default: 'stretch' },
  componentId: { type: String, default: '' },
  a11y: { type: Object, default: () => ({}) }
})

const justifyMap = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  spaceAround: 'space-around',
  spaceBetween: 'space-between',
  spaceEvenly: 'space-evenly',
  stretch: 'stretch'
}
const alignMap = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  stretch: 'stretch'
}
const rowStyle = computed(() => ({
  justifyContent: justifyMap[props.justify] || 'flex-start',
  alignItems: alignMap[props.align] || 'stretch'
}))
const ariaLabel = computed(() => (props.a11y && props.a11y.label ? props.a11y.label : undefined))
</script>

<template>
  <view
    class="a2ui-row"
    :style="rowStyle"
    :aria-label="ariaLabel"
    :aria-hidden="a11y && a11y.hidden ? 'true' : undefined"
  >
    <slot />
  </view>
</template>

<style scoped>
.a2ui-row {
  display: flex;
  flex-direction: row;
  width: 100%;
  box-sizing: border-box;
}
</style>
