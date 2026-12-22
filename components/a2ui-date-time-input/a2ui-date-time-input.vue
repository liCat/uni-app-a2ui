<script setup>
import { computed, inject } from 'vue'
import { DEFAULT_MESSAGES } from '../../lib/i18n.js'

const props = defineProps({
  session: { type: Object, required: true },
  surfaceId: { type: String, required: true },
  componentId: { type: String, default: '' },
  valuePath: { type: String, default: null },
  label: { type: String, default: '' },
  value: { type: String, default: '' },
  enableDate: { type: Boolean, default: false },
  enableTime: { type: Boolean, default: false },
  min: { type: String, default: '' },
  max: { type: String, default: '' },
  errors: { type: Array, default: () => [] },
  a11y: { type: Object, default: () => ({}) }
})
const messages = inject('a2uiMessages', DEFAULT_MESSAGES)

function pad(num) {
  return String(num).padStart(2, '0')
}
function todayString() {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}
function extractDate(value) {
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(String(value || ''))
  return match ? match[1] : ''
}
function extractTime(value) {
  const match = /(?:T|\s|^)(\d{2}:\d{2})/.exec(String(value || ''))
  return match ? match[1] : ''
}

const datePart = computed(() => extractDate(props.value))
const timePart = computed(() => extractTime(props.value))
const dateStart = computed(() => extractDate(props.min) || undefined)
const dateEnd = computed(() => extractDate(props.max) || undefined)
const timeStart = computed(() => extractTime(props.min) || undefined)
const timeEnd = computed(() => extractTime(props.max) || undefined)
const errorMessage = computed(() => (props.errors && props.errors.length ? props.errors[0].message : ''))
const ariaLabel = computed(() => (props.a11y && props.a11y.label) || props.label || messages.dateTimeAria)
const hasAnyMode = computed(() => props.enableDate || props.enableTime)

function write(value) {
  if (!props.valuePath) return
  props.session.writeValue(props.surfaceId, props.valuePath, value)
}
function onDateChange(event) {
  const nextDate = event && event.detail ? event.detail.value : ''
  if (!nextDate) return
  if (props.enableTime) {
    write(`${nextDate}T${timePart.value || '09:00'}`)
  } else {
    write(nextDate)
  }
}
function onTimeChange(event) {
  const nextTime = event && event.detail ? event.detail.value : ''
  if (!nextTime) return
  if (props.enableDate) {
    write(`${datePart.value || todayString()}T${nextTime}`)
  } else {
    write(nextTime)
  }
}
</script>

<template>
  <view class="a2ui-datetime">
    <text v-if="label" class="a2ui-datetime-label">{{ label }}</text>
    <view v-if="hasAnyMode" class="a2ui-datetime-row" role="group" :aria-label="ariaLabel">
      <picker
        v-if="enableDate"
        class="a2ui-datetime-cell"
        mode="date"
        :value="datePart || todayString()"
        :start="dateStart"
        :end="dateEnd"
        @change="onDateChange"
      >
        <view class="a2ui-datetime-picker">
          <text class="a2ui-datetime-value" :class="{ 'is-placeholder': !datePart }">{{ datePart || messages.selectDate }}</text>
          <text class="a2ui-datetime-arrow">▾</text>
        </view>
      </picker>
      <picker
        v-if="enableTime"
        class="a2ui-datetime-cell"
        mode="time"
        :value="timePart || '09:00'"
        :start="timeStart"
        :end="timeEnd"
        @change="onTimeChange"
      >
        <view class="a2ui-datetime-picker">
          <text class="a2ui-datetime-value" :class="{ 'is-placeholder': !timePart }">{{ timePart || messages.selectTime }}</text>
          <text class="a2ui-datetime-arrow">▾</text>
        </view>
      </picker>
    </view>
    <view v-else class="a2ui-datetime-picker is-disabled">
      <text class="a2ui-datetime-value is-placeholder">{{ messages.dateTimeDisabled }}</text>
    </view>
    <text v-if="errorMessage" class="a2ui-datetime-error">{{ errorMessage }}</text>
  </view>
</template>

<style scoped>
.a2ui-datetime {
  display: block;
  width: 100%;
}
.a2ui-datetime-label {
  display: block;
  margin-bottom: 12rpx;
  font-size: var(--a2ui-font-size-sm, 24rpx);
  font-weight: var(--a2ui-font-weight-medium, 500);
  color: var(--a2ui-color-text-secondary, #475569);
}
.a2ui-datetime-row {
  display: flex;
  flex-direction: row;
  width: 100%;
}
.a2ui-datetime-cell {
  flex: 1 1 0;
  min-width: 0;
  margin-right: 16rpx;
}
.a2ui-datetime-cell:last-child {
  margin-right: 0;
}
.a2ui-datetime-picker {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: var(--a2ui-size-control-md, 88rpx);
  padding: 0 var(--a2ui-spacing-md, 20rpx);
  background: var(--a2ui-color-surface-muted, #f8fafc);
  border: 2rpx solid var(--a2ui-color-border, #e2e8f0);
  border-radius: var(--a2ui-radius-md, 20rpx);
  box-sizing: border-box;
}
.a2ui-datetime-picker.is-disabled {
  opacity: 0.65;
}
.a2ui-datetime-value {
  flex: 1;
  font-size: var(--a2ui-font-size-md, 28rpx);
  font-weight: var(--a2ui-font-weight-medium, 500);
  color: var(--a2ui-color-text, #0f172a);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.a2ui-datetime-value.is-placeholder {
  color: var(--a2ui-color-text-muted, #94a3b8);
  font-weight: var(--a2ui-font-weight-regular, 400);
}
.a2ui-datetime-arrow {
  margin-left: 10rpx;
  font-size: 24rpx;
  color: var(--a2ui-color-text-muted, #94a3b8);
}
.a2ui-datetime-error {
  display: block;
  margin-top: 10rpx;
  font-size: var(--a2ui-font-size-xs, 22rpx);
  color: var(--a2ui-color-danger, #dc2626);
}
</style>
