<script setup>
import { computed, inject } from 'vue'
import { createTheme } from '../../lib/theme.js'
import { renderMarkdownBlocks } from '../../lib/markdown.js'

const props = defineProps({
  text: { type: [String, Number], default: '' },
  variant: { type: String, default: 'body' },
  weight: { type: [Number, String], default: null },
  componentId: { type: String, default: '' },
  a11y: { type: Object, default: () => ({}) }
})

const themeRef = inject('a2uiTheme', null)
const theme = computed(() => (themeRef && themeRef.value ? themeRef.value : createTheme()))
const blocks = computed(() => renderMarkdownBlocks(String(props.text == null ? '' : props.text), theme.value, props.variant))
const ariaLabel = computed(() => props.a11y && props.a11y.label)
const ariaHidden = computed(() => (props.a11y && props.a11y.hidden ? 'true' : undefined))
const live = computed(() => (props.a11y && props.a11y.live ? props.a11y.live : undefined))

function blockStyle(block, index) {
  const style = { ...block.style }
  if (index < blocks.value.length - 1) {
    style.marginBottom = block.style.marginBottom || theme.value.spacing.sm
  }
  return style
}
</script>

<template>
  <view
    class="a2ui-text"
    :class="'a2ui-text--' + variant"
    :aria-label="ariaLabel"
    :aria-hidden="ariaHidden"
    :aria-live="live"
  >
    <view v-for="(block, blockIndex) in blocks" :key="blockIndex" class="a2ui-text-block">
      <view v-if="block.kind === 'divider'" class="a2ui-text-rule" :style="blockStyle(block, blockIndex)" />
      <text
        v-else
        class="a2ui-text-line"
        :style="blockStyle(block, blockIndex)"
      >
        <text
          v-for="(segment, segmentIndex) in block.segments"
          :key="segmentIndex"
          :style="segment.style"
        >{{ segment.text }}</text>
      </text>
    </view>
  </view>
</template>

<style scoped>
.a2ui-text {
  display: block;
  width: 100%;
  color: var(--a2ui-color-text, #0f172a);
  font-family: var(--a2ui-typography-font-family, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif);
}
.a2ui-text-block {
  display: block;
  width: 100%;
}
.a2ui-text-line {
  display: block;
  width: 100%;
  word-break: break-word;
  overflow-wrap: anywhere;
}
.a2ui-text-rule {
  display: block;
  width: 100%;
}
</style>
