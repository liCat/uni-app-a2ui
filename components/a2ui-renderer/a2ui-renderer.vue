<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import A2uiSurface from '../a2ui-surface/a2ui-surface.vue'

const props = defineProps({
  session: { type: Object, required: true },
  theme: { type: [String, Object], default: '' }
})

const revision = ref(props.session && typeof props.session.revision === 'number' ? props.session.revision : 0)
let unsubscribe = null
function bindSession() {
  if (unsubscribe) unsubscribe()
  unsubscribe = null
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

const surfaceIds = computed(() => {
  // eslint-disable-next-line no-unused-expressions
  revision.value
  return props.session && typeof props.session.getSurfaceIds === 'function' ? props.session.getSurfaceIds() : []
})
</script>

<template>
  <view class="a2ui-renderer">
    <a2ui-surface
      v-for="id in surfaceIds"
      :key="id"
      :session="session"
      :surface-id="id"
      :theme="theme"
    />
  </view>
</template>

<style scoped>
.a2ui-renderer {
  display: block;
  width: 100%;
}
</style>
