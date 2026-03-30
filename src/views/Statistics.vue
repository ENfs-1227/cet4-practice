<template>
  <div class="statistics min-h-screen bg-gray-100 py-8 px-4">
    <div class="max-w-4xl mx-auto">
      <h2 class="text-2xl font-bold mb-6 text-gray-800">学习统计</h2>

      <div v-if="!hasData" class="bg-white rounded-xl shadow-lg p-12 text-center">
        <div class="text-gray-400 mb-4">
          <svg class="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
          </svg>
        </div>
        <p class="text-gray-500 mb-2">暂无学习数据</p>
        <p class="text-sm text-gray-400">开始练习或考试后，这里会显示你的学习统计</p>
      </div>

      <div v-else class="space-y-6">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="bg-white rounded-xl shadow-lg p-4 text-center">
            <div class="text-3xl font-bold text-blue-600">{{ stats.totalQuestions }}</div>
            <div class="text-sm text-gray-600 mt-1">练习题目</div>
          </div>
          <div class="bg-white rounded-xl shadow-lg p-4 text-center">
            <div class="text-3xl font-bold text-green-600">{{ accuracy }}%</div>
            <div class="text-sm text-gray-600 mt-1">正确率</div>
          </div>
          <div class="bg-white rounded-xl shadow-lg p-4 text-center">
            <div class="text-3xl font-bold text-purple-600">{{ vocabStats.totalWordsLearned }}</div>
            <div class="text-sm text-gray-600 mt-1">学习单词</div>
          </div>
          <div class="bg-white rounded-xl shadow-lg p-4 text-center">
            <div class="text-3xl font-bold text-orange-600">{{ vocabStats.streakDays }}天</div>
            <div class="text-sm text-gray-600 mt-1">连续打卡</div>
          </div>
        </div>

        <!-- 词汇学习统计 -->
        <div class="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl shadow-lg p-6 text-white">
          <h3 class="text-lg font-semibold mb-4">📚 词汇学习统计</h3>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="text-center">
              <div class="text-2xl font-bold">{{ vocabStats.totalWordsLearned }}</div>
              <div class="text-sm opacity-80">已学单词</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold">{{ vocabStats.totalMastered }}</div>
              <div class="text-sm opacity-80">掌握单词</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold">{{ vocabStats.totalDays }}</div>
              <div class="text-sm opacity-80">学习天数</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold">{{ vocabStats.streakDays }}</div>
              <div class="text-sm opacity-80">连续打卡</div>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-semibold mb-4 text-gray-800">题型学习进度</h3>
          <div class="space-y-4">
            <div v-for="(progress, section) in sectionProgress" :key="section" class="progress-item">
              <div class="flex justify-between items-center mb-2">
                <span class="text-sm font-medium text-gray-700">{{ section }}</span>
                <span class="text-sm text-gray-500">
                  {{ progress.practiced }} / {{ progress.total }} 题 ({{ progress.percent }}%)
                </span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-3">
                <div class="h-3 rounded-full transition-all" :class="getProgressColor(progress.percent)" :style="{ width: `${progress.percent}%` }"></div>
              </div>
              <div class="text-xs text-gray-500 mt-1">正确率: {{ progress.correctRate }}%</div>
            </div>
          </div>
        </div>

        <div v-if="stats.examHistory && stats.examHistory.length > 0" class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-semibold mb-4 text-gray-800">考试历史</h3>
          <div class="mb-6">
            <div class="flex items-end justify-between gap-2 h-48 px-4 py-2 bg-gray-50 rounded-lg">
              <div v-for="(exam, index) in sortedExams" :key="index" class="flex-1 flex flex-col items-center justify-end group cursor-pointer">
                <div class="w-full max-w-[60px] rounded-t transition-all group-hover:opacity-80" :class="getScoreBarColor(exam.score)" :style="{ height: `${exam.score * 0.8}px` }"></div>
                <div class="text-xs font-semibold mt-2" :class="getScoreTextColor(exam.score)">{{ exam.score }}分</div>
                <div class="text-xs text-gray-400 mt-1 truncate w-full">{{ exam.date.slice(5) }}</div>
              </div>
            </div>
          </div>
          <div class="space-y-2">
            <div v-for="(exam, index) in sortedExams" :key="index" class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <span class="text-sm text-gray-500">第{{ sortedExams.length - index }}次</span>
                <span class="ml-2 text-gray-700">{{ exam.date }}</span>
              </div>
              <div class="flex items-center gap-4">
                <span class="text-sm text-gray-600">用时: {{ formatTime(exam.duration) }}</span>
                <span class="px-3 py-1 rounded-full text-sm font-semibold" :class="getScoreBadgeColor(exam.score)">{{ exam.score }}分</span>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-semibold mb-4 text-gray-800">薄弱题型分析</h3>
          <div v-if="weakSections.length === 0" class="text-center py-8 text-gray-500">
            <p>暂无薄弱题型，继续保持！</p>
          </div>
          <div v-else class="space-y-3">
            <div v-for="section in weakSections" :key="section.name" class="p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
              <div class="flex justify-between items-center mb-2">
                <span class="font-semibold text-red-700">{{ section.name }}</span>
                <span class="text-sm text-red-600">正确率: {{ section.correctRate }}%</span>
              </div>
              <div class="w-full bg-red-100 rounded-full h-2 mb-2">
                <div class="h-2 rounded-full bg-red-500" :style="{ width: `${section.correctRate}%` }"></div>
              </div>
              <p class="text-sm text-red-600">该题型已练习{{ section.practiced }}题，正确率较低，建议重点复习。</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-semibold mb-4 text-gray-800">数据管理</h3>
          <button @click="confirmReset" class="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200">重置所有统计数据</button>
          <p class="text-sm text-gray-500 mt-2">此操作不可恢复，请谨慎操作</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getLearningStats, getSectionStats, resetStats, getAllSections } from '../utils/questionManager'
import { getVocabularyStats } from '../utils/vocabularyManager'

const router = useRouter()

const stats = ref({
  totalQuestions: 0,
  totalCorrect: 0,
  totalDays: 0,
  totalTime: 0,
  sectionProgress: {},
  examHistory: []
})

const sectionStats = ref({})
const vocabStats = ref({
  totalDays: 0,
  totalWordsLearned: 0,
  totalMastered: 0,
  streakDays: 0
})

const hasData = computed(() => stats.value.totalQuestions > 0 || vocabStats.value.totalWordsLearned > 0)

const accuracy = computed(() => {
  if (stats.value.totalQuestions === 0) return 0
  return Math.round((stats.value.totalCorrect / stats.value.totalQuestions) * 100)
})

const sectionProgress = computed(() => {
  const progress = {}
  Object.keys(sectionStats.value).forEach(section => {
    const stat = sectionStats.value[section]
    const practiced = stat.practiced || 0
    const total = stat.total || 1
    const correct = stat.correct || 0
    progress[section] = {
      practiced,
      total,
      percent: Math.round((practiced / total) * 100),
      correctRate: practiced > 0 ? Math.round((correct / practiced) * 100) : 0
    }
  })
  return progress
})

const sortedExams = computed(() => {
  return [...stats.value.examHistory].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10)
})

const weakSections = computed(() => {
  const weak = []
  Object.entries(sectionProgress.value).forEach(([section, data]) => {
    if (data.practiced >= 5 && data.correctRate < 70) {
      weak.push({ name: section, ...data })
    }
  })
  return weak.sort((a, b) => a.correctRate - b.correctRate)
})

function getProgressColor(percent) {
  if (percent >= 80) return 'bg-green-600'
  if (percent >= 50) return 'bg-blue-600'
  if (percent >= 30) return 'bg-yellow-500'
  return 'bg-red-600'
}

function getScoreBarColor(score) {
  if (score >= 90) return 'bg-green-500'
  if (score >= 80) return 'bg-blue-500'
  if (score >= 60) return 'bg-yellow-500'
  return 'bg-red-500'
}

function getScoreTextColor(score) {
  if (score >= 90) return 'text-green-600'
  if (score >= 80) return 'text-blue-600'
  if (score >= 60) return 'text-yellow-600'
  return 'text-red-600'
}

function getScoreBadgeColor(score) {
  if (score >= 90) return 'bg-green-100 text-green-700'
  if (score >= 80) return 'bg-blue-100 text-blue-700'
  if (score >= 60) return 'bg-yellow-100 text-yellow-700'
  return 'bg-red-100 text-red-700'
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

function confirmReset() {
  if (confirm('确定要重置所有统计数据吗？此操作不可恢复。')) {
    resetStats()
    loadData()
  }
}

function loadData() {
  stats.value = getLearningStats()
  sectionStats.value = getSectionStats()
  vocabStats.value = getVocabularyStats()
}

onMounted(() => {
  loadData()
})
</script>
