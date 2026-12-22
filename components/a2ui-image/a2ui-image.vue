<script setup>
import { computed, inject, ref } from 'vue'
import { DEFAULT_MESSAGES } from '../../lib/i18n.js'

const props = defineProps({
  url: { type: String, default: '' },
  description: { type: String, default: '' },
  fit: { type: String, default: 'cover' },
  variant: { type: String, default: 'mediumFeature' },
  componentId: { type: String, default: '' },
  a11y: { type: Object, default: () => ({}) }
})
const messages = inject('a2uiMessages', DEFAULT_MESSAGES)

const failed = ref(false)
const modeMap = {
  contain: 'aspectFit',
  cover: 'aspectFill',
  fill: 'scaleToFill',
  none: 'aspectFit',
  scaleDown: 'aspectFit'
}
const mode = computed(() => modeMap[props.fit] || 'aspectFill')
const showImage = computed(() => Boolean(props.url) && !failed.value)
const accessibleLabel = computed(() => (props.a11y && props.a11y.label) || props.description || messages.imageAria)
const shapeClass = computed(() => {
  if (props.variant === 'avatar') return 'is-avatar'
  if (props.variant === 'icon') return 'is-icon'
  return ''
})

function onError() {
  failed.value = true
}
</script>

<template>
  <view class="a2ui-image-wrap" :class="['a2ui-image--' + variant, shapeClass]">
    <image
      v-if="showImage"
      class="a2ui-image"
      :src="url"
      :mode="mode"
      :aria-label="accessibleLabel"
      :aria-hidden="a11y && a11y.hidden ? 'true' : undefined"
      @error="onError"
    />
    <view v-else class="a2ui-image-fallback" :aria-label="accessibleLabel">
      <view class="a2ui-image-fallback-mountain" />
      <text class="a2ui-image-fallback-text">{{ failed ? messages.imageLoadFailed : messages.imageNoSource }}</text>
    </view>
  </view>
</template>

<style scoped>
.a2ui-image-wrap {
  position: relative;
  display: block;
  width: 100%;
  height: 280rpx;
  overflow: hidden;
  border-radius: var(--a2ui-radius-lg, 28rpx);
  background: var(--a2ui-color-surface-strong, #eef2f7);
}
.a2ui-image--smallFeature { height: 180rpx; border-radius: var(--a2ui-radius-md, 20rpx); }
.a2ui-image--mediumFeature { height: 280rpx; }
.a2ui-image--largeFeature { height: 360rpx; }
.a2ui-image--header { height: 340rpx; border-radius: var(--a2ui-radius-xl, 36rpx); }
.a2ui-image-wrap.is-avatar { width: 76rpx; height: 76rpx; border-radius: 50%; flex-shrink: 0; }
.a2ui-image-wrap.is-icon { width: 64rpx; height: 64rpx; border-radius: var(--a2ui-radius-md, 20rpx); flex-shrink: 0; }
.a2ui-image {
  display: block;
  width: 100%;
  height: 100%;
}
.a2ui-image-fallback {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, var(--a2ui-color-primary-soft, #eaf1ff), var(--a2ui-color-surface-strong, #eef2f7));
}
.a2ui-image-fallback-mountain {
  width: 64rpx;
  height: 44rpx;
  background: var(--a2ui-color-primary, #2563eb);
  opacity: 0.55;
  clip-path: polygon(0 100%, 30% 36%, 48% 68%, 70% 18%, 100% 100%);
}
.a2ui-image-fallback-text {
  margin-top: 12rpx;
  font-size: var(--a2ui-font-size-xs, 22rpx);
  color: var(--a2ui-color-text-muted, #94a3b8);
}
</style>
