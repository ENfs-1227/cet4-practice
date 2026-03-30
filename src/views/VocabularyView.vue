<template>
  <div class="vocabulary-practice min-h-screen bg-gradient-to-b from-purple-50 to-pink-100 py-8 px-4">
    <div class="max-w-4xl mx-auto">
      <!-- 页面头部 -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">背单词</h1>
        <p class="text-gray-600">每日坚持，词汇满满</p>
      </div>

      <!-- 进度条 -->
      <div class="bg-white rounded-lg shadow p-4 mb-6">
        <div class="flex justify-between items-center mb-2">
          <span class="text-sm text-gray-600">今日进度</span>
          <span class="text-sm font-semibold text-purple-600">{{ currentIndex + 1 }} / {{ todaysWords.length }}</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-3">
          <div
            class="bg-purple-600 h-3 rounded-full transition-all duration-300"
            :style="{ width: progressPercentage + '%' }"
          ></div>
        </div>
      </div>

      <!-- 单词卡片 -->
      <div v-if="currentWord" class="mb-8">
        <VocabularyCard :word="currentWord" />

        <!-- 学习按钮 -->
        <div class="flex justify-center gap-4 mt-6">
          <button
            @click="markAsUnknown"
            class="px-6 py-3 bg-red-500 text-white rounded-lg shadow hover:bg-red-600 transition-colors flex items-center gap-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            不认识
          </button>
          <button
            @click="markAsKnown"
            class="px-6 py-3 bg-green-500 text-white rounded-lg shadow hover:bg-green-600 transition-colors flex items-center gap-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            记住了
          </button>
        </div>
      </div>

      <!-- 完成界面 -->
      <div v-else class="bg-white rounded-lg shadow-lg p-12 text-center">
        <div class="mb-6">
          <svg class="w-24 h-24 text-green-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <h2 class="text-2xl font-bold text-gray-800 mb-4">今日单词学习完成！</h2>
        <p class="text-gray-600 mb-6">
          你已经学习了 {{ todaysWords.length }} 个单词<br>
          掌握了 {{ todaysWords.length - unknownWords.length }} 个
        </p>
        <button
          @click="restartSession"
          class="px-6 py-3 bg-purple-600 text-white rounded-lg shadow hover:bg-purple-700 transition-colors"
        >
          重新学习
        </button>
      </div>

      <!-- 单词列表 -->
      <div class="bg-white rounded-lg shadow p-6 mt-6" v-if="todaysWords.length > 0">
        <h3 class="text-lg font-semibold mb-4 text-gray-800">单词列表</h3>
        <div class="space-y-2 max-h-96 overflow-y-auto">
          <div
            v-for="(word, index) in todaysWords"
            :key="word.id"
            class="p-3 rounded-lg flex items-center justify-between"
            :class="index === currentIndex ? 'bg-purple-100 border-l-4 border-purple-600' : 'bg-gray-50'"
          >
            <div class="flex items-center gap-3">
              <span class="text-sm font-medium text-gray-500">{{ index + 1 }}</span>
              <div>
                <span class="font-medium text-gray-800">{{ word.word }}</span>
                <span class="text-gray-500 ml-2">{{ word.pronunciation }}</span>
              </div>
            </div>
            <span
              class="px-2 py-1 rounded text-xs font-medium"
              v-if="getWordStatus(word.id) === 'unknown'"
            >
              待复习
            </span>
            <span
              class="px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-700"
              v-else-if="getWordStatus(word.id) === 'known'"
            >
              已掌握
            </span>
            <span
              class="px-2 py-1 rounded text-xs font-medium bg-gray-200 text-gray-600"
              v-else
            >
              未开始
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import VocabularyCard from '../components/VocabularyCard.vue'
import { loadVocabulary, saveVocabularyProgress, getVocabularyProgress } from '../utils/vocabularyManager'
import { incrementWordsStudied } from '../utils/storage'

const todaysWords = ref([])
const currentIndex = ref(0)
const wordStatus = ref({}) // 记录每个单词的学习状态
const unknownWords = ref([])

// 进度百分比
const progressPercentage = computed(() => {
  if (todaysWords.value.length === 0) return 0
  const completed = currentIndex.value
  return Math.round((completed / todaysWords.value.length) * 100)
})

// 当前单词
const currentWord = computed(() => {
  if (currentIndex.value < todaysWords.value.length) {
    return todaysWords.value[currentIndex.value]
  }
  return null
})

// 初始化
onMounted(async () => {
  await initVocabulary()
})

// 初始化词汇学习
async function initVocabulary() {
  // 加载词汇数据
  const allWords = await loadVocabulary()

  // 随机选择20个单词作为今日学习
  const shuffled = [...allWords].sort(() => Math.random() - 0.5)
  todaysWords.value = shuffled.slice(0, Math.min(20, shuffled.length))

  // 加载今日进度
  const today = new Date().toISOString().split('T')[0]
  const progress = getVocabularyProgress(today)

  wordStatus.value = progress.wordStatus || {}
  currentIndex.value = progress.currentIndex || 0

  // 如果今天还没开始，从第一个单词开始
  if (!progress.today) {
    currentIndex.value = 0
    wordStatus.value = {}
  }

  // 跳过已完成的单词
  while (currentIndex.value < todaysWords.value.length) {
    const wordId = todaysWords.value[currentIndex.value].id
    if (wordStatus.value[wordId] === 'known') {
      currentIndex.value++
    } else {
      break
    }
  }
}

// 标记为认识（掌握）
function markAsKnown() {
  if (currentWord.value) {
    const wordId = currentWord.value.id
    wordStatus.value[wordId] = 'known'
    saveCurrentProgress()
    incrementWordsStudied(1) // Track study plan progress
    nextWord()
  }
}

// 标记为不认识
function markAsUnknown() {
  if (currentWord.value) {
    const wordId = currentWord.value.id
    wordStatus.value[wordId] = 'unknown'
    unknownWords.value.push(currentWord.value)
    saveCurrentProgress()
    incrementWordsStudied(1) // Track study plan progress (still studied)
    nextWord()
  }
}

// 保存当前进度
function saveCurrentProgress() {
  const today = new Date().toISOString().split('T')[0]
  const progress = {
    today,
    currentIndex: currentIndex.value,
    wordStatus: wordStatus.value,
    totalStudied: Object.keys(wordStatus.value).length,
    masteredCount: Object.values(wordStatus.value).filter(s => s === 'known').length,
    lastUpdated: new Date().toISOString()
  }
  saveVocabularyProgress(progress)
}

// 下一个单词
function nextWord() {
  currentIndex.value++

  // 如果所有单词都学完了，保存最终进度
  if (currentIndex.value >= todaysWords.value.length) {
    saveCurrentProgress()
  }
}

// 获取单词状态
function getWordStatus(wordId) {
  return wordStatus.value[wordId] || 'pending'
}

// 重新开始今日学习
function restartSession() {
  currentIndex.value = 0
  wordStatus.value = {}
  unknownWords.value = []
  saveCurrentProgress()
}
</script>

<style scoped>
@media (max-width: 640px) {
  .flex.justify-center.gap-4 {
    flex-direction: column;
    gap: 1rem;
  }

  .px-6.py-3 {
    width: 100%;
  }
}
</style>
