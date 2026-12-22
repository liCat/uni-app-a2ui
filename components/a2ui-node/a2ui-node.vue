<script>
export default {
  name: 'A2uiNode'
}
</script>

<script setup>
import { computed, inject, ref, watch } from 'vue'
import A2uiText from '../a2ui-text/a2ui-text.vue'
import A2uiImage from '../a2ui-image/a2ui-image.vue'
import A2uiIcon from '../a2ui-icon/a2ui-icon.vue'
import A2uiVideo from '../a2ui-video/a2ui-video.vue'
import A2uiAudioPlayer from '../a2ui-audio-player/a2ui-audio-player.vue'
import A2uiRow from '../a2ui-row/a2ui-row.vue'
import A2uiColumn from '../a2ui-column/a2ui-column.vue'
import A2uiList from '../a2ui-list/a2ui-list.vue'
import A2uiCard from '../a2ui-card/a2ui-card.vue'
import A2uiTabs from '../a2ui-tabs/a2ui-tabs.vue'
import A2uiModal from '../a2ui-modal/a2ui-modal.vue'
import A2uiDivider from '../a2ui-divider/a2ui-divider.vue'
import A2uiButton from '../a2ui-button/a2ui-button.vue'
import A2uiTextField from '../a2ui-text-field/a2ui-text-field.vue'
import A2uiCheckBox from '../a2ui-check-box/a2ui-check-box.vue'
import A2uiChoicePicker from '../a2ui-choice-picker/a2ui-choice-picker.vue'
import A2uiSlider from '../a2ui-slider/a2ui-slider.vue'
import A2uiDateTimeInput from '../a2ui-date-time-input/a2ui-date-time-input.vue'
import { DEFAULT_MESSAGES } from '../../lib/i18n.js'

const props = defineProps({
  session: { type: Object, required: true },
  surfaceId: { type: String, required: true },
  componentId: { type: String, required: true },
  scopePath: { type: String, default: '/' },
  index: { type: Number, default: -1 },
  revision: { type: Number, default: 0 }
})
const messages = inject('a2uiMessages', DEFAULT_MESSAGES)

const themeRef = inject('a2uiTheme', null)
const tabIndex = ref(0)
const modalOpen = ref(false)

const scopeIndex = computed(() => (props.index >= 0 ? props.index : null))

const component = computed(() => {
  // Read revision first: session state is external to Vue reactivity.
  // eslint-disable-next-line no-unused-expressions
  props.revision
  return props.session.resolveComponent(props.surfaceId, props.componentId, props.scopePath, scopeIndex.value)
})

const type = computed(() => (component.value ? component.value.component : ''))
const model = computed(() => (component.value ? component.value.props : {}))
const checks = computed(() => (component.value ? component.value.checks : []))
const checkErrors = computed(() => (component.value ? component.value.checkErrors : []))
const checksPassed = computed(() => (component.value ? component.value.checksPassed : true))
const a11y = computed(() => (component.value ? component.value.accessibility : {}))
const valuePath = computed(() => (component.value ? component.value.bindings.value : null))

const children = computed(() => {
  // eslint-disable-next-line no-unused-expressions
  props.revision
  if (!component.value) return []
  return props.session
    .getChildren(props.surfaceId, props.componentId, props.scopePath, scopeIndex.value)
    .map((child) => {
      const record = props.session.getComponent(props.surfaceId, child.componentId)
      return {
        ...child,
        weight: record && record.weight !== undefined && record.weight !== null ? Number(record.weight) : null
      }
    })
})

const triggerChild = computed(() => {
  // eslint-disable-next-line no-unused-expressions
  props.revision
  return component.value ? props.session.getSingleChild(props.surfaceId, props.componentId, 'trigger', props.scopePath, scopeIndex.value) : null
})
const contentChild = computed(() => {
  // eslint-disable-next-line no-unused-expressions
  props.revision
  return component.value ? props.session.getSingleChild(props.surfaceId, props.componentId, 'content', props.scopePath, scopeIndex.value) : null
})
const cardChild = computed(() => {
  // eslint-disable-next-line no-unused-expressions
  props.revision
  return component.value ? props.session.getSingleChild(props.surfaceId, props.componentId, 'child', props.scopePath, scopeIndex.value) : null
})
const buttonChild = computed(() => cardChild.value)
const buttonContent = computed(() => {
  // eslint-disable-next-line no-unused-expressions
  props.revision
  const child = buttonChild.value
  if (!child) return { label: '', iconName: null, custom: false }
  const record = props.session.getComponent(props.surfaceId, child.componentId)
  if (!record) return { label: '', iconName: null, custom: false }
  const resolved = props.session.resolveComponent(
    props.surfaceId,
    child.componentId,
    child.scopePath,
    child.index
  )
  if (!resolved) return { label: '', iconName: null, custom: false }
  if (record.component === 'Text') {
    return { label: markdownLabel(resolved.props.text), iconName: null, custom: false }
  }
  if (record.component === 'Icon') {
    return { label: '', iconName: resolved.props.name, custom: false }
  }
  return { label: '', iconName: null, custom: true }
})

const tabs = computed(() => {
  const list = model.value && Array.isArray(model.value.tabs) ? model.value.tabs : []
  return list.filter((tab) => tab && tab.child)
})
const safeTabIndex = computed(() => {
  if (!tabs.value.length) return 0
  return Math.min(Math.max(tabIndex.value, 0), tabs.value.length - 1)
})
watch(
  () => tabs.value.length,
  (length) => {
    if (tabIndex.value > Math.max(0, length - 1)) tabIndex.value = Math.max(0, length - 1)
  }
)

function spacing() {
  const theme = themeRef && themeRef.value ? themeRef.value : null
  return theme && theme.spacing ? theme.spacing : { md: '20rpx', sm: '14rpx', lg: '28rpx' }
}

function cellStyle(child, kind, position, length) {
  const style = {}
  const gap = spacing().md || '20rpx'
  if (kind === 'row') {
    style.flex = child.weight !== null && Number.isFinite(child.weight) ? `${child.weight} 1 0` : '0 0 auto'
    style.minWidth = '0'
    if (position < length - 1) style.marginRight = gap
  } else if (kind === 'column') {
    style.width = '100%'
    if (child.weight !== null && Number.isFinite(child.weight)) style.flexGrow = String(child.weight)
    if (position < length - 1) style.marginBottom = gap
  } else if (kind === 'list-horizontal') {
    style.flexShrink = '0'
    if (position < length - 1) style.marginRight = gap
  } else {
    style.width = '100%'
    if (position < length - 1) style.marginBottom = gap
  }
  return style
}

function handleButtonAction() {
  if (!component.value || !checksPassed.value) return
  props.session.dispatchAction(props.surfaceId, props.componentId, props.scopePath, scopeIndex.value)
}

function handleTabsChange(index) {
  tabIndex.value = Number(index) || 0
}

function openModal() {
  modalOpen.value = true
}

function closeModal() {
  modalOpen.value = false
}

function markdownLabel(text) {
  return String(text == null ? '' : text).replace(/[*_`#>]/g, '').trim()
}
</script>

<template>
  <template v-if="component">
    <a2ui-text
      v-if="type === 'Text'"
      :text="model.text"
      :variant="model.variant || 'body'"
      :weight="model.weight"
      :component-id="componentId"
      :a11y="a11y"
    />

    <a2ui-image
      v-else-if="type === 'Image'"
      :url="model.url"
      :description="model.description"
      :fit="model.fit || 'cover'"
      :variant="model.variant || 'mediumFeature'"
      :component-id="componentId"
      :a11y="a11y"
    />

    <a2ui-icon
      v-else-if="type === 'Icon'"
      :name="model.name"
      :size="model.size"
      :color="model.color"
      :a11y="a11y"
    />

    <a2ui-video
      v-else-if="type === 'Video'"
      :url="model.url"
      :poster-url="model.posterUrl"
      :component-id="componentId"
      :a11y="a11y"
    />

    <a2ui-audio-player
      v-else-if="type === 'AudioPlayer'"
      :url="model.url"
      :description="model.description"
      :component-id="componentId"
      :a11y="a11y"
    />

    <a2ui-row
      v-else-if="type === 'Row'"
      :justify="model.justify || 'start'"
      :align="model.align || 'stretch'"
      :component-id="componentId"
      :a11y="a11y"
    >
      <view
        v-for="(child, i) in children"
        :key="child.key"
        class="a2ui-cell"
        :style="cellStyle(child, 'row', i, children.length)"
      >
        <a2ui-node
          :session="session"
          :surface-id="surfaceId"
          :component-id="child.componentId"
          :scope-path="child.scopePath"
          :index="child.index === null ? -1 : child.index"
          :revision="revision"
        />
      </view>
    </a2ui-row>

    <a2ui-column
      v-else-if="type === 'Column'"
      :justify="model.justify || 'start'"
      :align="model.align || 'stretch'"
      :component-id="componentId"
      :a11y="a11y"
    >
      <view
        v-for="(child, i) in children"
        :key="child.key"
        class="a2ui-cell"
        :style="cellStyle(child, 'column', i, children.length)"
      >
        <a2ui-node
          :session="session"
          :surface-id="surfaceId"
          :component-id="child.componentId"
          :scope-path="child.scopePath"
          :index="child.index === null ? -1 : child.index"
          :revision="revision"
        />
      </view>
    </a2ui-column>

    <a2ui-list
      v-else-if="type === 'List'"
      :direction="model.direction || 'vertical'"
      :align="model.align || 'stretch'"
      :component-id="componentId"
      :a11y="a11y"
    >
      <view
        v-for="(child, i) in children"
        :key="child.key"
        class="a2ui-cell"
        :style="cellStyle(child, (model.direction || 'vertical') === 'horizontal' ? 'list-horizontal' : 'list-vertical', i, children.length)"
      >
        <a2ui-node
          :session="session"
          :surface-id="surfaceId"
          :component-id="child.componentId"
          :scope-path="child.scopePath"
          :index="child.index === null ? -1 : child.index"
          :revision="revision"
        />
      </view>
    </a2ui-list>

    <a2ui-card v-else-if="type === 'Card'" :component-id="componentId" :a11y="a11y">
      <a2ui-node
        v-if="cardChild"
        :session="session"
        :surface-id="surfaceId"
        :component-id="cardChild.componentId"
        :scope-path="cardChild.scopePath"
        :index="cardChild.index === null ? -1 : cardChild.index"
        :revision="revision"
      />
    </a2ui-card>

    <a2ui-tabs
      v-else-if="type === 'Tabs'"
      :tabs="tabs"
      :active-index="safeTabIndex"
      :component-id="componentId"
      :a11y="a11y"
      @change="handleTabsChange"
    >
      <view
        v-for="(tab, i) in tabs"
        v-show="i === safeTabIndex"
        :key="i"
        class="a2ui-tab-panel"
      >
        <a2ui-node
          :session="session"
          :surface-id="surfaceId"
          :component-id="tab.child"
          :scope-path="scopePath"
          :index="index"
          :revision="revision"
        />
      </view>
    </a2ui-tabs>

    <a2ui-modal
      v-else-if="type === 'Modal'"
      :open="modalOpen"
      :component-id="componentId"
      :a11y="a11y"
      @open="openModal"
      @close="closeModal"
    >
      <template #trigger>
        <a2ui-node
          v-if="triggerChild"
          :session="session"
          :surface-id="surfaceId"
          :component-id="triggerChild.componentId"
          :scope-path="triggerChild.scopePath"
          :index="triggerChild.index === null ? -1 : triggerChild.index"
          :revision="revision"
        />
      </template>
      <template #content>
        <a2ui-node
          v-if="contentChild"
          :session="session"
          :surface-id="surfaceId"
          :component-id="contentChild.componentId"
          :scope-path="contentChild.scopePath"
          :index="contentChild.index === null ? -1 : contentChild.index"
          :revision="revision"
        />
      </template>
    </a2ui-modal>

    <a2ui-divider
      v-else-if="type === 'Divider'"
      :axis="model.axis || 'horizontal'"
      :a11y="a11y"
    />

    <a2ui-button
      v-else-if="type === 'Button'"
      :child-id="buttonChild ? buttonChild.componentId : null"
      :label="buttonContent.label"
      :icon-name="buttonContent.iconName"
      :variant="model.variant || 'default'"
      :disabled="!checksPassed"
      :loading="false"
      :component-id="componentId"
      :a11y="a11y"
      @action="handleButtonAction"
    >
      <a2ui-node
        v-if="buttonChild && buttonContent.custom"
        :session="session"
        :surface-id="surfaceId"
        :component-id="buttonChild.componentId"
        :scope-path="buttonChild.scopePath"
        :index="buttonChild.index === null ? -1 : buttonChild.index"
        :revision="revision"
      />
    </a2ui-button>

    <a2ui-text-field
      v-else-if="type === 'TextField'"
      :session="session"
      :surface-id="surfaceId"
      :component-id="componentId"
      :value-path="valuePath"
      :label="model.label"
      :value="model.value"
      :placeholder="model.placeholder || ''"
      :variant="model.variant || 'shortText'"
      :errors="checkErrors"
      :a11y="a11y"
    />

    <a2ui-check-box
      v-else-if="type === 'CheckBox'"
      :session="session"
      :surface-id="surfaceId"
      :component-id="componentId"
      :value-path="valuePath"
      :label="model.label"
      :value="model.value"
      :errors="checkErrors"
      :a11y="a11y"
    />

    <a2ui-choice-picker
      v-else-if="type === 'ChoicePicker'"
      :session="session"
      :surface-id="surfaceId"
      :component-id="componentId"
      :value-path="valuePath"
      :label="model.label || ''"
      :options="model.options || []"
      :value="model.value"
      :variant="model.variant || 'mutuallyExclusive'"
      :display-style="model.displayStyle || 'checkbox'"
      :filterable="model.filterable === true"
      :errors="checkErrors"
      :a11y="a11y"
    />

    <a2ui-slider
      v-else-if="type === 'Slider'"
      :session="session"
      :surface-id="surfaceId"
      :component-id="componentId"
      :value-path="valuePath"
      :label="model.label || ''"
      :value="model.value"
      :min="model.min"
      :max="model.max"
      :steps="model.steps"
      :errors="checkErrors"
      :a11y="a11y"
    />

    <a2ui-date-time-input
      v-else-if="type === 'DateTimeInput'"
      :session="session"
      :surface-id="surfaceId"
      :component-id="componentId"
      :value-path="valuePath"
      :label="model.label || ''"
      :value="model.value"
      :enable-date="model.enableDate === true"
      :enable-time="model.enableTime === true"
      :min="model.min"
      :max="model.max"
      :errors="checkErrors"
      :a11y="a11y"
    />

    <view v-else class="a2ui-unknown" :id="'a2ui-unknown-' + componentId">
      <text class="a2ui-unknown-title">{{ messages.unsupportedComponentTitle }}{{ type }}</text>
      <text class="a2ui-unknown-desc">{{ messages.unsupportedComponentDescription }}</text>
    </view>
  </template>
  <view v-else class="a2ui-node-missing"></view>
</template>

<style scoped>
.a2ui-cell {
  box-sizing: border-box;
}
.a2ui-tab-panel {
  width: 100%;
}
.a2ui-node-missing {
  display: none;
}
.a2ui-unknown {
  padding: 24rpx;
  border-radius: var(--a2ui-radius-md, 20rpx);
  background: var(--a2ui-color-warning-soft, #fff7e8);
  border: 1rpx dashed var(--a2ui-color-warning, #d97706);
}
.a2ui-unknown-title {
  display: block;
  font-size: var(--a2ui-font-size-md, 28rpx);
  font-weight: var(--a2ui-font-weight-semibold, 600);
  color: var(--a2ui-color-warning, #d97706);
}
.a2ui-unknown-desc {
  display: block;
  margin-top: 8rpx;
  font-size: var(--a2ui-font-size-sm, 24rpx);
  color: var(--a2ui-color-text-secondary, #475569);
}
</style>
