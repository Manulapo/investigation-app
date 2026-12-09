<template>
  <div class="status-bar" aria-hidden="true">
    <span>{{ time }}</span>
    <div class="status-icons">
      <Signal :size="15" />
      <Wifi :size="15" />
      <BatteryFull :size="20" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { BatteryFull, Signal, Wifi } from '@lucide/vue'

const clock = new Intl.DateTimeFormat('it-IT', { hour: '2-digit', minute: '2-digit' })
const time = ref(clock.format(new Date()))
let timer: ReturnType<typeof setInterval>
onMounted(() => {
  timer = setInterval(() => { time.value = clock.format(new Date()) }, 1000)
})
onUnmounted(() => clearInterval(timer))
</script>

<style scoped>
.status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex: none;
  padding: max(0.35rem, env(safe-area-inset-top)) 1.5rem 0.25rem;
  min-height: 1.85rem;
  background: var(--phone-surface);
  color: var(--phone-ink);
  font-size: 0.77rem;
  font-weight: 720;
  font-variant-numeric: tabular-nums;
}
.status-icons { display: flex; align-items: center; gap: 0.32rem; }
</style>
