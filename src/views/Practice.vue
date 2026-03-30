<template>
  <div class="practice min-h-screen bg-gray-100 py-8 px-4">
    <div class="max-w-3xl mx-auto">
      <div v-if="!practiceStarted" class="bg-white rounded-xl shadow-lg p-6">
        <h2 class="text-2xl font-bold mb-6 text-gray-800">题库练习设置</h2>

        <div class="mb-6">
          <label class="block text-sm font-medium text-gray-700 mb-2">题型</label>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
            <button
              v-for="section in sections"
              :key="section"
              @click="selectedSections = selectedSections.includes(section) ? selectedSections.filter(s => s !== section) : [...selectedSections, section]"
              class="p-3 border-2 rounded-lg transition-all text-sm"
              :class="selectedSections.includes(section) ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'"
            >
              {{ section }}
            </button>
          </div>
        </div>

        <div class="mb-6">
          <label class="block text-sm font-medium text-gray-700 mb-2">难度</label>
          <div class="flex gap-3">
            <button
              v-for="diff in difficultyOptions"
              :key="diff.value"
              @click="selectedDifficulty = diff.value"
              class="px-4 py-2 border-2 rounded-lg transition-all"
              :class="selectedDifficulty === diff.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'"
            >
              {{ diff.label }}
            </button>
          </div>
        </div>

        <div class="mb-6">
          <label class="block text-sm font-medium text-gray-700 mb-2">练习模式</label>
          <div class="grid grid-cols-2 gap-3">
            <button
              v-for="mode in modes"
              :key="mode.value"
              @click="selectedMode = mode.value"
              class="p-3 border-2 rounded-lg transition-all"
              :class="selectedMode === mode.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'"
            >
              {{ mode.label }}
            </button>
          </div>
        </div>

        <div class="mb-6" v-if="selectedMode !== 'sequential'">
          <label class="block text-sm font-medium text-gray-700 mb-2">题目数量</label>
          <input
            type="range"
            v-model="questionCount"
            min="5"
            :max="maxQuestions"
            step="5"
            class="w-full"
          />
          <div class="text-center text-blue-600 font-semibold mt-2">{{ questionCount }} 题</div>
        </div>

        <div class="flex justify-between">
          <button
            @click="goBack"
            class="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            返回首页
          </button>
          <button
            @click="startPractice"
            class="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold shadow-lg"
          >
            开始练习
          </button>
        </div>
      </div>

      <div v-else>
        <div class="bg-white rounded-t-xl shadow-md p-4 mb-4">
          <div class="flex justify-between items-center">
            <div>
              <span class="text-gray-600">进度：</span>
              <span class="font-semibold">{{ currentIndex + 1 }} / {{ practiceQuestions.length }}</span>
            </div>
            <div>
              <span class="text-gray-600">已答对：</span>
              <span class="font-semibold text-green-600">{{ correctCount }}</span>
              <span class="text-gray-400 mx-2">|</span>
              <span class="text-gray-600">错题：</span>
              <span class="font-semibold text-red-600">{{ wrongCountInSession }}</span>
            </div>
            <button
              @click="endPractice"
              class="px-4 py-1 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
            >
              结束练习
            </button>
          </div>
        </div>

        <div class="bg-white rounded-b-xl shadow-lg p-6">
          <QuestionCard
            :question="practiceQuestions[currentIndex]"
            :current-index="currentIndex"
            :total-questions="practiceQuestions.length"
            @submit="handleAnswer"
            @prev="prevQuestion"
            @next="nextQuestion"
          />
        </div>
      </div>

      <div v-if="practiceEnded" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
          <h2 class="text-2xl font-bold mb-4 text-center">练习完成！</h2>
          <div class="text-center mb-6">
            <div class="text-6xl font-bold mb-2" :class="scoreColor">{{ score }}%</div>
            <p class="text-gray-600">正确率</p>
          </div>
          <div class="space-y-3 mb-6">
            <div class="flex justify-between">
              <span class="text-gray-600">总题数</span>
              <span class="font-semibold">{{ totalQuestions }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">答对题数</span>
              <span class="font-semibold text-green-600">{{ correctCount }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">用时</span>
              <span class="font-semibold">{{ formatTime(timeSpent) }}</span>
            </div>
          </div>
          <div class="flex gap-3">
            <button
              @click="restartPractice"
              class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              再来一次
            </button>
            <button
              @click="backToHome"
              class="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              返回首页
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import QuestionCard from '../components/QuestionCard.vue'
import { loadQuestions, randomSelectQuestions, getQuestionsBySection, saveUserRecord, addWrongQuestion, updateStatsAfterSession, getAllSections } from '../utils/questionManager'
import { incrementQuestionsPracticed, addStudyTime } from '../utils/storage'

const router = useRouter()

const sections = ref([])
const allQuestions = ref([])

const modes = [
  { value: 'random', label: '随机练习' },
  { value: 'sequential', label: '顺序练习' }
]

const difficultyOptions = [
  { value: 'all', label: '全部' },
  { value: 1, label: '简单' },
  { value: 2, label: '中等' },
  { value: 3, label: '困难' }
]

const selectedSections = ref(['听力', '阅读'])
const selectedDifficulty = ref('all')
const selectedMode = ref('random')
const questionCount = ref(20)

const practiceStarted = ref(false)
const practiceEnded = ref(false)

const practiceQuestions = ref([])
const currentIndex = ref(0)
const correctCount = ref(0)
const wrongCountInSession = ref(0)
const timeSpent = ref(0)
let timer = null

// Track which questions have been counted for progress
const trackedQuestions = ref(new Set())

const totalQuestions = computed(() => practiceQuestions.value.length)
const score = computed(() => {
  if (totalQuestions.value === 0) return 0
  return Math.round((correctCount.value / totalQuestions.value) * 100)
})

const scoreColor = computed(() => {
  const s = score.value
  if (s >= 90) return 'text-green-600'
  if (s >= 80) return 'text-blue-600'
  if (s >= 60) return 'text-yellow-600'
  return 'text-red-600'
})

const maxQuestions = computed(() => {
  let qs = allQuestions.value
  if (selectedSections.value.length > 0) {
    qs = qs.filter(q => selectedSections.value.includes(q.section))
  }
  if (selectedDifficulty.value !== 'all') {
    qs = qs.filter(q => q.difficulty === parseInt(selectedDifficulty.value))
  }
  return qs.length
})

onMounted(async () => {
  await loadQuestions()
  allQuestions.value = getAllQuestions()
  sections.value = getAllSections()
})

onUnmounted(() => {
  stopTimer()
})

function startTimer() {
  stopTimer()
  timer = setInterval(() => {
    timeSpent.value++
    // Track study time every minute
    if (timeSpent.value % 60 === 0) {
      addStudyTime(1)
    }
  }, 1000)
}

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function goBack() {
  router.push('/')
}

function startPractice() {
  if (selectedSections.value.length === 0) {
    alert('请至少选择一个题型')
    return
  }

  let questions = []

  if (selectedMode.value === 'random') {
    questions = randomSelectQuestions(questionCount.value, {
      section: selectedSections.value,
      difficulty: selectedDifficulty.value === 'all' ? null : parseInt(selectedDifficulty.value)
    })
  } else if (selectedMode.value === 'sequential') {
    questions = allQuestions.value
      .filter(q => selectedSections.value.includes(q.section))
      .filter(q => selectedDifficulty.value === 'all' || q.difficulty === parseInt(selectedDifficulty.value))
      .sort((a, b) => a.id - b.id)
      .slice(0, questionCount.value)
  }

  if (questions.length === 0) {
    alert('没有符合条件的题目')
    return
  }

  practiceQuestions.value = questions
  currentIndex.value = 0
  correctCount.value = 0
  wrongCountInSession.value = 0
  timeSpent.value = 0
  practiceStarted.value = true
  practiceEnded.value = false
  trackedQuestions.value.clear()

  startTimer()
}

function handleAnswer(data) {
  const { questionId, userAnswer, isCorrect } = data

  // Track questions practiced (only count each question once)
  if (!trackedQuestions.value.has(questionId)) {
    trackedQuestions.value.add(questionId)
    incrementQuestionsPracticed(1)
  }

  if (isCorrect) {
    correctCount.value++
  } else {
    wrongCountInSession.value++
    addWrongQuestion(questionId)
  }
}

function nextQuestion() {
  if (currentIndex.value < practiceQuestions.value.length - 1) {
    currentIndex.value++
  }
}

function prevQuestion() {
  if (currentIndex.value > 0) {
    currentIndex.value--
  }
}

function endPractice() {
  stopTimer()

  const record = {
    id: `record_${Date.now()}`,
    date: new Date().toISOString().split('T')[0],
    mode: 'practice',
    totalQuestions: totalQuestions.value,
    correctCount: correctCount.value,
    timeSpent: timeSpent.value,
    sectionStats: calculateSectionStats()
  }

  saveUserRecord(record)
  updateStatsAfterSession(record)

  practiceEnded.value = true
}

function calculateSectionStats() {
  const stats = {}
  const sectionsMap = {}

  practiceQuestions.value.forEach((q, idx) => {
    if (!sectionsMap[q.section]) {
      sectionsMap[q.section] = { section: q.section, total: 0, correct: 0 }
    }
    sectionsMap[q.section].total++
  })

  return Object.values(sectionsMap)
}

function restartPractice() {
  practiceEnded.value = false
  startPractice()
}

function backToHome() {
  router.push('/')
}

function formatTime(seconds) {
  if (!seconds) return '0分钟'
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (hours > 0) {
    return `${hours}小时${minutes}分钟`
  }
  return `${minutes}分钟`
}
</script>

<style scoped>
.practice {
  min-height: calc(100vh - 64px);
}
</style>
