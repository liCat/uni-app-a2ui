<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  url: { type: String, default: '' },
  posterUrl: { type: String, default: '' },
  componentId: { type: String, default: '' },
  a11y: { type: Object, default: () => ({}) }
})
const failed = ref(false)
const showVideo = computed(() => Boolean(props.url) && !failed.value)
const ariaLabel = computed(() => (props.a11y && props.a11y.label) || '视频播放器')
</script>

<template>
  <view class="a2ui-video-wrap">
    <video
      v-if="showVideo"
      class="a2ui-video"
      :src="url"
      :poster="posterUrl"
      :controls="true"
      :show-center-play-btn="true"
      :enable-progress-gesture="true"
      object-fit="cover"
      :aria-label="ariaLabel"
      @error="failed = true"
    />
    <view v-else class="a2ui-video-fallback">
      <text class="a2ui-video-fallback-icon">▶</text>
      <text class="a2ui-video-fallback-text">{{ failed ? '视频加载失败' : '暂无视频地址' }}</text>
    </view>
  </view>
</template>

<style scoped>
.a2ui-video-wrap {
  display: block;
  width: 100%;
  height: 360rpx;
  border-radius: var(--a2ui-radius-lg, 28rpx);
  overflow: hidden;
  background: #0b1220;
}
.a2ui-video {
  display: block;
  width: 100%;
  height: 360rpx;
}
.a2ui-video-fallback {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #0f172a, #1e293b);
}
.a2ui-video-fallback-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 84rpx;
  height: 84rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  font-size: 32rpx;
}
.a2ui-video-fallback-text {
  margin-top: 16rpx;
  font-size: var(--a2ui-font-size-sm, 24rpx);
  color: rgba(255, 255, 255, 0.72);
}
</style>
