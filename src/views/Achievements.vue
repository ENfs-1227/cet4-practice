<template>
  <div class="achievements min-h-screen bg-gradient-to-b from-yellow-50 to-orange-100 py-8 px-4">
    <div class="max-w-4xl mx-auto">
      <!-- 页面头部 -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">学习成就</h1>
        <p class="text-gray-600">记录你的每一次进步</p>
      </div>

      <!-- 成就统计 -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold text-gray-800">成就概览</h2>
          <span class="text-2xl font-bold text-yellow-600">{{ unlockedCount }} / {{ totalCount }}</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-3 mb-4">
          <div class="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full transition-all duration-500" :style="{ width: completionPercentage + '%' }"></div>
        </div>
        <div class="text-sm text-gray-500 text-center">
          已完成 {{ completionPercentage }}% 的成就
        </div>
      </div>

      <!-- 筛选标签 -->
      <div class="bg-white rounded-xl shadow-lg p-4 mb-6">
        <div class="flex flex-wrap gap-2">
          <button
            v-for="category in categories"
            :key="category.value"
            @click="selectedCategory = category.value"
            class="px-4 py-2 rounded-full text-sm font-medium transition-colors"
            :class="selectedCategory === category.value ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
          >
            {{ category.label }}
          </button>
        </div>
      </div>

      <!-- 成就列表 -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="achievement in filteredAchievements"
          :key="achievement.id"
          class="bg-white rounded-xl shadow-lg p-6 transition-all"
          :class="isUnlocked(achievement.id) ? '' : 'opacity-60'"
        >
          <div class="flex items-start justify-between mb-3">
            <div class="text-4xl">{{ achievement.icon }}</div>
            <div v-if="isUnlocked(achievement.id)" class="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
              已解锁
            </div>
            <div v-else class="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
              未解锁
            </div>
          </div>
          <h3 class="text-lg font-semibold text-gray-800 mb-1">{{ achievement.title }}</h3>
          <p class="text-sm text-gray-600 mb-3">{{ achievement.description }}</p>

          <!-- 进度条 -->
          <div v-if="hasProgress(achievement.id)" class="mt-3">
            <div class="flex justify-between text-xs text-gray-500 mb-1">
              <span>{{ getAchievementProgress(achievement.id)?.current }}</span>
              <span>{{ getAchievementProgress(achievement.id)?.threshold }}</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div class="bg-blue-500 h-2 rounded-full transition-all duration-300" :style="{ width: getAchievementProgress(achievement.id)?.percentage + '%' }"></div>
            </div>
          </div>

          <!-- 解锁时间 -->
          <div v-if="isUnlocked(achievement.id)" class="mt-3 text-xs text-gray-400">
            解锁于 {{ formatDate(getUnlockedDate(achievement.id)) }}
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="filteredAchievements.length === 0" class="text-center py-12 text-gray-500">
        <p>该分类下暂无成就</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getAchievements, getAllUnlockedAchievements, getAchievementProgress, ACHIEVEMENT_DEFINITIONS, checkAchievements } from '../utils/storage'

const selectedCategory = ref('all')
const unlockedAchievements = ref([])
const achievementsData = ref(ACHIEVEMENT_DEFINITIONS)

onMounted(() => {
  loadAchievements()
  // Check for new achievements
  const newUnlocks = checkAchievements()
  if (newUnlocks.length > 0) {
    alert('恭喜！你解锁了新的成就：\n' + newUnlocks.map(a => a.message).join('\n'))
  }
  loadAchievements()
})

function loadAchievements() {
  unlockedAchievements.value = getAllUnlockedAchievements()

}
function isUnlocked(achievementId) {
  return unlockedAchievements.value.some(a => a.id === achievementId)
}

function getUnlockedDate(achievementId) {
  const achievements = getAchievements()
  return achievements.unlockedDates[achievementId] || null
}

function hasProgress(achievementId) {
  return getAchievementProgress(achievementId) !== null
}


const categories = computed(() => [
  { value: 'all', label: '全部' },
  { value: 'general', label: '通用' },
  { value: 'vocabulary', label: '词汇' },
  { value: 'practice', label: '练习' },
  { value: 'exam', label: '考试' },
  { value: 'streak', label: '连续打卡' }
])

const filteredAchievements = computed(() => {
  let achievements = Object.values(achievementsData.value)

  if (selectedCategory.value !== 'all') {
    achievements = achievements.filter(a => a.category === selectedCategory.value)
  }

  // Sort by unlocked status (unlocked first) then by id
  return achievements.sort((a, b) => {
    const aUnlocked = isUnlocked(a.id) ? 0 : 1
    const bUnlocked = isUnlocked(b.id) ? 0 : 1
    if (aUnlocked !== bUnlocked) return aUnlocked - bUnlocked
    return a.id.localeCompare(b.id)
  })
})

const totalCount = computed(() => {
  return Object.keys(achievementsData.value).length
})

const unlockedCount = computed(() => {
  return unlockedAchievements.value.length
})

const completionPercentage = computed(() => {
  if (totalCount.value === 0) return 0
  return Math.round((unlockedCount.value / totalCount.value) * 100)
})


function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}
</script>

<style scoped>
.achievement-card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.achievement-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
}
</style>
