<template>
  <div class="favorites min-h-screen bg-gray-100 py-8 px-4">
    <div class="max-w-3xl mx-auto">
      <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-2xl font-bold text-gray-800">收藏题目</h2>
          <button @click="clearAll" class="text-sm text-red-600 hover:text-red-700" v-if="favoriteQuestions.length > 0">清空收藏</button>
        </div>

        <div v-if="favoriteQuestions.length === 0" class="text-center py-12">
          <div class="text-gray-400 mb-4">
            <svg class="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
            </svg>
          </div>
          <p class="text-gray-500">还没有收藏题目</p>
          <p class="text-gray-400 text-sm mt-2">在练习或考试中点击心形图标收藏题目</p>
        </div>

        <div v-else class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="text-center p-3 bg-red-50 rounded-lg">
            <div class="text-2xl font-bold text-red-600">{{ favoriteQuestions.length }}</div>
            <div class="text-sm text-gray-600">收藏题目</div>
          </div>
          <div class="text-center p-3 bg-blue-50 rounded-lg">
            <div class="text-2xl font-bold text-blue-600">{{ sections.length }}</div>
            <div class="text-sm text-gray-600">涵盖题型</div>
          </div>
          <div class="text-center p-3 bg-purple-50 rounded-lg">
            <div class="text-2xl font-bold text-purple-600">{{ todayAdded }}</div>
            <div class="text-sm text-gray-600">今日新增</div>
          </div>
          <div class="text-center p-3 bg-green-50 rounded-lg">
            <div class="text-2xl font-bold text-green-600">{{ masteredCount }}</div>
            <div class="text-sm text-gray-600">已掌握</div>
          </div>
        </div>
      </div>

      <div v-if="favoriteQuestions.length > 0" class="bg-white rounded-xl shadow-lg p-4 mb-6">
        <div class="flex flex-wrap gap-3">
          <select v-model="filterSection" class="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
            <option value="all">全部题型</option>
            <option v-for="section in sections" :key="section" :value="section">{{ section }}</option>
          </select>
          <button
            @click="startPractice"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            v-if="filteredQuestions.length > 0"
          >
            开始练习收藏 ({{ filteredQuestions.length }}题)
          </button>
        </div>
      </div>

      <div v-if="filteredQuestions.length > 0" class="space-y-4">
        <div v-for="item in filteredQuestions" :key="item.id" class="bg-white rounded-xl shadow-lg p-6">
          <div class="flex justify-between items-start mb-3">
            <div class="flex items-center gap-2">
              <span class="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700">
                {{ getSectionName(item.section) }}
                <span v-if="item.subtype"> · {{ getSubtypeName(item.subtype) }}</span>
              </span>
            </div>
            <div class="flex gap-2">
              <button @click="handleToggleFavorite(item.id)" class="px-3 py-1 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200">
                取消收藏
              </button>
              <button @click="retryQuestion(item.id)" class="px-3 py-1 text-sm bg-blue-100 text-blue-600 rounded hover:bg-blue-200">
                单独练习
              </button>
            </div>
          </div>

          <div class="text-gray-800 mb-3 whitespace-pre-wrap">{{ item.question }}</div>

          <div v-if="item.type === 'listening' && item.audio" class="mb-3">
            <AudioPlayer :src="getAudioUrl(item.audio)" :duration="item.audioDuration" />
          </div>

          <div v-if="item.type === 'reading' && item.passage" class="mb-3">
            <div class="p-3 bg-gray-50 rounded-lg border">
              <p class="text-gray-700 text-sm whitespace-pre-wrap">{{ item.passage }}</p>
            </div>
          </div>

          <div v-if="item.type === 'reading' && item.subtype === 'banked_cloze'" class="mb-3">
            <div v-for="(blank, index) in item.blanks" :key="index" class="mb-2">
              <span class="inline-block w-8 text-center font-semibold text-sm">{{ blank.position + 1 }}.</span>
              <span class="text-sm text-gray-600">(选词填空)</span>
            </div>
          </div>

          <div v-if="item.type !== 'reading' || item.subtype !== 'banked_cloze'" class="space-y-1 mb-3">
            <div
              v-for="(option, idx) in item.options"
              :key="idx"
              class="flex items-center text-sm p-2 rounded"
            >
              <span class="w-8 font-medium text-center">{{ option.charAt(0) }}</span>
              <span class="text-gray-700">{{ option.substring(2) }}</span>
            </div>
          </div>

          <div class="flex items-center gap-4 text-sm text-gray-500">
            <span>{{ getSectionName(item.section) }}</span>
            <span v-if="item.explanation">有解析</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getFavoriteQuestions, toggleFavorite as toggleQuestionFavorite } from '../utils/questionManager'
import AudioPlayer from '../components/AudioPlayer.vue'

const router = useRouter()

const favoriteQuestions = ref([])
const filterSection = ref('all')

onMounted(() => {
  loadFavorites()
})

function loadFavorites() {
  favoriteQuestions.value = getFavoriteQuestions()
}

const sections = computed(() => {
  const uniqueSections = new Set(favoriteQuestions.value.map(q => q.section))
  return Array.from(uniqueSections).sort()
})

const filteredQuestions = computed(() => {
  let questions = favoriteQuestions.value

  if (filterSection.value !== 'all') {
    questions = questions.filter(q => q.section === filterSection.value)
  }

  return questions
})

const todayAdded = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return favoriteQuestions.value.filter(q => {
    // Since we don't track when favorites were added, this is a placeholder
    // In a full implementation, you'd store timestamp with each favorite
    return true
  }).length
})

const masteredCount = computed(() => {
  // Placeholder - would integrate with wrong book mastery tracking
  return 0
})

function handleToggleFavorite(questionId) {
  toggleQuestionFavorite(questionId)
  loadFavorites()
}

function clearAll() {
  if (confirm('确定要清空所有收藏吗？')) {
    // Directly clear from localStorage
    localStorage.setItem('cet4_favorite_questions', JSON.stringify([]))
    loadFavorites()
  }
}

function retryQuestion(questionId) {
  // Navigate to practice with this specific question
  router.push({
    path: '/practice',
    query: { focus: questionId }
  })
}

function startPractice() {
  router.push({
    path: '/practice',
    query: { favorites: 'true' }
  })
}

function getSectionName(section) {
  const names = {
    '听力': '听力',
    '阅读': '阅读',
    '词汇语法': '词汇语法',
    '写作翻译': '写作翻译'
  }
  return names[section] || section
}

function getSubtypeName(subtype) {
  const names = {
    'short_conversation': '短对话',
    'long_conversation': '长对话',
    'passage': '篇章',
    'banked_cloze': '选词填空',
    'careful_reading': '仔细阅读',
    'matching': '匹配',
    'word_choice': '词汇选择',
    'cloze': '完形填空'
  }
  return names[subtype] || subtype
}

function getAudioUrl(audioPath) {
  return audioPath.startsWith('http') ? audioPath : `/${audioPath}`
}
</script>

<style scoped>
.favorite-btn {
  transition: all 0.2s ease;
}

.favorite-btn:hover {
  transform: scale(1.1);
}
</style>
