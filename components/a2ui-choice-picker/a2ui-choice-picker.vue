<script setup>
import { computed, inject, ref } from 'vue'
import { DEFAULT_MESSAGES } from '../../lib/i18n.js'

const props = defineProps({
  session: { type: Object, required: true },
  surfaceId: { type: String, required: true },
  componentId: { type: String, default: '' },
  valuePath: { type: String, default: null },
  label: { type: String, default: '' },
  options: { type: Array, default: () => [] },
  value: { type: Array, default: () => [] },
  variant: { type: String, default: 'mutuallyExclusive' },
  displayStyle: { type: String, default: 'checkbox' },
  filterable: { type: Boolean, default: false },
  errors: { type: Array, default: () => [] },
  a11y: { type: Object, default: () => ({}) }
})
const messages = inject('a2uiMessages', DEFAULT_MESSAGES)

const query = ref('')
const selected = computed(() => (Array.isArray(props.value) ? props.value.map((item) => String(item)) : []))
const isMultiple = computed(() => props.variant === 'multipleSelection')
const isChips = computed(() => props.displayStyle === 'chips')
const errorMessage = computed(() => (props.errors && props.errors.length ? props.errors[0].message : ''))
const normalizedOptions = computed(() =>
  (props.options || [])
    .filter((option) => option && option.value !== undefined && option.value !== null)
    .map((option) => ({ label: String(option.label == null ? option.value : option.label), value: String(option.value) }))
)
const visibleOptions = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  if (!keyword) return normalizedOptions.value
  return normalizedOptions.value.filter((option) => option.label.toLowerCase().indexOf(keyword) !== -1)
})
const ariaLabel = computed(() => (props.a11y && props.a11y.label) || props.label || messages.choiceAria)

function isSelected(option) {
  return selected.value.indexOf(option.value) !== -1
}
function selectOption(option) {
  if (!props.valuePath) return
  let next
  if (isMultiple.value) {
    const current = selected.value.slice()
    const index = current.indexOf(option.value)
    if (index === -1) current.push(option.value)
    else current.splice(index, 1)
    next = current
  } else {
    next = [option.value]
  }
  props.session.writeValue(props.surfaceId, props.valuePath, next)
}
function onQuery(event) {
  query.value = event && event.detail ? event.detail.value : ''
}
</script>

<template>
  <view class="a2ui-choice" :class="{ 'has-error': Boolean(errorMessage) }">
    <text v-if="label" class="a2ui-choice-label">{{ label }}</text>
    <view v-if="filterable" class="a2ui-choice-search-wrap">
      <text class="a2ui-choice-search-icon">⌕</text>
      <input
        class="a2ui-choice-search"
        :value="query"
        :placeholder="messages.choiceSearchPlaceholder"
        placeholder-class="a2ui-choice-placeholder"
        @input="onQuery"
      />
    </view>
    <view v-if="isChips" class="a2ui-choice-chips" role="group" :aria-label="ariaLabel">
      <view
        v-for="option in visibleOptions"
        :key="option.value"
        class="a2ui-chip"
        :class="{ 'is-selected': isSelected(option) }"
        role="button"
        :aria-pressed="isSelected(option) ? 'true' : 'false'"
        @tap="selectOption(option)"
      >
        <text class="a2ui-chip-text">{{ option.label }}</text>
      </view>
    </view>
    <view v-else class="a2ui-choice-list" role="group" :aria-label="ariaLabel">
      <view
        v-for="option in visibleOptions"
        :key="option.value"
        class="a2ui-choice-row"
        :class="{ 'is-selected': isSelected(option) }"
        role="button"
        :aria-pressed="isSelected(option) ? 'true' : 'false'"
        @tap="selectOption(option)"
      >
        <view class="a2ui-choice-indicator" :class="{ 'is-radio': !isMultiple, 'is-selected': isSelected(option) }">
          <text v-if="isSelected(option)" class="a2ui-choice-tick">{{ isMultiple ? '✓' : '•' }}</text>
        </view>
        <text class="a2ui-choice-row-label">{{ option.label }}</text>
      </view>
      <view v-if="!visibleOptions.length" class="a2ui-choice-empty">
        <text>{{ messages.choiceEmpty }}</text>
      </view>
    </view>
    <text v-if="errorMessage" class="a2ui-choice-error">{{ errorMessage }}</text>
  </view>
</template>

<style scoped>
.a2ui-choice {
  display: block;
  width: 100%;
}
.a2ui-choice-label {
  display: block;
  margin-bottom: 14rpx;
  font-size: var(--a2ui-font-size-sm, 24rpx);
  font-weight: var(--a2ui-font-weight-medium, 500);
  color: var(--a2ui-color-text-secondary, #475569);
}
.a2ui-choice-search-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 76rpx;
  padding: 0 20rpx;
  margin-bottom: 14rpx;
  background: var(--a2ui-color-surface-muted, #f8fafc);
  border: 2rpx solid var(--a2ui-color-border, #e2e8f0);
  border-radius: var(--a2ui-radius-md, 20rpx);
  box-sizing: border-box;
}
.a2ui-choice-search-icon {
  margin-right: 12rpx;
  font-size: 32rpx;
  color: var(--a2ui-color-text-muted, #94a3b8);
}
.a2ui-choice-search {
  flex: 1;
  height: 72rpx;
  font-size: var(--a2ui-font-size-md, 28rpx);
  color: var(--a2ui-color-text, #0f172a);
}
.a2ui-choice-placeholder {
  color: var(--a2ui-color-text-muted, #94a3b8);
}
.a2ui-choice-list {
  display: flex;
  flex-direction: column;
  width: 100%;
}
.a2ui-choice-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  min-height: 84rpx;
  padding: 0 22rpx;
  margin-bottom: 12rpx;
  background: var(--a2ui-color-surface-muted, #f8fafc);
  border: 2rpx solid var(--a2ui-color-border, #e2e8f0);
  border-radius: var(--a2ui-radius-md, 20rpx);
  box-sizing: border-box;
}
.a2ui-choice-row.is-selected {
  background: var(--a2ui-color-primary-soft, #eaf1ff);
  border-color: var(--a2ui-color-primary, #2563eb);
}
.a2ui-choice-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36rpx;
  height: 36rpx;
  margin-right: 16rpx;
  border: 2rpx solid var(--a2ui-color-border-strong, #cbd5e1);
  border-radius: 10rpx;
  background: var(--a2ui-color-surface, #ffffff);
  box-sizing: border-box;
  flex-shrink: 0;
}
.a2ui-choice-indicator.is-radio {
  border-radius: 50%;
}
.a2ui-choice-indicator.is-selected {
  background: var(--a2ui-color-primary, #2563eb);
  border-color: var(--a2ui-color-primary, #2563eb);
}
.a2ui-choice-tick {
  font-size: 24rpx;
  font-weight: 700;
  line-height: 1;
  color: var(--a2ui-color-on-primary, #ffffff);
}
.a2ui-choice-row-label {
  flex: 1;
  font-size: var(--a2ui-font-size-md, 28rpx);
  line-height: 1.5;
  color: var(--a2ui-color-text, #0f172a);
}
.a2ui-choice-chips {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  width: 100%;
  margin: -6rpx;
}
.a2ui-chip {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 64rpx;
  margin: 6rpx;
  padding: 0 26rpx;
  background: var(--a2ui-color-surface-muted, #f8fafc);
  border: 2rpx solid var(--a2ui-color-border, #e2e8f0);
  border-radius: var(--a2ui-radius-pill, 999rpx);
  box-sizing: border-box;
}
.a2ui-chip.is-selected {
  background: var(--a2ui-color-primary, #2563eb);
  border-color: var(--a2ui-color-primary, #2563eb);
  box-shadow: 0 8rpx 20rpx var(--a2ui-color-shadow, rgba(15, 23, 42, 0.08));
}
.a2ui-chip-text {
  font-size: var(--a2ui-font-size-sm, 24rpx);
  font-weight: var(--a2ui-font-weight-medium, 500);
  color: var(--a2ui-color-text-secondary, #475569);
  white-space: nowrap;
}
.a2ui-chip.is-selected .a2ui-chip-text {
  color: var(--a2ui-color-on-primary, #ffffff);
}
.a2ui-choice-empty {
  padding: 24rpx 0;
  text-align: center;
  font-size: var(--a2ui-font-size-sm, 24rpx);
  color: var(--a2ui-color-text-muted, #94a3b8);
}
.a2ui-choice-error {
  display: block;
  margin-top: 10rpx;
  font-size: var(--a2ui-font-size-xs, 22rpx);
  color: var(--a2ui-color-danger, #dc2626);
}
</style>

<style>
.a2ui-choice-search,
.a2ui-choice-search .uni-input-wrapper,
.a2ui-choice-search .uni-input-input {
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  outline: none !important;
}
.a2ui-choice-search .uni-input-wrapper {
  padding: 0 !important;
}
</style>
