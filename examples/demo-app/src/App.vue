<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'

onLaunch(() => {
  console.log('[A2UI demo] launched')
})
</script>

<style>
page {
  background-color: #f3f6fb;
  color: #0f172a;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Helvetica Neue", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}
view, text, input, textarea, button, image, scroll-view, picker, slider {
  box-sizing: border-box;
}
</style>
