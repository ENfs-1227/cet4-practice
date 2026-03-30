<template>
  <div class="reminders min-h-screen bg-gradient-to-b from-indigo-50 to-purple-100 py-8 px-4">
    <div class="max-w-4xl mx-auto">
      <!-- 页面头部 -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">学习提醒</h1>
        <p class="text-gray-600">设置提醒，养成学习习惯</p>
      </div>

      <!-- 通知权限状态 -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold text-gray-800">通知权限</h2>
          <span
            class="px-3 py-1 rounded-full text-sm font-medium"
            :class="notificationPermission === 'granted' ? 'bg-green-100 text-green-700' :
                    notificationPermission === 'denied' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'"
          >
            {{ getPermissionText(notificationPermission) }}
          </span>
        </div>
        <p class="text-gray-600 text-sm mb-4">
          开启通知后，我们会在设定的时间提醒你学习。请确保浏览器允许此网站发送通知。
        </p>
        <button
          v-if="notificationPermission !== 'granted'"
          @click="requestNotificationPermission"
          class="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          请求通知权限
        </button>
        <div v-else class="text-sm text-green-600">
          ✓ 通知权限已开启
        </div>
      </div>

      <!-- 提醒设置 -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-semibold text-gray-800">提醒设置</h2>
          <label class="flex items-center cursor-pointer">
            <input
              type="checkbox"
              v-model="remindersEnabled"
              class="sr-only"
              @change="toggleReminders"
            />
            <div class="relative">
              <div class="block w-14 h-8 rounded-full" :class="remindersEnabled ? 'bg-indigo-600' : 'bg-gray-300'"></div>
              <div class="dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform" :class="remindersEnabled ? 'translate-x-6' : ''"></div>
            </div>
          </label>
        </div>

        <div v-if="remindersEnabled" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">提醒时间</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="time in timeSlots"
                :key="time.value"
                @click="toggleTimeSlot(time.value)"
                class="px-4 py-2 rounded-lg border transition-colors text-sm"
                :class="selectedTimes.includes(time.value) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-300'"
              >
                {{ time.label }}
              </button>
            </div>
            <div class="mt-2">
              <input
                type="time"
                v-model="customTime"
                class="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                @change="addCustomTime"
              />
              <button
                @click="addCustomTime"
                class="ml-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
              >
                添加
              </button>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">提醒内容</label>
            <select
              v-model="reminderMessage"
              class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="default">默认：该学习啦！</option>
              <option value="vocabulary">背单词时间到了</option>
              <option value="practice">题库练习时间到了</option>
              <option value="review">复习时间到了</option>
              <option value="custom">自定义</option>
            </select>
          </div>

          <div v-if="reminderMessage === 'custom'" class="mb-4">
            <input
              v-model="customMessage"
              type="text"
              placeholder="输入自定义提醒内容"
              class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div class="p-4 bg-gray-50 rounded-lg">
            <h3 class="font-medium text-gray-800 mb-2">已设置的提醒时间：</h3>
            <div v-if="selectedTimes.length === 0" class="text-sm text-gray-500">
              暂未设置提醒时间
            </div>
            <div v-else class="space-y-2">
              <div v-for="time in sortedTimes" :key="time" class="flex justify-between items-center text-sm">
                <span>{{ time }}</span>
                <button @click="removeTimeSlot(time)" class="text-red-500 hover:text-red-700 text-xs">
                  移除
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="text-center py-8 text-gray-500">
          开启提醒后，将在设定的时间通知你学习
        </div>
      </div>

      <!-- 测试提醒 -->
      <div class="bg-white rounded-xl shadow-lg p-6" v-if="remindersEnabled && notificationPermission === 'granted'">
        <h2 class="text-xl font-semibold mb-4 text-gray-800">测试提醒</h2>
        <button
          @click="sendTestNotification"
          class="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
        >
          发送测试通知
        </button>
      </div>

      <!-- 提示 -->
      <div class="mt-6 text-center text-sm text-gray-500">
        <p>💡 提醒会在每天设定的时间发送，请保持浏览器运行</p>
        <p class="mt-1">如果关闭浏览器，提醒将不会发送</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { getStudyPlan, saveStudyPlan } from '../utils/storage'

const notificationPermission = ref('default')
const remindersEnabled = ref(false)
const selectedTimes = ref([])
const customTime = ref('')
const reminderMessage = ref('default')
const customMessage = ref('')

let notificationCheckInterval = null

const timeSlots = [
  { label: '早上 8:00', value: '08:00' },
  { label: '早上 9:00', value: '09:00' },
  { label: '早上 10:00', value: '10:00' },
  { label: '中午 12:00', value: '12:00' },
  { label: '下午 14:00', value: '14:00' },
  { label: '下午 15:00', value: '15:00' },
  { label: '下午 16:00', value: '16:00' },
  { label: '晚上 19:00', value: '19:00' },
  { label: '晚上 20:00', value: '20:00' },
  { label: '晚上 21:00', value: '21:00' }
]

const sortedTimes = computed(() => {
  return [...selectedTimes.value].sort()
})

onMounted(() => {
  loadSettings()
  checkNotificationPermission()

  // Check for reminders every minute
  notificationCheckInterval = setInterval(checkReminders, 60000)
})

onUnmounted(() => {
  if (notificationCheckInterval) {
    clearInterval(notificationCheckInterval)
  }
})

function loadSettings() {
  const plan = getStudyPlan()
  remindersEnabled.value = plan.remindersEnabled || false
  selectedTimes.value = plan.reminderTimes || []
  reminderMessage.value = plan.reminderMessage || 'default'
  customMessage.value = plan.customMessage || ''
}

function saveSettings() {
  saveStudyPlan({
    remindersEnabled: remindersEnabled.value,
    reminderTimes: selectedTimes.value,
    reminderMessage: reminderMessage.value,
    customMessage: customMessage.value
  })
}

function toggleReminders() {
  saveSettings()
  if (remindersEnabled.value && notificationPermission.value !== 'granted') {
    requestNotificationPermission()
  }
}

async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    alert('此浏览器不支持通知功能')
    return
  }

  try {
    const permission = await Notification.requestPermission()
    notificationPermission.value = permission
    if (permission === 'granted') {
      alert('通知权限已开启！')
    }
  } catch (error) {
    console.error('Failed to request notification permission:', error)
  }
}

function checkNotificationPermission() {
  if ('Notification' in window) {
    notificationPermission.value = Notification.permission
  } else {
    notificationPermission.value = 'unsupported'
  }
}

function toggleTimeSlot(time) {
  const index = selectedTimes.value.indexOf(time)
  if (index > -1) {
    selectedTimes.value.splice(index, 1)
  } else {
    selectedTimes.value.push(time)
  }
  saveSettings()
}

function addCustomTime() {
  if (customTime.value && !selectedTimes.value.includes(customTime.value)) {
    selectedTimes.value.push(customTime.value)
    customTime.value = ''
    saveSettings()
  }
}

function removeTimeSlot(time) {
  selectedTimes.value = selectedTimes.value.filter(t => t !== time)
  saveSettings()
}

function getReminderMessage() {
  if (reminderMessage.value === 'custom') {
    return customMessage.value || '该学习啦！'
  }
  const messages = {
    default: '该学习啦！',
    vocabulary: '背单词时间到了，今天的目标完成了吗？',
    practice: '题库练习时间，坚持就是胜利！',
    review: '复习时间到，巩固知识点！'
  }
  return messages[reminderMessage.value] || messages.default
}

function checkReminders() {
  if (!remindersEnabled.value || notificationPermission.value !== 'granted') {
    return
  }

  const now = new Date()
  const currentTime = now.toTimeString().slice(0, 5) // HH:MM format

  // Check if current time matches any selected time (with 1-minute window)
  for (const reminderTime of selectedTimes.value) {
    if (currentTime === reminderTime) {
      sendNotification('CET-4 学习提醒', getReminderMessage())
    }
  }
}

function sendNotification(title, body) {
  if ('Notification' in window && Notification.permission === 'granted') {
    const notification = new Notification(title, {
      body: body,
      icon: '/favicon.ico',
      tag: 'cet4-study-reminder'
    })

    notification.onclick = () => {
      window.focus()
      notification.close()
    }

    // Auto close after 10 seconds
    setTimeout(() => notification.close(), 10000)
  }
}

function sendTestNotification() {
  if (notificationPermission.value === 'granted') {
    sendNotification('测试提醒', '这是一条测试通知，确认提醒功能正常工作！')
  } else {
    alert('请先开启通知权限')
  }
}

function getPermissionText(permission) {
  const texts = {
    granted: '已授权',
    denied: '已拒绝',
    default: '未请求',
    unsupported: '不支持'
  }
  return texts[permission] || permission
}
</script>

<style scoped>
.dot {
  transition: transform 0.3s ease;
}
</style>
