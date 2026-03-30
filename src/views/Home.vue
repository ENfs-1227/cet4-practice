<template>
  <div class="home min-h-screen bg-gradient-to-b from-blue-50 to-indigo-100 py-12 px-4">
    <div class="max-w-4xl mx-auto">
      <div class="text-center mb-12">
        <h1 class="text-4xl font-bold text-gray-800 mb-4">CET-4 英语四级练习系统</h1>
        <p class="text-lg text-gray-600">科学备考，高效提分</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div
          class="bg-white rounded-xl shadow-lg p-6 cursor-pointer transform transition-all hover:scale-105 hover:shadow-xl"
          @click="goToVocabulary"
        >
          <div class="flex items-center mb-4">
            <div class="p-3 bg-purple-100 rounded-full mr-4">
              <svg class="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
              </svg>
            </div>
            <div>
              <h3 class="text-xl font-semibold text-gray-800">背单词</h3>
              <p class="text-gray-500 text-sm">每日词汇，积少成多</p>
            </div>
          </div>
          <div class="text-purple-600 font-medium">开始学习 →</div>
        </div>

        <div
          class="bg-white rounded-xl shadow-lg p-6 cursor-pointer transform transition-all hover:scale-105 hover:shadow-xl"
          @click="goToPractice"
        >
          <div class="flex items-center mb-4">
            <div class="p-3 bg-blue-100 rounded-full mr-4">
              <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
              </svg>
            </div>
            <div>
              <h3 class="text-xl font-semibold text-gray-800">题库练习</h3>
              <p class="text-gray-500 text-sm">听力、阅读、词汇语法</p>
            </div>
          </div>
          <div class="text-blue-600 font-medium">开始练习 →</div>
        </div>

        <div
          class="bg-white rounded-xl shadow-lg p-6 cursor-pointer transform transition-all hover:scale-105 hover:shadow-xl"
          @click="goToExam"
        >
          <div class="flex items-center mb-4">
            <div class="p-3 bg-green-100 rounded-full mr-4">
              <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <div>
              <h3 class="text-xl font-semibold text-gray-800">模拟考试</h3>
              <p class="text-gray-500 text-sm">完整流程，真实模拟</p>
            </div>
          </div>
          <div class="text-green-600 font-medium">开始考试 →</div>
        </div>

        <div
          class="bg-white rounded-xl shadow-lg p-6 cursor-pointer transform transition-all hover:scale-105 hover:shadow-xl"
          @click="goToWrongBook"
        >
          <div class="flex items-center mb-4">
            <div class="p-3 bg-red-100 rounded-full mr-4">
              <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
              </svg>
            </div>
            <div>
              <h3 class="text-xl font-semibold text-gray-800">错题本</h3>
              <p class="text-gray-500 text-sm">自动收录，重点突破</p>
            </div>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-red-600 font-medium">查看错题 →</span>
            <span class="bg-red-100 text-red-700 px-2 py-1 rounded-full text-sm" v-if="wrongCount > 0">
              {{ wrongCount }} 道
            </span>
          </div>
        </div>

        <div
          class="bg-white rounded-xl shadow-lg p-6 cursor-pointer transform transition-all hover:scale-105 hover:shadow-xl"
          @click="goToStatistics"
        >
          <div class="flex items-center mb-4">
            <div class="p-3 bg-purple-100 rounded-full mr-4">
              <svg class="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
              </svg>
            </div>
            <div>
              <h3 class="text-xl font-semibold text-gray-800">学习统计</h3>
              <p class="text-gray-500 text-sm">查看进度与分析</p>
            </div>
          </div>
          <div class="text-purple-600 font-medium">查看统计 →</div>
        </div>

        <!-- 管理员入口 (仅管理员可见) -->
        <div
          v-if="isAdmin"
          class="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl shadow-lg p-6 cursor-pointer transform transition-all hover:scale-105 hover:shadow-xl"
          @click="goToAdmin"
        >
          <div class="flex items-center mb-4">
            <div class="p-3 bg-gray-700 rounded-full mr-4">
              <svg class="w-8 h-8 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
            </div>
            <div>
              <h3 class="text-xl font-semibold text-white">管理员控制台</h3>
              <p class="text-gray-300 text-sm">用户统计与数据管理</p>
            </div>
          </div>
          <div class="text-yellow-400 font-medium">进入管理 →</div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-lg p-6 mb-8" v-if="hasAnyData">
        <h3 class="text-lg font-semibold mb-4 text-gray-800">学习概况</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="text-center p-3 bg-blue-50 rounded-lg">
            <div class="text-2xl font-bold text-blue-700">{{ stats.totalQuestions }}</div>
            <div class="text-sm text-gray-600">练习题目</div>
          </div>
          <div class="text-center p-3 bg-green-50 rounded-lg">
            <div class="text-2xl font-bold text-green-700">{{ accuracy }}%</div>
            <div class="text-sm text-gray-600">正确率</div>
          </div>
          <div class="text-center p-3 bg-purple-50 rounded-lg">
            <div class="text-2xl font-bold text-purple-700">{{ vocabStats.totalWordsLearned }}</div>
            <div class="text-sm text-gray-600">学习单词</div>
          </div>
          <div class="text-center p-3 bg-orange-50 rounded-lg">
            <div class="text-2xl font-bold text-orange-700">{{ vocabStats.streakDays }}天</div>
            <div class="text-sm text-gray-600">连续打卡</div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-lg p-6" v-if="stats.examHistory && stats.examHistory.length > 0">
        <h3 class="text-lg font-semibold mb-4 text-gray-800">最近考试</h3>
        <div class="space-y-3">
          <div
            v-for="(exam, index) in recentExams"
            :key="index"
            class="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
          >
            <div>
              <span class="text-sm text-gray-500">{{ exam.date }}</span>
            </div>
            <div class="flex items-center gap-4">
              <span class="text-sm text-gray-600">用时: {{ formatTime(exam.duration) }}</span>
              <span
                class="px-3 py-1 rounded-full text-sm font-semibold"
                :class="getScoreColor(exam.score)"
              >
                {{ exam.score }}分
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { getLearningStats, getWrongBook } from '../utils/questionManager'
import { getVocabularyStats } from '../utils/vocabularyManager'

const router = useRouter()
const authStore = useAuthStore()

const stats = ref({
  totalQuestions: 0,
  totalCorrect: 0,
  totalDays: 0,
  totalTime: 0,
  sectionProgress: {},
  examHistory: []
})

const vocabStats = ref({
  totalDays: 0,
  totalWordsLearned: 0,
  totalMastered: 0,
  streakDays: 0
})

const wrongCount = ref(0)

const hasAnyData = computed(() => {
  return stats.value.totalQuestions > 0 || vocabStats.value.totalWordsLearned > 0
})

const accuracy = computed(() => {
  if (stats.value.totalQuestions === 0) return 0
  return Math.round((stats.value.totalCorrect / stats.value.totalQuestions) * 100)
})

const recentExams = computed(() => {
  return [...stats.value.examHistory]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3)
})

const isAdmin = computed(() => authStore.isAdmin)

function goToVocabulary() {
  router.push('/vocabulary')
}

function goToPractice() {
  router.push('/practice')
}

function goToExam() {
  router.push('/exam')
}

function goToWrongBook() {
  router.push('/wrong')
}

function goToStatistics() {
  router.push('/statistics')
}

function goToAdmin() {
  router.push('/admin')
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

function getScoreColor(score) {
  if (score >= 90) return 'bg-green-100 text-green-700'
  if (score >= 80) return 'bg-blue-100 text-blue-700'
  if (score >= 60) return 'bg-yellow-100 text-yellow-700'
  return 'bg-red-100 text-red-700'
}

onMounted(() => {
  stats.value = getLearningStats()
  vocabStats.value = getVocabularyStats()
  const wrongBook = getWrongBook()
  wrongCount.value = wrongBook.length
})
</script>
