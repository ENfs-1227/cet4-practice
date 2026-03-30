<template>
  <div class="timer p-4 rounded-lg" :class="bgColor">
    <div class="text-center">
      <div class="text-3xl font-bold" :class="textColor">{{ displayTime }}</div>
      <div class="text-sm mt-1" :class="textColorOpacity">{{ label }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted, computed } from 'vue'

const props = defineProps({
  seconds: {
    type: Number,
    required: true
  },
  label: {
    type: String,
    default: '剩余时间'
  }
})

const remaining = ref(props.seconds)
let timer = null

const displayTime = computed(() => {
  const h = Math.floor(remaining.value / 3600)
  const m = Math.floor((remaining.value % 3600) / 60)
  const s = remaining.value % 60

  if (h > 0) {
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
})

const isUrgent = computed(() => remaining.value <= 60)
const isExpired = computed(() => remaining.value <= 0)

const bgColor = computed(() => {
  if (isExpired.value) return 'bg-red-100 border border-red-300'
  if (isUrgent.value) return 'bg-orange-100 border border-orange-300'
  return 'bg-blue-50 border border-blue-200'
})

const textColor = computed(() => {
  if (isExpired.value) return 'text-red-700'
  if (isUrgent.value) return 'text-orange-700'
  return 'text-blue-700'
})

const textColorOpacity = computed(() => {
  if (isExpired.value) return 'text-red-600'
  if (isUrgent.value) return 'text-orange-600'
  return 'text-blue-600'
})

function startTimer() {
  if (timer) clearInterval(timer)
  timer = setInterval(() => {
    if (remaining.value > 0) {
      remaining.value--
    } else {
      clearInterval(timer)
      onTimeout()
    }
  }, 1000)
}

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function resetTimer() {
  stopTimer()
  remaining.value = props.seconds
  startTimer()
}

function onTimeout() {
  emit('timeout')
}

defineExpose({
  startTimer,
  stopTimer,
  resetTimer
})

onUnmounted(() => {
  stopTimer()
})
</script>
