<template>
  <div class="audio-player mb-4 p-4 bg-gray-100 rounded-lg">
    <div class="flex items-center gap-4 mb-2">
      <button
        @click="togglePlay"
        class="w-12 h-12 flex items-center justify-center bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
      >
        <svg v-if="!isPlaying" class="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 5v14l11-7z"/>
        </svg>
        <svg v-else class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
        </svg>
      </button>

      <div class="flex-1">
        <div class="text-sm font-medium text-gray-700 mb-1">
          听力音频 {{ currentTimeText }} / {{ durationText }}
        </div>
        <div
          class="audio-progress"
          @click="seek"
        >
          <div
            class="audio-progress-bar"
            :style="{ width: `${progress}%` }"
          ></div>
        </div>
      </div>

      <div class="text-sm text-gray-600">
        {{ currentTimeText }}
      </div>
    </div>

    <div class="flex items-center gap-2">
      <button @click="adjustVolume(-0.1)" class="text-gray-600 hover:text-gray-800">-</button>
      <input
        type="range"
        min="0"
        max="1"
        step="0.1"
        v-model="volume"
        @input="updateVolume"
        class="flex-1"
      >
      <button @click="adjustVolume(0.1)" class="text-gray-600 hover:text-gray-800">+</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

const props = defineProps({
  src: {
    type: String,
    required: true
  },
  duration: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['ended'])

const audio = ref(null)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(props.duration)
const volume = ref(1)

const progress = computed(() => {
  if (duration.value === 0) return 0
  return (currentTime.value / duration.value) * 100
})

const currentTimeText = computed(() => formatTime(currentTime.value))
const durationText = computed(() => formatTime(duration.value))

function formatTime(seconds) {
  if (!seconds) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

function togglePlay() {
  if (!audio.value) return

  if (isPlaying.value) {
    audio.value.pause()
  } else {
    audio.value.play()
  }
  isPlaying.value = !isPlaying.value
}

function seek(event) {
  if (!audio.value) return
  const rect = event.currentTarget.getBoundingClientRect()
  const percent = (event.clientX - rect.left) / rect.width
  audio.value.currentTime = percent * duration.value
}

function adjustVolume(delta) {
  const newVolume = Math.max(0, Math.min(1, volume.value + delta))
  volume.value = newVolume
  if (audio.value) {
    audio.value.volume = newVolume
  }
}

function updateVolume() {
  if (audio.value) {
    audio.value.volume = volume.value
  }
}

function onTimeUpdate() {
  if (audio.value) {
    currentTime.value = audio.value.currentTime
    duration.value = audio.value.duration || props.duration
  }
}

function onLoadedMetadata() {
  if (audio.value) {
    duration.value = audio.value.duration
  }
}

function onEnded() {
  isPlaying.value = false
  currentTime.value = 0
  emit('ended')
}

onMounted(() => {
  audio.value = new Audio(props.src)
  audio.value.volume = volume.value
  audio.value.addEventListener('timeupdate', onTimeUpdate)
  audio.value.addEventListener('loadedmetadata', onLoadedMetadata)
  audio.value.addEventListener('ended', onEnded)
})

onUnmounted(() => {
  if (audio.value) {
    audio.value.pause()
    audio.value.removeEventListener('timeupdate', onTimeUpdate)
    audio.value.removeEventListener('loadedmetadata', onLoadedMetadata)
    audio.value.removeEventListener('ended', onEnded)
    audio.value = null
  }
})

watch(() => props.src, () => {
  if (audio.value) {
    audio.value.src = props.src
    audio.value.load()
  }
})
</script>
