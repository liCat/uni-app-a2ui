<script setup>
import { computed, inject, onUnmounted, ref, watch } from 'vue'
import { DEFAULT_MESSAGES } from '../../lib/i18n.js'

const props = defineProps({
  url: { type: String, default: '' },
  description: { type: String, default: '' },
  componentId: { type: String, default: '' },
  a11y: { type: Object, default: () => ({}) }
})
const messages = inject('a2uiMessages', DEFAULT_MESSAGES)

const playing = ref(false)
const failed = ref(false)
const duration = ref(0)
const currentTime = ref(0)
let audio = null

const hasUrl = computed(() => Boolean(props.url))
const ariaLabel = computed(() => (props.a11y && props.a11y.label) || props.description || messages.audioAria)
const progress = computed(() => {
  if (!duration.value || duration.value <= 0) return 0
  return Math.min(100, Math.max(0, (currentTime.value / duration.value) * 100))
})
const timeLabel = computed(() => {
  if (failed.value) return messages.audioLoadFailed
  if (!hasUrl.value) return messages.audioNoSource
  if (!playing.value && !currentTime.value) return messages.audioTapToPlay
  return `${formatTime(currentTime.value)} / ${formatTime(duration.value)}`
})

function formatTime(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0))
  const minute = Math.floor(total / 60)
  const second = String(total % 60).padStart(2, '0')
  return `${minute}:${second}`
}
function destroyAudio() {
  if (!audio) return
  try {
    audio.stop()
    audio.destroy()
  } catch (error) {
    // ignore teardown errors from platform audio contexts
  }
  audio = null
  playing.value = false
  currentTime.value = 0
  duration.value = 0
}
function ensureAudio() {
  if (audio) return audio
  if (typeof uni === 'undefined' || typeof uni.createInnerAudioContext !== 'function') return null
  audio = uni.createInnerAudioContext()
  audio.src = props.url
  audio.onPlay(() => {
    playing.value = true
    failed.value = false
  })
  audio.onPause(() => {
    playing.value = false
  })
  audio.onStop(() => {
    playing.value = false
  })
  audio.onEnded(() => {
    playing.value = false
    currentTime.value = 0
  })
  audio.onError(() => {
    failed.value = true
    playing.value = false
  })
  audio.onTimeUpdate(() => {
    currentTime.value = Number(audio.currentTime) || 0
    duration.value = Number(audio.duration) || duration.value
  })
  return audio
}
function toggle() {
  if (!hasUrl.value) return
  const context = ensureAudio()
  if (!context) {
    failed.value = true
    return
  }
  if (playing.value) context.pause()
  else context.play()
}
watch(
  () => props.url,
  () => {
    destroyAudio()
    failed.value = false
  }
)
onUnmounted(() => destroyAudio())
</script>

<template>
  <view class="a2ui-audio" :class="{ 'has-error': failed }">
    <view
      class="a2ui-audio-play"
      :class="{ 'is-playing': playing }"
      role="button"
      :aria-label="playing ? messages.audioPause : messages.audioPlay"
      @tap="toggle"
    >
      <text class="a2ui-audio-play-icon">{{ playing ? '❚❚' : '▶' }}</text>
    </view>
    <view class="a2ui-audio-main">
      <text class="a2ui-audio-title">{{ description || messages.audioContent }}</text>
      <view class="a2ui-audio-progress-track">
        <view class="a2ui-audio-progress-value" :style="{ width: progress + '%' }" />
      </view>
      <text class="a2ui-audio-time">{{ timeLabel }}</text>
    </view>
  </view>
</template>

<style scoped>
.a2ui-audio {
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  padding: var(--a2ui-spacing-md, 20rpx);
  background: var(--a2ui-color-surface-muted, #f8fafc);
  border: 2rpx solid var(--a2ui-color-border, #e2e8f0);
  border-radius: var(--a2ui-radius-lg, 28rpx);
  box-sizing: border-box;
}
.a2ui-audio.has-error {
  border-color: var(--a2ui-color-danger, #dc2626);
}
.a2ui-audio-play {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 76rpx;
  height: 76rpx;
  margin-right: 20rpx;
  border-radius: 50%;
  background: var(--a2ui-color-primary, #2563eb);
  box-shadow: 0 8rpx 20rpx var(--a2ui-color-shadow, rgba(15, 23, 42, 0.08));
  flex-shrink: 0;
}
.a2ui-audio-play-icon {
  padding-left: 4rpx;
  font-size: 28rpx;
  line-height: 1;
  color: var(--a2ui-color-on-primary, #ffffff);
}
.a2ui-audio-main {
  flex: 1;
  min-width: 0;
}
.a2ui-audio-title {
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: var(--a2ui-font-size-md, 28rpx);
  font-weight: var(--a2ui-font-weight-semibold, 600);
  color: var(--a2ui-color-text, #0f172a);
}
.a2ui-audio-progress-track {
  width: 100%;
  height: 8rpx;
  margin-top: 14rpx;
  background: var(--a2ui-color-border, #e2e8f0);
  border-radius: var(--a2ui-radius-pill, 999rpx);
  overflow: hidden;
}
.a2ui-audio-progress-value {
  height: 100%;
  background: var(--a2ui-color-primary, #2563eb);
  border-radius: var(--a2ui-radius-pill, 999rpx);
}
.a2ui-audio-time {
  display: block;
  margin-top: 8rpx;
  font-size: var(--a2ui-font-size-xs, 22rpx);
  color: var(--a2ui-color-text-muted, #94a3b8);
}
</style>
