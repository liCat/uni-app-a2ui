<script setup>
import { computed, inject, ref } from 'vue'
import { DEFAULT_MESSAGES } from '../../lib/i18n.js'

const props = defineProps({
  session: { type: Object, required: true },
  surfaceId: { type: String, required: true },
  componentId: { type: String, default: '' },
  valuePath: { type: String, default: null },
  label: { type: String, default: '' },
  value: { type: [String, Number], default: '' },
  placeholder: { type: String, default: '' },
  variant: { type: String, default: 'shortText' },
  errors: { type: Array, default: () => [] },
  a11y: { type: Object, default: () => ({}) }
})
const messages = inject('a2uiMessages', DEFAULT_MESSAGES)

const focused = ref(false)
const touched = ref(false)
const displayValue = computed(() => (props.value === null || props.value === undefined ? '' : String(props.value)))
const isLongText = computed(() => props.variant === 'longText')
const isObscured = computed(() => props.variant === 'obscured')
const isNumber = computed(() => props.variant === 'number')
const inputType = computed(() => (isNumber.value ? 'number' : 'text'))
const errorMessage = computed(() => {
  if (!touched.value || !props.errors || !props.errors.length) return ''
  return props.errors[0].message || messages.textFieldDefaultError
})
const ariaLabel = computed(() => (props.a11y && props.a11y.label) || props.label || props.placeholder || messages.textFieldAria)

function write(value) {
  if (!props.valuePath) return
  props.session.writeValue(props.surfaceId, props.valuePath, String(value == null ? '' : value))
}
function onInput(event) {
  const value = event && event.detail ? event.detail.value : event && event.target ? event.target.value : ''
  touched.value = true
  write(value)
}
function onFocus() {
  focused.value = true
}
function onBlur() {
  focused.value = false
  touched.value = true
}
</script>

<template>
  <view class="a2ui-field" :class="{ 'is-focused': focused, 'has-error': Boolean(errorMessage) }">
    <text v-if="label" class="a2ui-field-label">{{ label }}</text>
    <view class="a2ui-field-control">
      <textarea
        v-if="isLongText"
        class="a2ui-field-textarea"
        :value="displayValue"
        :placeholder="placeholder"
        placeholder-class="a2ui-field-placeholder"
        :maxlength="2000"
        :auto-height="true"
        :aria-label="ariaLabel"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
      />
      <input
        v-else
        class="a2ui-field-input"
        :value="displayValue"
        :type="inputType"
        :password="isObscured"
        :placeholder="placeholder"
        placeholder-class="a2ui-field-placeholder"
        :maxlength="500"
        :aria-label="ariaLabel"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
      />
    </view>
    <view v-if="errorMessage" class="a2ui-field-error-row">
      <view class="a2ui-field-error-dot" />
      <text class="a2ui-field-error">{{ errorMessage }}</text>
    </view>
  </view>
</template>

<style scoped>
.a2ui-field {
  display: block;
  width: 100%;
  box-sizing: border-box;
}
.a2ui-field-label {
  display: block;
  margin-bottom: 12rpx;
  font-size: var(--a2ui-font-size-sm, 24rpx);
  font-weight: var(--a2ui-font-weight-medium, 500);
  color: var(--a2ui-color-text-secondary, #475569);
  line-height: 1.4;
}
.a2ui-field-control {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: var(--a2ui-size-control-md, 88rpx);
  padding: 0 var(--a2ui-spacing-md, 20rpx);
  background: var(--a2ui-color-surface-muted, #f8fafc);
  border: 2rpx solid var(--a2ui-color-border, #e2e8f0);
  border-radius: var(--a2ui-radius-md, 20rpx);
  box-sizing: border-box;
  transition: border-color var(--a2ui-motion-fast, 160ms) ease, box-shadow var(--a2ui-motion-fast, 160ms) ease;
}
.a2ui-field.is-focused .a2ui-field-control {
  border-color: var(--a2ui-color-primary, #2563eb);
  box-shadow: 0 0 0 6rpx var(--a2ui-color-primary-soft, #eaf1ff);
  background: var(--a2ui-color-surface, #ffffff);
}
.a2ui-field.has-error .a2ui-field-control {
  border-color: var(--a2ui-color-danger, #dc2626);
  background: var(--a2ui-color-danger-soft, #fef2f2);
}
.a2ui-field-input {
  width: 100%;
  height: var(--a2ui-size-control-md, 88rpx);
  font-size: var(--a2ui-font-size-md, 28rpx);
  color: var(--a2ui-color-text, #0f172a);
  line-height: 1.4;
}
.a2ui-field-textarea {
  width: 100%;
  min-height: 168rpx;
  max-height: 360rpx;
  padding: 22rpx 0;
  font-size: var(--a2ui-font-size-md, 28rpx);
  line-height: 1.65;
  color: var(--a2ui-color-text, #0f172a);
  box-sizing: border-box;
}
.a2ui-field-placeholder {
  color: var(--a2ui-color-text-muted, #94a3b8);
  font-size: var(--a2ui-font-size-md, 28rpx);
}
.a2ui-field-error-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-top: 10rpx;
}
.a2ui-field-error-dot {
  width: 10rpx;
  height: 10rpx;
  margin-right: 10rpx;
  border-radius: 50%;
  background: var(--a2ui-color-danger, #dc2626);
  flex-shrink: 0;
}
.a2ui-field-error {
  font-size: var(--a2ui-font-size-xs, 22rpx);
  line-height: 1.5;
  color: var(--a2ui-color-danger, #dc2626);
}
</style>

<style>
/* Let native H5 input wrappers inherit the token-styled field surface. */
.a2ui-field-input,
.a2ui-field-textarea,
.a2ui-field-input .uni-input-wrapper,
.a2ui-field-textarea .uni-textarea-wrapper,
.a2ui-field-input .uni-input-input,
.a2ui-field-textarea .uni-textarea-textarea {
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  outline: none !important;
}
.a2ui-field-input .uni-input-wrapper,
.a2ui-field-textarea .uni-textarea-wrapper {
  padding: 0 !important;
}
</style>
