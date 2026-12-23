<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { createA2uiSession, createTheme, themeToCssVars } from '@keliyxyz/uni-app-a2ui'
import { createShowcaseMessages } from '../../demo/demo-data.js'
import { attachDemoAgent } from '../../demo/mock-agent.js'

const themeKey = ref('aurora')
const radiusKey = ref('standard')
const themeOptions = [
  { key: 'aurora', name: '云境蓝', caption: '清透 · 专业', colors: ['#2563eb', '#eaf1ff', '#0f172a'] },
  { key: 'jade', name: '松石青', caption: '温和 · 松弛', colors: ['#0f766e', '#e3f5f1', '#102a2a'] },
  { key: 'midnight', name: '曜石黑', caption: '沉浸 · 专注', colors: ['#8aa7ff', '#1c2a4b', '#f2f6ff'] }
]
const radiusOptions = [
  { key: 'compact', name: '紧凑', radius: { sm: '10rpx', md: '14rpx', lg: '20rpx', xl: '26rpx' } },
  { key: 'standard', name: '标准', radius: {} },
  { key: 'round', name: '圆润', radius: { sm: '18rpx', md: '26rpx', lg: '36rpx', xl: '46rpx' } }
]

const session = createA2uiSession({ locale: 'zh-CN' })
const disconnectAgent = attachDemoAgent(session)
session.ingest(createShowcaseMessages())
onBeforeUnmount(() => {
  if (typeof disconnectAgent === 'function') disconnectAgent()
  session.dispose()
})

const activeTheme = computed(() => {
  const base = createTheme(themeKey.value)
  const option = radiusOptions.find((item) => item.key === radiusKey.value)
  return createTheme({ ...base, radius: { ...base.radius, ...(option ? option.radius : {}) } })
})
const pageStyle = computed(() => themeToCssVars(activeTheme.value))

function copyTokens() {
  const lines = Object.keys(pageStyle.value).map((key) => `  ${key}: ${pageStyle.value[key]};`)
  const cssText = `:root {\n${lines.join('\n')}\n}`
  if (typeof uni !== 'undefined' && typeof uni.setClipboardData === 'function') {
    uni.setClipboardData({
      data: cssText,
      success() {
        if (typeof uni.showToast === 'function') uni.showToast({ title: '已复制主题 CSS', icon: 'none' })
      }
    })
  }
}

function changeTheme(key) {
  if (key === themeKey.value) return
  themeKey.value = key
  const option = themeOptions.find((item) => item.key === key)
  session.ingest({
    version: '1.0',
    updateDataModel: {
      surfaceId: 'showcase',
      path: '/ui/themeName',
      value: option ? option.name : key
    }
  })
}
</script>

<template>
  <view class="demo-page" :style="pageStyle">
    <view class="demo-backdrop demo-backdrop--one" />
    <view class="demo-backdrop demo-backdrop--two" />

    <view class="demo-shell">
      <view class="demo-topbar">
        <view class="demo-brand">
          <view class="demo-brand-mark">
            <view class="demo-brand-leaf demo-brand-leaf--one" />
            <view class="demo-brand-leaf demo-brand-leaf--two" />
          </view>
          <view class="demo-brand-copy">
            <text class="demo-brand-name">A2UI</text>
            <text class="demo-brand-sub">uni-app component library</text>
          </view>
        </view>
        <view class="demo-version">
          <view class="demo-version-dot" />
          <text class="demo-version-text">v0.1 · Token Ready</text>
        </view>
      </view>

      <view class="demo-hero">
        <text class="demo-hero-kicker">GENERATIVE UI · UNI-APP ECOSYSTEM</text>
        <text class="demo-hero-title">为智能体而生的</text>
        <text class="demo-hero-title demo-hero-title--accent">界面语言</text>
        <text class="demo-hero-desc">声明式消息驱动，多端原生渲染。清晰、克制、值得信任的界面表达，在微信与支付宝小程序中同样精致。</text>
        <view class="demo-platforms">
          <view class="demo-platform-pill">
            <view class="demo-platform-dot" />
            <text class="demo-platform-text">微信小程序</text>
          </view>
          <view class="demo-platform-pill">
            <view class="demo-platform-dot demo-platform-dot--soft" />
            <text class="demo-platform-text">支付宝小程序</text>
          </view>
          <view class="demo-platform-pill">
            <view class="demo-platform-dot demo-platform-dot--line" />
            <text class="demo-platform-text">H5 · App-Vue</text>
          </view>
        </view>
      </view>

      <view class="demo-theme-panel">
        <view class="demo-theme-head">
          <view>
            <text class="demo-theme-title">Theme Tokens</text>
            <text class="demo-theme-sub">实时切换 · 组件同步响应</text>
          </view>
          <view class="demo-theme-chip">
            <text class="demo-theme-chip-text">--a2ui-*</text>
          </view>
        </view>
        <view class="demo-theme-options">
          <view
            v-for="(option, index) in themeOptions"
            :key="option.key"
            class="demo-theme-option"
            :class="{ 'is-active': themeKey === option.key, 'is-last': index === themeOptions.length - 1 }"
            hover-class="demo-theme-option--pressed"
            hover-stay-time="60"
            @tap="changeTheme(option.key)"
          >
            <view
              class="demo-theme-swatch"
              :style="{ background: 'linear-gradient(135deg, ' + option.colors[0] + ', ' + option.colors[1] + ')' }"
            >
              <view class="demo-theme-swatch-core" :style="{ background: option.colors[2] }" />
            </view>
            <view class="demo-theme-copy">
              <text class="demo-theme-name">{{ option.name }}</text>
              <text class="demo-theme-caption">{{ option.caption }}</text>
            </view>
          </view>
        </view>
        <view class="demo-theme-tools">
          <view class="demo-theme-radius">
            <text class="demo-theme-tools-label">圆角</text>
            <view
              v-for="option in radiusOptions"
              :key="option.key"
              class="demo-radius-chip"
              :class="{ 'is-active': radiusKey === option.key }"
              @tap="radiusKey = option.key"
            >
              <text class="demo-radius-chip-text">{{ option.name }}</text>
            </view>
          </view>
          <view class="demo-copy-tokens" role="button" aria-label="复制当前主题 CSS 变量" @tap="copyTokens">
            <text class="demo-copy-tokens-text">复制 CSS</text>
          </view>
        </view>
      </view>

      <view class="demo-surface-wrap">
        <a2ui-surface :session="session" surface-id="showcase" :theme="activeTheme" />
      </view>

      <view class="demo-footer">
        <view class="demo-footer-line" />
        <text class="demo-footer-text">@keliyxyz/uni-app-a2ui · A2UI v1.0 · 由消息实时驱动</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.demo-page {
  position: relative;
  min-height: 100vh;
  padding-top: calc(env(safe-area-inset-top, 0px) + 24rpx);
  padding-bottom: 64rpx;
  background: var(--a2ui-color-background, #f3f6fb);
  color: var(--a2ui-color-text, #0f172a);
  font-family: var(--a2ui-typography-font-family, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif);
  overflow-x: hidden;
  box-sizing: border-box;
  transition: background 240ms ease, color 240ms ease;
}
.demo-backdrop {
  position: absolute;
  pointer-events: none;
  border-radius: 50%;
  opacity: 0.55;
}
.demo-backdrop--one {
  top: -220rpx;
  right: -180rpx;
  width: 560rpx;
  height: 560rpx;
  background: var(--a2ui-color-primary-soft, #eaf1ff);
}
.demo-backdrop--two {
  top: 580rpx;
  left: -260rpx;
  width: 480rpx;
  height: 480rpx;
  background: var(--a2ui-color-surface-strong, #eef2f7);
  opacity: 0.6;
}
.demo-shell {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 980rpx;
  margin: 0 auto;
  padding: 0 32rpx;
  box-sizing: border-box;
}
.demo-topbar {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}
.demo-brand {
  display: flex;
  flex-direction: row;
  align-items: center;
}
.demo-brand-mark {
  position: relative;
  width: 64rpx;
  height: 64rpx;
  margin-right: 18rpx;
  border-radius: 20rpx;
  background: linear-gradient(135deg, var(--a2ui-color-primary, #2563eb), var(--a2ui-color-primary-strong, #1d4ed8));
  box-shadow: var(--a2ui-shadow-button, 0 12rpx 30rpx rgba(37, 99, 235, 0.24));
  overflow: hidden;
  flex-shrink: 0;
}
.demo-brand-leaf {
  position: absolute;
  border-radius: 50%;
  border: 3rpx solid var(--a2ui-color-on-primary, #ffffff);
  opacity: 0.92;
}
.demo-brand-leaf--one {
  top: 12rpx;
  left: 12rpx;
  width: 28rpx;
  height: 28rpx;
}
.demo-brand-leaf--two {
  right: 10rpx;
  bottom: 10rpx;
  width: 22rpx;
  height: 22rpx;
  opacity: 0.52;
}
.demo-brand-copy {
  display: flex;
  flex-direction: column;
}
.demo-brand-name {
  font-size: 30rpx;
  font-weight: var(--a2ui-font-weight-bold, 700);
  line-height: 1.15;
  letter-spacing: 0.5rpx;
  color: var(--a2ui-color-text, #0f172a);
}
.demo-brand-sub {
  margin-top: 4rpx;
  font-size: 18rpx;
  letter-spacing: 0.6rpx;
  color: var(--a2ui-color-text-muted, #94a3b8);
}
.demo-version {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 10rpx 18rpx;
  background: var(--a2ui-color-surface, #ffffff);
  border: 1rpx solid var(--a2ui-color-border, #e2e8f0);
  border-radius: var(--a2ui-radius-pill, 999rpx);
  box-shadow: 0 4rpx 16rpx var(--a2ui-color-shadow, rgba(15, 23, 42, 0.08));
}
.demo-version-dot {
  width: 10rpx;
  height: 10rpx;
  margin-right: 10rpx;
  border-radius: 50%;
  background: var(--a2ui-color-success, #0f9f6e);
}
.demo-version-text {
  font-size: 20rpx;
  font-weight: var(--a2ui-font-weight-medium, 500);
  color: var(--a2ui-color-text-secondary, #475569);
  white-space: nowrap;
}
.demo-hero {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-top: 58rpx;
}
.demo-hero-kicker {
  font-size: 20rpx;
  font-weight: var(--a2ui-font-weight-semibold, 600);
  letter-spacing: 4rpx;
  color: var(--a2ui-color-primary, #2563eb);
}
.demo-hero-title {
  display: block;
  margin-top: 22rpx;
  font-size: 68rpx;
  font-weight: var(--a2ui-font-weight-bold, 700);
  line-height: 1.14;
  letter-spacing: -1.5rpx;
  color: var(--a2ui-color-text, #0f172a);
}
.demo-hero-title--accent {
  margin-top: 2rpx;
  color: var(--a2ui-color-primary, #2563eb);
}
.demo-hero-desc {
  display: block;
  max-width: 640rpx;
  margin-top: 26rpx;
  font-size: 27rpx;
  line-height: 1.75;
  color: var(--a2ui-color-text-secondary, #475569);
}
.demo-platforms {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  margin-top: 26rpx;
  margin-left: -8rpx;
}
.demo-platform-pill {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 6rpx 8rpx;
  padding: 9rpx 18rpx;
  background: var(--a2ui-color-surface, #ffffff);
  border: 1rpx solid var(--a2ui-color-border, #e2e8f0);
  border-radius: var(--a2ui-radius-pill, 999rpx);
  box-shadow: 0 4rpx 14rpx var(--a2ui-color-shadow, rgba(15, 23, 42, 0.08));
}
.demo-platform-dot {
  width: 10rpx;
  height: 10rpx;
  margin-right: 10rpx;
  border-radius: 50%;
  background: var(--a2ui-color-primary, #2563eb);
}
.demo-platform-dot--soft {
  background: var(--a2ui-color-success, #0f9f6e);
}
.demo-platform-dot--line {
  background: transparent;
  border: 2rpx solid var(--a2ui-color-primary, #2563eb);
}
.demo-platform-text {
  font-size: 21rpx;
  font-weight: var(--a2ui-font-weight-medium, 500);
  color: var(--a2ui-color-text-secondary, #475569);
}
.demo-theme-panel {
  margin-top: 44rpx;
  padding: 22rpx 20rpx 20rpx;
  background: var(--a2ui-color-surface, #ffffff);
  border: 1rpx solid var(--a2ui-color-border, #e2e8f0);
  border-radius: var(--a2ui-radius-xl, 36rpx);
  box-shadow: var(--a2ui-shadow-card, 0 16rpx 44rpx rgba(15, 23, 42, 0.07));
}
.demo-theme-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 4rpx 8rpx 18rpx;
}
.demo-theme-title {
  display: block;
  font-size: 25rpx;
  font-weight: var(--a2ui-font-weight-semibold, 600);
  color: var(--a2ui-color-text, #0f172a);
}
.demo-theme-sub {
  display: block;
  margin-top: 4rpx;
  font-size: 20rpx;
  color: var(--a2ui-color-text-muted, #94a3b8);
}
.demo-theme-chip {
  padding: 8rpx 14rpx;
  background: var(--a2ui-color-primary-soft, #eaf1ff);
  border-radius: var(--a2ui-radius-pill, 999rpx);
}
.demo-theme-chip-text {
  font-family: var(--a2ui-typography-mono-family, monospace);
  font-size: 18rpx;
  color: var(--a2ui-color-primary, #2563eb);
}
.demo-theme-tools {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-top: 16rpx;
  padding: 0 8rpx;
}
.demo-theme-radius {
  display: flex;
  flex-direction: row;
  align-items: center;
}
.demo-theme-tools-label {
  margin-right: 10rpx;
  font-size: 20rpx;
  color: var(--a2ui-color-text-secondary, #475569);
}
.demo-radius-chip {
  padding: 6rpx 14rpx;
  margin-right: 8rpx;
  border: 1rpx solid var(--a2ui-color-border, #e2e8f0);
  border-radius: var(--a2ui-radius-pill, 999rpx);
  background: var(--a2ui-color-surface-muted, #f8fafc);
}
.demo-radius-chip.is-active {
  border-color: var(--a2ui-color-primary, #2563eb);
  background: var(--a2ui-color-primary-soft, #eaf1ff);
}
.demo-radius-chip-text {
  font-size: 20rpx;
  color: var(--a2ui-color-text-secondary, #475569);
}
.demo-radius-chip.is-active .demo-radius-chip-text {
  color: var(--a2ui-color-primary, #2563eb);
}
.demo-copy-tokens {
  padding: 8rpx 16rpx;
  border: 1rpx solid var(--a2ui-color-primary, #2563eb);
  border-radius: var(--a2ui-radius-pill, 999rpx);
}
.demo-copy-tokens-text {
  font-size: 20rpx;
  color: var(--a2ui-color-primary, #2563eb);
}
.demo-theme-options {
  display: flex;
  flex-direction: row;
  align-items: stretch;
}
.demo-theme-option {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 14rpx 12rpx;
  margin-right: 12rpx;
  background: var(--a2ui-color-surface-muted, #f8fafc);
  border: 2rpx solid transparent;
  border-radius: var(--a2ui-radius-md, 20rpx);
  box-sizing: border-box;
  transition: background 160ms ease, border-color 160ms ease;
}
.demo-theme-option.is-last {
  margin-right: 0;
}
.demo-theme-option.is-active {
  background: var(--a2ui-color-primary-soft, #eaf1ff);
  border-color: var(--a2ui-color-primary, #2563eb);
}
.demo-theme-option--pressed {
  opacity: 0.82;
}
.demo-theme-swatch {
  position: relative;
  width: 46rpx;
  height: 46rpx;
  margin-right: 12rpx;
  border-radius: 50%;
  flex-shrink: 0;
  box-shadow: inset 0 0 0 2rpx rgba(255, 255, 255, 0.25);
}
.demo-theme-swatch-core {
  position: absolute;
  right: 8rpx;
  bottom: 8rpx;
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  box-shadow: 0 0 0 2rpx rgba(255, 255, 255, 0.48);
}
.demo-theme-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.demo-theme-name {
  font-size: 24rpx;
  font-weight: var(--a2ui-font-weight-semibold, 600);
  color: var(--a2ui-color-text, #0f172a);
  white-space: nowrap;
}
.demo-theme-caption {
  margin-top: 4rpx;
  overflow: hidden;
  font-size: 19rpx;
  color: var(--a2ui-color-text-muted, #94a3b8);
  white-space: nowrap;
  text-overflow: ellipsis;
}
.demo-surface-wrap {
  margin-top: 36rpx;
}
.demo-footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 64rpx;
}
.demo-footer-line {
  width: 80rpx;
  height: 4rpx;
  border-radius: var(--a2ui-radius-pill, 999rpx);
  background: var(--a2ui-color-border-strong, #cbd5e1);
  opacity: 0.65;
}
.demo-footer-text {
  margin-top: 18rpx;
  font-size: 20rpx;
  letter-spacing: 0.4rpx;
  color: var(--a2ui-color-text-muted, #94a3b8);
  text-align: center;
}
</style>
