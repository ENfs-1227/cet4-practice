<template>
  <div class="wrong-book min-h-screen bg-gray-100 py-8 px-4">
    <div class="max-w-3xl mx-auto">
      <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-2xl font-bold text-gray-800">错题本</h2>
          <button @click="clearAll" class="text-sm text-red-600 hover:text-red-700" v-if="wrongQuestions.length > 0">清空错题本</button>
        </div>

        <div v-if="wrongQuestions.length === 0" class="text-center py-12">
          <div class="text-gray-400 mb-4">
            <svg class="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <p class="text-gray-500">暂无错题，继续保持！</p>
        </div>

        <div v-else class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="text-center p-3 bg-red-50 rounded-lg">
            <div class="text-2xl font-bold text-red-600">{{ wrongQuestions.length }}</div>
            <div class="text-sm text-gray-600">总错题数</div>
          </div>
          <div class="text-center p-3 bg-blue-50 rounded-lg">
            <div class="text-2xl font-bold text-blue-600">{{ masteredCount }}</div>
            <div class="text-sm text-gray-600">已掌握</div>
          </div>
          <div class="text-center p-3 bg-orange-50 rounded-lg">
            <div class="text-2xl font-bold text-orange-600">{{ unmasteredCount }}</div>
            <div class="text-sm text-gray-600">待加强</div>
          </div>
          <div class="text-center p-3 bg-green-50 rounded-lg">
            <div class="text-2xl font-bold text-green-600">{{ todayWrongCount }}</div>
            <div class="text-sm text-gray-600">今日错题</div>
          </div>
        </div>
      </div>

      <div v-if="wrongQuestions.length > 0" class="bg-white rounded-xl shadow-lg p-4 mb-6">
        <div class="flex flex-wrap gap-3">
          <select v-model="filterSection" class="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
            <option value="all">全部题型</option>
            <option v-for="section in sections" :key="section" :value="section">{{ section }}</option>
          </select>
          <select v-model="filterMastered" class="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
            <option value="all">全部状态</option>
            <option value="mastered">已掌握</option>
            <option value="unmastered">未掌握</option>
          </select>
          <select v-model="sortBy" class="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
            <option value="date">按时间</option>
            <option value="wrongCount">按错误次数</option>
          </select>
        </div>
      </div>

      <div v-if="filteredWrongQuestions.length > 0" class="space-y-4">
        <div v-for="item in filteredWrongQuestions" :key="item.questionId" class="bg-white rounded-xl shadow-lg p-6">
          <div class="flex justify-between items-start mb-3">
            <div class="flex items-center gap-2">
              <span class="px-2 py-1 text-xs rounded-full" :class="item.mastered ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'">
                {{ item.mastered ? '已掌握' : '未掌握' }}
              </span>
              <span class="text-sm text-gray-500">{{ item.section }}</span>
              <span class="text-sm text-gray-400">错{{ item.wrongCount }}次</span>
            </div>
            <div class="flex gap-2">
              <button @click="retryQuestion(item.questionId)" class="px-3 py-1 text-sm bg-blue-100 text-blue-600 rounded hover:bg-blue-200">重做</button>
              <button @click="toggleMastered(item.questionId, !item.mastered)" class="px-3 py-1 text-sm" :class="item.mastered ? 'bg-orange-100 text-orange-600 hover:bg-orange-200' : 'bg-green-100 text-green-600 hover:bg-green-200'">
                {{ item.mastered ? '标记未掌握' : '标记掌握' }}
              </button>
              <button @click="removeWrongItem(item.questionId)" class="px-3 py-1 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200">移除</button>
            </div>
          </div>

          <div class="text-gray-800 mb-3">{{ item.question }}</div>

          <div v-if="item.type === 'choice' || item.type === 'listening' || item.type === 'vocabulary'" class="space-y-1 mb-3">
            <div v-for="(option, index) in item.options" :key="index" class="flex items-center text-sm">
              <span class="mr-2">{{ option.charAt(0) }}</span>
              <span :class="index === item.answer ? 'text-green-600 font-semibold' : ''">{{ option.substring(2) }}</span>
              <span v-if="index === item.answer" class="ml-2 text-green-600">✓</span>
            </div>
          </div>

          <div v-if="item.type === 'reading' && item.passage" class="p-3 bg-gray-50 rounded-lg border-l-4 border-blue-500">
            <p class="text-sm text-gray-700 whitespace-pre-wrap mb-2">{{ item.passage }}</p>
          </div>

          <div class="p-3 bg-gray-50 rounded-lg border-l-4 border-blue-500">
            <p class="text-sm">
              <span class="font-semibold text-gray-700">正确答案：</span>
              <span class="text-green-600">{{ getAnswerText(item) }}</span>
            </p>
            <p class="text-sm mt-2">
              <span class="font-semibold text-gray-700">解析：</span>
              <span class="text-gray-600">{{ item.explanation }}</span>
            </p>
          </div>
        </div>
      </div>

      <div v-if="retryMode" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-xl shadow-2xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-xl font-bold">错题重做</h2>
            <button @click="exitRetry" class="text-gray-500 hover:text-gray-700">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <div class="mb-4 text-sm text-gray-600">第 {{ retryIndex + 1 }} / {{ retryQuestions.length }} 题</div>
          <QuestionCard
            v-if="retryQuestions.length > 0"
            :question="retryQuestions[retryIndex]"
            :current-index="retryIndex"
            :total-questions="retryQuestions.length"
            @submit="handleRetryAnswer"
            @prev="retryPrev"
            @next="retryNext"
          />
        </div>
      </div>

      <div v-if="retryEnded" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
          <h2 class="text-2xl font-bold mb-4 text-center">重做完成</h2>
          <div class="text-center mb-6">
            <div class="text-5xl font-bold mb-2" :class="retryScoreColor">{{ retryScore }}%</div>
            <p class="text-gray-600">正确率</p>
          </div>
          <div class="space-y-3 mb-6">
            <div class="flex justify-between">
              <span class="text-gray-600">总题数</span>
              <span class="font-semibold">{{ retryTotal }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">答对</span>
              <span class="font-semibold text-green-600">{{ retryCorrect }}</span>
            </div>
          </div>
          <button @click="exitRetry" class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">确定</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import QuestionCard from '../components/QuestionCard.vue'
import { getWrongBook, removeWrongQuestion as removeWrong, markQuestionMastered, loadQuestions, getAllSections } from '../utils/questionManager'

const router = useRouter()

const wrongQuestions = ref([])
const sections = ref([])
const allQuestionsMap = ref({})

const filterSection = ref('all')
const filterMastered = ref('all')
const sortBy = ref('date')

const retryMode = ref(false)
const retryQuestions = ref([])
const retryIndex = ref(0)
const retryCorrect = ref(0)
const retryEnded = ref(false)
const retryTotal = ref(0)

const filteredWrongQuestions = computed(() => {
  let filtered = wrongQuestions.value

  if (filterSection.value !== 'all') {
    filtered = filtered.filter(item => item.section === filterSection.value)
  }

  if (filterMastered.value === 'mastered') {
    filtered = filtered.filter(item => item.mastered)
  } else if (filterMastered.value === 'unmastered') {
    filtered = filtered.filter(item => !item.mastered)
  }

  filtered = [...filtered].sort((a, b) => {
    if (sortBy.value === 'date') {
      return new Date(b.lastWrongDate) - new Date(a.lastWrongDate)
    } else if (sortBy.value === 'wrongCount') {
      return b.wrongCount - a.wrongCount
    }
    return 0
  })

  filtered = filtered.map(item => {
    const question = allQuestionsMap.value[item.questionId]
    return question ? { ...item, ...question } : item
  })

  return filtered
})

const masteredCount = computed(() => wrongQuestions.value.filter(w => w.mastered).length)
const unmasteredCount = computed(() => wrongQuestions.value.filter(w => !w.mastered).length)
const todayWrongCount = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return wrongQuestions.value.filter(w => w.lastWrongDate === today).length
})

const retryScore = computed(() => {
  if (retryTotal.value === 0) return 0
  return Math.round((retryCorrect.value / retryTotal.value) * 100)
})

const retryScoreColor = computed(() => {
  const s = retryScore.value
  if (s >= 90) return 'text-green-600'
  if (s >= 80) return 'text-blue-600'
  if (s >= 60) return 'text-yellow-600'
  return 'text-red-600'
})

function getAnswerText(item) {
  if (item.type !== 'choice' && item.type !== 'listening' && item.type !== 'vocabulary') return ''
  if (!item.options) return item.answer
  return item.options[item.answer].substring(2)
}

function loadData() {
  wrongQuestions.value = getWrongBook()

  const questions = loadQuestions()
  allQuestionsMap.value = {}
  questions.forEach(q => {
    allQuestionsMap.value[q.id] = q
  })

  wrongQuestions.value = wrongQuestions.value.map(item => {
    const question = allQuestionsMap.value[item.questionId]
    return question ? { ...item, ...question } : item
  })
}

function removeWrongItem(questionId) {
  if (confirm('确定要移除这道错题吗？')) {
    removeWrong(questionId)
    loadData()
  }
}

function toggleMastered(questionId, mastered) {
  markQuestionMastered(questionId, mastered)
  loadData()
}

function clearAll() {
  if (confirm('确定要清空所有错题吗？此操作不可恢复。')) {
    localStorage.removeItem('cet4_wrong_questions')
    loadData()
  }
}

function retryQuestion(questionId) {
  const allWrong = wrongQuestions.value.filter(item => item.type === 'choice' || item.type === 'listening' || item.type === 'vocabulary')
  if (allWrong.length === 0) {
    alert('没有选择题错题可重做')
    return
  }

  retryQuestions.value = allWrong.map(item => allQuestionsMap.value[item.questionId]).filter(q => q)
  retryIndex.value = 0
  retryCorrect.value = 0
  retryTotal.value = retryQuestions.value.length
  retryEnded.value = false
  retryMode.value = true
}

function handleRetryAnswer(data) {
  const { isCorrect } = data
  if (isCorrect) {
    retryCorrect.value++
  }
}

function retryNext() {
  if (retryIndex.value < retryQuestions.value.length - 1) {
    retryIndex.value++
  } else {
    retryEnded.value = true
  }
}

function retryPrev() {
  if (retryIndex.value > 0) {
    retryIndex.value--
  }
}

function exitRetry() {
  retryMode.value = false
  retryEnded.value = false
  loadData()
}

onMounted(() => {
  loadData()
  sections.value = getAllSections()
})
</script>
