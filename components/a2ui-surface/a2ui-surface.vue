<script setup>
import { computed, onBeforeUnmount, provide, ref, watch } from 'vue'
import A2uiNode from '../a2ui-node/a2ui-node.vue'
import { createTheme, themeToCssVars } from '../../lib/theme.js'
import { createMessages } from '../../lib/i18n.js'

const props = defineProps({
  session: { type: Object, required: true },
  surfaceId: { type: String, required: true },
  theme: { type: [String, Object], default: '' }
})

const resolvedTheme = computed(() => createTheme(props.theme || {}))
const themeStyle = computed(() => themeToCssVars(resolvedTheme.value))
provide('a2uiTheme', resolvedTheme)
const messages = createMessages(props.session && props.session.locale)
provide('a2uiMessages', messages)

const revision = ref(props.session && typeof props.session.revision === 'number' ? props.session.revision : 0)
let unsubscribe = null

function bindSession() {
  if (unsubscribe) {
    unsubscribe()
    unsubscribe = null
  }
  if (props.session && typeof props.session.subscribe === 'function') {
    unsubscribe = props.session.subscribe(() => {
      revision.value = props.session.revision
    })
  }
  revision.value = props.session && typeof props.session.revision === 'number' ? props.session.revision : revision.value + 1
}
watch(() => props.session, bindSession, { immediate: true })
onBeforeUnmount(() => {
  if (unsubscribe) unsubscribe()
})

const hasRoot = computed(() => {
  // eslint-disable-next-line no-unused-expressions
  revision.value
  return Boolean(props.session && props.session.getComponent(props.surfaceId, 'root'))
})
</script>

<template>
  <view class="a2ui-surface" :style="themeStyle">
    <a2ui-node
      v-if="hasRoot"
      :session="session"
      :surface-id="surfaceId"
      component-id="root"
      scope-path="/"
      :index="-1"
      :revision="revision"
    />
    <view v-else class="a2ui-surface-empty">
      <view class="a2ui-surface-empty-art">
        <view class="a2ui-surface-empty-dot" />
        <view class="a2ui-surface-empty-bar a2ui-surface-empty-bar--long" />
        <view class="a2ui-surface-empty-bar a2ui-surface-empty-bar--short" />
      </view>
      <text class="a2ui-surface-empty-title">{{ messages.surfaceEmptyTitle }}</text>
      <text class="a2ui-surface-empty-desc">{{ messages.surfaceEmptyDescription }}</text>
    </view>
  </view>
</template>

<style scoped>
.a2ui-surface {
  display: block;
  width: 100%;
  color: var(--a2ui-color-text, #0f172a);
  font-family: var(--a2ui-typography-font-family, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif);
  box-sizing: border-box;
}
.a2ui-surface-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 72rpx 36rpx;
  border-radius: var(--a2ui-radius-lg, 28rpx);
  background: var(--a2ui-color-surface, #ffffff);
  border: 1rpx dashed var(--a2ui-color-border-strong, #cbd5e1);
  box-sizing: border-box;
}
.a2ui-surface-empty-art {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 180rpx;
  padding: 24rpx;
  background: var(--a2ui-color-surface-muted, #f8fafc);
  border-radius: var(--a2ui-radius-md, 20rpx);
  box-sizing: border-box;
}
.a2ui-surface-empty-dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background: var(--a2ui-color-primary, #2563eb);
}
.a2ui-surface-empty-bar {
  height: 12rpx;
  margin-top: 14rpx;
  border-radius: var(--a2ui-radius-pill, 999rpx);
  background: var(--a2ui-color-border-strong, #cbd5e1);
}
.a2ui-surface-empty-bar--long { width: 100%; }
.a2ui-surface-empty-bar--short { width: 58%; }
.a2ui-surface-empty-title {
  margin-top: 28rpx;
  font-size: var(--a2ui-font-size-lg, 32rpx);
  font-weight: var(--a2ui-font-weight-semibold, 600);
  color: var(--a2ui-color-text, #0f172a);
}
.a2ui-surface-empty-desc {
  margin-top: 10rpx;
  font-size: var(--a2ui-font-size-sm, 24rpx);
  line-height: 1.6;
  color: var(--a2ui-color-text-muted, #94a3b8);
  text-align: center;
}
</style>
