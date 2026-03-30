<template>
  <div class="exam min-h-screen bg-gray-100 py-8 px-4">
    <div class="max-w-3xl mx-auto">
      <div v-if="!examStarted" class="bg-white rounded-xl shadow-lg p-6">
        <h2 class="text-2xl font-bold mb-6 text-gray-800">模拟考试</h2>

        <div class="mb-6">
          <label class="block text-sm font-medium text-gray-700 mb-2">考试时长</label>
          <div class="grid grid-cols-3 gap-3">
            <button
              v-for="duration in durationOptions"
              :key="duration.value"
              @click="selectedDuration = duration.value"
              class="p-4 border-2 rounded-lg transition-all"
              :class="selectedDuration === duration.value ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-red-300'"
            >
              <div class="font-semibold">{{ duration.label }}</div>
              <div class="text-sm text-gray-500">{{ duration.desc }}</div>
            </button>
          </div>
        </div>

        <div class="mb-6">
          <label class="block text-sm font-medium text-gray-700 mb-2">题目数量（客观题）</label>
          <input
            type="range"
            v-model="questionCount"
            min="10"
            :max="maxAvailable"
            step="10"
            class="w-full"
          />
          <p class="text-sm text-gray-500 mt-1">四级考试通常125题（含听力阅读）</p>
        </div>

        <div class="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h4 class="font-semibold text-yellow-800 mb-2">考试说明</h4>
          <ul class="text-sm text-yellow-700 space-y-1">
            <li>• 考试开始后倒计时立即启动</li>
            <li>• 时间结束后自动交卷</li>
            <li>• 可以提前交卷</li>
            <li>• 错题自动加入错题本</li>
          </ul>
        </div>

        <div class="flex justify-between">
          <button
            @click="goBack"
            class="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            返回首页
          </button>
          <button
            @click="startExam"
            class="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold shadow-lg"
          >
            开始考试
          </button>
        </div>
      </div>

      <div v-else>
        <div class="bg-red-600 text-white rounded-t-xl shadow-md p-4 mb-4">
          <div class="flex justify-between items-center">
            <Timer :seconds="remainingTime" @timeout="autoSubmit" ref="timerRef" />
            <div>
              <span class="text-sm">进度：</span>
              <span class="font-bold">{{ currentIndex + 1 }} / {{ examQuestions.length }}</span>
            </div>
            <button @click="confirmSubmit" class="px-4 py-1 bg-white text-red-600 rounded-lg font-semibold hover:bg-yellow-50">
              提前交卷
            </button>
          </div>
        </div>

        <div class="bg-white rounded-b-xl shadow-lg p-6">
          <QuestionCard
            :question="examQuestions[currentIndex]"
            :current-index="currentIndex"
            :total-questions="examQuestions.length"
            @submit="handleAnswer"
            @prev="prevQuestion"
            @next="nextQuestion"
          />
        </div>
      </div>

      <div v-if="examEnded" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-xl shadow-2xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          <h2 class="text-2xl font-bold mb-6 text-center">考试完成</h2>
          <div class="text-center mb-8">
            <div class="text-7xl font-bold mb-2" :class="scoreColor">{{ score }}分</div>
            <p class="text-gray-600">本次考试成绩</p>
          </div>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div class="text-center p-4 bg-blue-50 rounded-lg">
              <div class="text-2xl font-bold text-blue-700">{{ totalQuestions }}</div>
              <div class="text-sm text-gray-600">总题数</div>
            </div>
            <div class="text-center p-4 bg-green-50 rounded-lg">
              <div class="text-2xl font-bold text-green-700">{{ correctCount }}</div>
              <div class="text-sm text-gray-600">答对</div>
            </div>
            <div class="text-center p-4 bg-red-50 rounded-lg">
              <div class="text-2xl font-bold text-red-700">{{ totalQuestions - correctCount }}</div>
              <div class="text-sm text-gray-600">答错</div>
            </div>
            <div class="text-center p-4 bg-purple-50 rounded-lg">
              <div class="text-2xl font-bold text-purple-700">{{ formatTime(timeSpent) }}</div>
              <div class="text-sm text-gray-600">用时</div>
            </div>
          </div>
          <div class="mb-8 p-4 bg-gray-50 rounded-lg">
            <h3 class="font-semibold mb-2">考试评价</h3>
            <p class="text-gray-700">{{ evaluation }}</p>
          </div>
          <div class="flex gap-3">
            <button @click="retryExam" class="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold">
              重新考试
            </button>
            <button @click="openShareModal" class="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
              分享成绩
            </button>
            <button @click="backToHome" class="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50">
              返回首页
            </button>
          </div>
        </div>
      </div>

      <ShareButton
        ref="shareButtonRef"
        type="exam_result"
        :data="{
          score: score.value,
          totalQuestions: totalQuestions.value,
          correctCount: correctCount.value
        }"
        @shared="onShared"
      />

      <div v-if="showConfirmSubmit" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full mx-4">
          <h3 class="text-xl font-bold mb-4 text-center">确认交卷？</h3>
          <p class="text-gray-600 text-center mb-6">已答题数：{{ answeredCount }} / {{ examQuestions.length }}</p>
          <div class="flex gap-3">
            <button @click="submitExam" class="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
              确认交卷
            </button>
            <button @click="cancelSubmit" class="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              继续答题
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
import Timer from '../components/Timer.vue'
import { loadQuestions, randomSelectQuestions, saveUserRecord, addWrongQuestion, updateStatsAfterSession, getAllQuestions } from '../utils/questionManager'
import { incrementQuestionsPracticed, addStudyTime, markExamTaken } from '../utils/storage'
import ShareButton from '../components/ShareButton.vue'

const router = useRouter()

const durationOptions = [
  { value: 5400, label: '90分钟', desc: '标准时长' },
  { value: 7200, label: '120分钟', desc: '练习模式' }
]

const selectedDuration = ref(5400)
const questionCount = ref(30)

const examStarted = ref(false)
const examEnded = ref(false)
const showConfirmSubmit = ref(false)

const examQuestions = ref([])
const currentIndex = ref(0)
const correctCount = ref(0)
const timeSpent = ref(0)
let timer = null
const remainingTime = ref(5400)

const answeredQuestions = ref(new Set())

const shareButtonRef = ref(null)

const totalQuestions = computed(() => examQuestions.value.length)
const score = computed(() => {
  if (totalQuestions.value === 0) return 0
  return Math.round((correctCount.value / totalQuestions.value) * 100)
})

const answeredCount = computed(() => answeredQuestions.value.size)

const scoreColor = computed(() => {
  const s = score.value
  if (s >= 90) return 'text-green-600'
  if (s >= 80) return 'text-blue-600'
  if (s >= 60) return 'text-yellow-600'
  return 'text-red-600'
})

const maxAvailable = computed(() => getAllQuestions().length)

const evaluation = computed(() => {
  const s = score.value
  if (s >= 90) return '优秀！你对四级知识点掌握得非常扎实。'
  if (s >= 80) return '良好！继续保持，通过考试问题不大。'
  if (s >= 60) return '及格。基本达到要求，但还有提升空间。'
  if (s >= 50) return '需要努力。建议加强薄弱环节的练习。'
  return '需要加强学习。建议系统复习后再来挑战。'
})

onMounted(async () => {
  await loadQuestions()
})

onUnmounted(() => {
  stopTimer()
})

function startTimer() {
  stopTimer()
  timer = setInterval(() => {
    timeSpent.value++
    remainingTime.value--
    if (remainingTime.value <= 0) {
      stopTimer()
      autoSubmit()
    }
  }, 1000)
}

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function startExam() {
  if (questionCount.value > getAllQuestions().length) {
    alert(`题库中只有 ${getAllQuestions().length} 道题`)
    return
  }

  const questions = randomSelectQuestions(questionCount.value)

  if (questions.length === 0) {
    alert('题库中没有足够的题目')
    return
  }

  examQuestions.value = questions
  currentIndex.value = 0
  correctCount.value = 0
  timeSpent.value = 0
  remainingTime.value = selectedDuration.value
  answeredQuestions.value.clear()
  examStarted.value = true
  examEnded.value = false
  showConfirmSubmit.value = false

  // Mark exam as taken for study plan
  markExamTaken()

  startTimer()
}

function handleAnswer(data) {
  const { questionId, userAnswer, isCorrect } = data

  if (!answeredQuestions.value.has(currentIndex.value)) {
    answeredQuestions.value.add(currentIndex.value)
    incrementQuestionsPracticed(1) // Track for study plan

    if (isCorrect) {
      correctCount.value++
    } else {
      addWrongQuestion(questionId)
    }
  }
}

function nextQuestion() {
  if (currentIndex.value < examQuestions.value.length - 1) {
    currentIndex.value++
  }
}

function prevQuestion() {
  if (currentIndex.value > 0) {
    currentIndex.value--
  }
}

function confirmSubmit() {
  showConfirmSubmit.value = true
}

function cancelSubmit() {
  showConfirmSubmit.value = false
}

function submitExam() {
  stopTimer()

  const record = {
    id: `exam_${Date.now()}`,
    date: new Date().toISOString().split('T')[0],
    mode: 'exam',
    totalQuestions: totalQuestions.value,
    correctCount: correctCount.value,
    timeSpent: timeSpent.value,
    sectionStats: []
  }

  saveUserRecord(record)
  updateStatsAfterSession(record)

  examEnded.value = true
  showConfirmSubmit.value = false
}

function autoSubmit() {
  alert('考试时间到，系统自动交卷')
  submitExam()
}

function retryExam() {
  examEnded.value = false
  startExam()
}

function backToHome() {
  router.push('/')
}

function openShareModal() {
  if (shareButtonRef.value) {
    shareButtonRef.value.openModal()
  }
}

function onShared() {
  console.log('Share successful')
  // Could show a success message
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
