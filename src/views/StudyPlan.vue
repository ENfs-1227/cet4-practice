<template>
  <div class="study-plan min-h-screen bg-gradient-to-b from-green-50 to-emerald-100 py-8 px-4">
    <div class="max-w-4xl mx-auto">
      <!-- 页面头部 -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">学习计划</h1>
        <p class="text-gray-600">设定目标，坚持打卡</p>
      </div>

      <!-- 今日进度 -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 class="text-xl font-semibold mb-4 text-gray-800">今日进度</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="text-center p-4 bg-blue-50 rounded-lg">
            <div class="text-3xl font-bold text-blue-700">{{ dailyProgress.wordsStudied }} / {{ plan.dailyWordGoal }}</div>
            <div class="text-sm text-gray-600 mt-1">单词学习</div>
            <div class="w-full bg-blue-200 rounded-full h-2 mt-2">
              <div class="bg-blue-600 h-2 rounded-full transition-all duration-300" :style="{ width: wordProgress + '%' }"></div>
            </div>
          </div>
          <div class="text-center p-4 bg-green-50 rounded-lg">
            <div class="text-3xl font-bold text-green-700">{{ dailyProgress.questionsPracticed }} / {{ plan.dailyQuestionGoal }}</div>
            <div class="text-sm text-gray-600 mt-1">题目练习</div>
            <div class="w-full bg-green-200 rounded-full h-2 mt-2">
              <div class="bg-green-600 h-2 rounded-full transition-all duration-300" :style="{ width: questionProgress + '%' }"></div>
            </div>
          </div>
          <div class="text-center p-4 bg-purple-50 rounded-lg">
            <div class="text-3xl font-bold text-purple-700">{{ dailyProgress.studyTime }} / {{ plan.dailyStudyTime }}</div>
            <div class="text-sm text-gray-600 mt-1">学习时长(分)</div>
            <div class="w-full bg-purple-200 rounded-full h-2 mt-2">
              <div class="bg-purple-600 h-2 rounded-full transition-all duration-300" :style="{ width: timeProgress + '%' }"></div>
            </div>
          </div>
          <div class="text-center p-4 bg-orange-50 rounded-lg">
            <div class="text-3xl font-bold text-orange-700">{{ dailyProgress.examTaken ? '✓' : '○' }}</div>
            <div class="text-sm text-gray-600 mt-1">模拟考试</div>
            <div class="text-xs text-gray-500 mt-2">{{ dailyProgress.examTaken ? '已完成' : '未完成' }}</div>
          </div>
        </div>
      </div>

      <!-- 计划设置 -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-semibold text-gray-800">计划设置</h2>
          <button
            @click="editMode = !editMode"
            class="px-4 py-2 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
          >
            {{ editMode ? '取消' : '编辑计划' }}
          </button>
        </div>

        <div v-if="!editMode" class="space-y-4">
          <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <span class="text-gray-700">每日单词目标</span>
            <span class="font-semibold text-blue-600">{{ plan.dailyWordGoal }} 个</span>
          </div>
          <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <span class="text-gray-700">每日题目目标</span>
            <span class="font-semibold text-green-600">{{ plan.dailyQuestionGoal }} 题</span>
          </div>
          <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <span class="text-gray-700">每日学习时长</span>
            <span class="font-semibold text-purple-600">{{ plan.dailyStudyTime }} 分钟</span>
          </div>
          <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <span class="text-gray-700">每周学习天数</span>
            <span class="font-semibold text-orange-600">{{ plan.weeklyStudyDays }} 天</span>
          </div>
        </div>

        <div v-else class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">每日单词目标 (个)</label>
            <input
              v-model.number="editPlan.dailyWordGoal"
              type="number"
              min="1"
              max="100"
              class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">每日题目目标 (题)</label>
            <input
              v-model.number="editPlan.dailyQuestionGoal"
              type="number"
              min="1"
              max="200"
              class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">每日学习时长 (分钟)</label>
            <input
              v-model.number="editPlan.dailyStudyTime"
              type="number"
              min="10"
              max="300"
              step="10"
              class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">每周学习天数</label>
            <select
              v-model.number="editPlan.weeklyStudyDays"
              class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option v-for="day in 7" :key="day" :value="day">{{ day }} 天</option>
            </select>
          </div>
          <button
            @click="savePlan"
            class="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            保存计划
          </button>
        </div>
      </div>

      <!-- 本周统计 -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 class="text-xl font-semibold mb-4 text-gray-800">本周统计</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="text-center p-3 bg-blue-50 rounded-lg">
            <div class="text-2xl font-bold text-blue-700">{{ weeklyStats.totalWords }}</div>
            <div class="text-sm text-gray-600">本周单词</div>
          </div>
          <div class="text-center p-3 bg-green-50 rounded-lg">
            <div class="text-2xl font-bold text-green-700">{{ weeklyStats.totalQuestions }}</div>
            <div class="text-sm text-gray-600">本周题目</div>
          </div>
          <div class="text-center p-3 bg-purple-50 rounded-lg">
            <div class="text-2xl font-bold text-purple-700">{{ weeklyStats.totalTime }}分钟</div>
            <div class="text-sm text-gray-600">本周时长</div>
          </div>
          <div class="text-center p-3 bg-orange-50 rounded-lg">
            <div class="text-2xl font-bold text-orange-700">{{ weeklyStats.studyDays }}</div>
            <div class="text-sm text-gray-600">学习天数</div>
          </div>
        </div>
      </div>

      <!-- 自定义目标 -->
      <div class="bg-white rounded-xl shadow-lg p-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-semibold text-gray-800">自定义目标</h2>
          <button
            @click="showAddGoal = true"
            class="px-4 py-2 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
          >
            + 添加目标
          </button>
        </div>

        <div v-if="Object.keys(plan.customGoals).length === 0 && !showAddGoal" class="text-center py-8 text-gray-500">
          暂无自定义目标，点击上方按钮添加
        </div>

        <div v-else class="space-y-3">
          <div v-for="(goal, name) in plan.customGoals" :key="name" class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <div>
              <div class="font-medium text-gray-800">{{ goal.title || name }}</div>
              <div class="text-sm text-gray-500">{{ goal.current }} / {{ goal.target }} {{ goal.unit }}</div>
              <div class="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div class="bg-blue-600 h-2 rounded-full transition-all duration-300" :style="{ width: Math.min((goal.current / goal.target) * 100, 100) + '%' }"></div>
              </div>
            </div>
            <button @click="removeCustomGoal(name)" class="text-red-500 hover:text-red-700">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- 添加目标表单 -->
        <div v-if="showAddGoal" class="mt-4 p-4 border rounded-lg">
          <div class="space-y-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">目标名称</label>
              <input
                v-model="newGoal.title"
                type="text"
                placeholder="例如：听力练习"
                class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">目标值</label>
                <input
                  v-model.number="newGoal.target"
                  type="number"
                  min="1"
                  placeholder="目标"
                  class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">单位</label>
                <input
                  v-model="newGoal.unit"
                  type="text"
                  placeholder="个/题/分钟"
                  class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <div class="flex gap-2">
              <button
                @click="addCustomGoal"
                class="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                确认添加
              </button>
              <button
                @click="cancelAddGoal"
                class="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 鼓励语 -->
      <div class="mt-6 text-center text-gray-600">
        <p class="text-lg">💪 坚持就是胜利，每天进步一点点！</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  getStudyPlan,
  saveStudyPlan,
  getDailyProgress,
  incrementWordsStudied,
  incrementQuestionsPracticed,
  addStudyTime,
  getWeeklyProgress
} from '../utils/storage'

const plan = ref(getStudyPlan())
const dailyProgress = ref(getDailyProgress())
const editMode = ref(false)
const showAddGoal = ref(false)

const editPlan = ref({
  dailyWordGoal: plan.value.dailyWordGoal,
  dailyQuestionGoal: plan.value.dailyQuestionGoal,
  dailyStudyTime: plan.value.dailyStudyTime,
  weeklyStudyDays: plan.value.weeklyStudyDays
})

const newGoal = ref({
  title: '',
  target: 10,
  unit: '个',
  current: 0
})

const wordProgress = computed(() => {
  if (plan.value.dailyWordGoal === 0) return 0
  return Math.min(Math.round((dailyProgress.value.wordsStudied / plan.value.dailyWordGoal) * 100), 100)
})

const questionProgress = computed(() => {
  if (plan.value.dailyQuestionGoal === 0) return 0
  return Math.min(Math.round((dailyProgress.value.questionsPracticed / plan.value.dailyQuestionGoal) * 100), 100)
})

const timeProgress = computed(() => {
  if (plan.value.dailyStudyTime === 0) return 0
  return Math.min(Math.round((dailyProgress.value.studyTime / plan.value.dailyStudyTime) * 100), 100)
})

const weeklyStats = computed(() => {
  const weekData = getWeeklyProgress()

  const stats = weekData.reduce((acc, day) => {
    acc.totalWords += day.wordsStudied || 0
    acc.totalQuestions += day.questionsPracticed || 0
    acc.totalTime += day.studyTime || 0
    if ((day.wordsStudied > 0 || day.questionsPracticed > 0 || day.studyTime > 0) && day.studyTime !== undefined) {
      acc.studyDays++
    }
    return acc
  }, { totalWords: 0, totalQuestions: 0, totalTime: 0, studyDays: 0 })

  return stats
})

onMounted(() => {
  // Refresh data
  plan.value = getStudyPlan()
  dailyProgress.value = getDailyProgress()
})

function savePlan() {
  saveStudyPlan(editPlan.value)
  plan.value = getStudyPlan()
  editMode.value = false
}

function addCustomGoal() {
  if (!newGoal.value.title || !newGoal.value.target) {
    alert('请填写完整的目標信息')
    return
  }

  const goalName = newGoal.value.title.toLowerCase().replace(/\s/g, '_')
  plan.value.customGoals[goalName] = {
    title: newGoal.value.title,
    target: newGoal.value.target,
    unit: newGoal.value.unit,
    current: 0
  }

  saveStudyPlan({ customGoals: plan.value.customGoals })
  showAddGoal.value = false
  newGoal.value = { title: '', target: 10, unit: '个', current: 0 }
}

function removeCustomGoal(name) {
  if (confirm('确定要删除这个自定义目标吗？')) {
    const newGoals = { ...plan.value.customGoals }
    delete newGoals[name]
    plan.value.customGoals = newGoals
    saveStudyPlan({ customGoals: newGoals })
  }
}
</script>

<style scoped>
.progress-ring {
  transition: stroke-dashoffset 0.5s ease;
}
</style>
