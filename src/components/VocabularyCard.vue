<template>
  <div class="vocabulary-card">
    <div
      class="card-inner"
      :class="{ 'is-flipped': isFlipped }"
      @click="toggleFlip"
    >
      <!-- 正面 -->
      <div class="card-front">
        <div class="word-header">
          <h2 class="word-text">{{ word.word }}</h2>
          <span class="phonetic">{{ word.pronunciation }}</span>
        </div>
        <div class="part-of-speech">{{ word.partOfSpeech }}</div>
        <div class="action-buttons" v-if="!isFlipped">
          <button
            @click.stop="speakWord"
            class="audio-btn"
            title="朗读单词"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"/>
            </svg>
          </button>
        </div>
        <div class="hint">
          <span v-if="!isFlipped">点击卡片查看释义，或点击喇叭发音</span>
          <span v-else>点击卡片返回</span>
        </div>
      </div>

      <!-- 背面 -->
      <div class="card-back">
        <div class="meaning-section">
          <h3 class="meaning-title">释义</h3>
          <p class="meaning-text">{{ word.meaning }}</p>
        </div>
        <div class="example-section" v-if="word.example">
          <h3 class="example-title">例句</h3>
          <p class="example-text">{{ word.example }}</p>
          <p class="example-translation">{{ word.exampleTranslation }}</p>
        </div>
        <div class="action-buttons" v-if="isFlipped">
          <button
            @click.stop="speakMeaning"
            class="audio-btn meaning-audio"
            title="朗读释义"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"/>
            </svg>
            <span>朗读释义</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  word: {
    type: Object,
    required: true
  }
})

const isFlipped = ref(false)

function toggleFlip() {
  isFlipped.value = !isFlipped.value
}

// 发音功能
function speakWord() {
  if ('speechSynthesis' in window) {
    // 取消之前的发音
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(props.word.word)
    utterance.lang = 'en-US'
    utterance.rate = 0.8 // 稍慢一点，适合学习
    utterance.volume = 1

    window.speechSynthesis.speak(utterance)
  } else {
    console.warn('Browser does not support speech synthesis')
  }
}

function speakMeaning() {
  if ('speechSynthesis' in window && props.word.meaning) {
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(props.word.meaning)
    utterance.lang = 'zh-CN' // 用中文朗读释义
    utterance.rate = 0.8
    utterance.volume = 1

    window.speechSynthesis.speak(utterance)
  } else {
    console.warn('Browser does not support speech synthesis')
  }
}
</script>

<style scoped>
.vocabulary-card {
  perspective: 1000px;
  width: 100%;
  max-width: 500px;
  height: 350px;
  margin: 0 auto;
}

.card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform 0.6s;
  transform-style: preserve-3d;
  cursor: pointer;
}

.card-inner.is-flipped {
  transform: rotateY(180deg);
}

.card-front,
.card-back {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  border-radius: 16px;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.card-front {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.card-back {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
  transform: rotateY(180deg);
}

.word-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.word-text {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.phonetic {
  font-size: 1.2rem;
  opacity: 0.9;
  font-family: 'Lucida Sans Unicode', 'Arial Unicode MS', sans-serif;
}

.part-of-speech {
  text-align: center;
  font-size: 1.1rem;
  opacity: 0.8;
  margin-bottom: 2rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  align-self: center;
}

.hint {
  text-align: center;
  font-size: 0.9rem;
  opacity: 0.7;
  margin-top: auto;
}

.action-buttons {
  position: absolute;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 0.5rem;
}

.audio-btn {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 20px;
  color: white;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
}

.audio-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.05);
}

.meaning-audio {
  position: relative;
  bottom: auto;
  left: auto;
  transform: none;
  margin-top: 1rem;
}

.meaning-section,
.example-section {
  margin-bottom: 1.5rem;
}

.meaning-title,
.example-title {
  font-size: 0.9rem;
  opacity: 0.8;
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.meaning-text {
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.4;
}

.example-section {
  border-top: 1px solid rgba(255, 255, 255, 0.3);
  padding-top: 1.5rem;
}

.example-text {
  font-size: 1.1rem;
  line-height: 1.6;
  margin-bottom: 0.5rem;
  font-style: italic;
}

.example-translation {
  font-size: 1rem;
  opacity: 0.9;
}

@media (max-width: 640px) {
  .vocabulary-card {
    height: 400px;
  }

  .word-text {
    font-size: 2.5rem;
  }

  .meaning-text {
    font-size: 1.3rem;
  }
}
</style>
