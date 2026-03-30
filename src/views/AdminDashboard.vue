<template>
  <div class="admin-dashboard">
    <div class="page-header">
      <h1>管理员控制台</h1>
      <button @click="fetchData" class="btn-refresh" :disabled="loading">
        {{ loading ? '刷新中...' : '刷新数据' }}
      </button>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid" v-if="stats">
      <div class="stat-card">
        <div class="stat-icon">👥</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.total_users }}</div>
          <div class="stat-label">总用户数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📝</div>
        <div class="stat-info">
          <div class="stat-value">{{ formatNumber(stats.total_questions_attempted) }}</div>
          <div class="stat-label">总练习题目数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.average_accuracy }}%</div>
          <div class="stat-label">平均正确率</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🔥</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.active_users_today }}</div>
          <div class="stat-label">今日活跃用户</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📅</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.active_users_this_week }}</div>
          <div class="stat-label">本周活跃用户</div>
        </div>
      </div>
    </div>

    <div class="content-grid">
      <!-- 用户列表 -->
      <div class="card user-list-card">
        <div class="card-header">
          <h2>用户列表</h2>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索用户名或邮箱..."
            class="search-input"
          />
        </div>
        <div class="card-body">
          <div v-if="loading" class="loading">加载中...</div>
          <div v-else-if="error" class="error">{{ error }}</div>
          <table v-else class="user-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>用户名</th>
                <th>邮箱</th>
                <th>注册时间</th>
                <th>练习数</th>
                <th>正确率</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in filteredUsers" :key="user.id">
                <td>{{ user.id }}</td>
                <td>{{ user.username }}</td>
                <td>{{ user.email }}</td>
                <td>{{ formatDate(user.created_at) }}</td>
                <td>{{ user.stats.totalQuestions }}</td>
                <td>{{ calculateAccuracy(user.stats) }}%</td>
                <td>
                  <button @click="viewUserDetails(user)" class="btn btn-sm btn-view">
                    详情
                  </button>
                  <button @click="resetUserProgress(user)" class="btn btn-sm btn-danger">
                    重置进度
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="pagination" v-if="pagination.total > pagination.per_page">
            <button
              @click="changePage(pagination.current_page - 1)"
              :disabled="pagination.current_page <= 1"
            >
              上一页
            </button>
            <span>第 {{ pagination.current_page }} 页 / 共 {{ pagination.pages }} 页</span>
            <button
              @click="changePage(pagination.current_page + 1)"
              :disabled="pagination.current_page >= pagination.pages"
            >
              下一页
            </button>
          </div>
        </div>
      </div>

      <!-- 练习统计图表区域 -->
      <div class="card stats-card">
        <div class="card-header">
          <h2>练习统计</h2>
        </div>
        <div class="card-body">
          <h3>各部分正确率</h3>
          <div v-if="sectionStats" class="section-stats">
            <div v-for="(stat, section) in sectionStats" :key="section" class="section-item">
              <div class="section-name">{{ section }}</div>
              <div class="section-bar">
                <div class="bar-fill" :style="{ width: stat.accuracy + '%', background: getBarColor(stat.accuracy) }"></div>
              </div>
              <div class="section-values">{{ stat.questions }} 题, {{ stat.accuracy }}%</div>
            </div>
          </div>

          <h3>每日练习趋势（最近7天）</h3>
          <div v-if="dailyStats.length > 0" class="daily-chart">
            <div class="chart-bar" v-for="day in dailyStats" :key="day.date">
              <div class="bar" :style="{ height: (day.count / maxDailyCount * 100) + '%' }"></div>
              <div class="label">{{ formatDateShort(day.date) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 用户详情模态框 -->
    <div v-if="selectedUser" class="modal-overlay" @click.self="selectedUser = null">
      <div class="modal-content">
        <div class="modal-header">
          <h2>用户详情 - {{ selectedUser.username }}</h2>
          <button @click="selectedUser = null" class="btn-close">&times;</button>
        </div>
        <div class="modal-body" v-if="userDetails">
          <div class="detail-section">
            <h3>基本信息</h3>
            <p><strong>邮箱:</strong> {{ selectedUser.email }}</p>
            <p><strong>注册时间:</strong> {{ formatDate(selectedUser.created_at) }}</p>
            <p><strong>最后活跃:</strong> {{ formatDate(userDetails.last_active) }}</p>
          </div>

          <div class="detail-section">
            <h3>学习统计</h3>
            <div class="mini-stats">
              <div class="mini-stat">
                <span class="label">总题数</span>
                <span class="value">{{ userDetails.summary.totalQuestions }}</span>
              </div>
              <div class="mini-stat">
                <span class="label">答对数</span>
                <span class="value">{{ userDetails.summary.totalCorrect }}</span>
              </div>
              <div class="mini-stat">
                <span class="label">学习天数</span>
                <span class="value">{{ userDetails.summary.totalDays }}</span>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h3>词汇学习进度</h3>
            <div class="vocab-stats">
              <p>已掌握: {{ userDetails.vocab_stats.mastered_words }} 个</p>
              <p>需复习: {{ userDetails.vocab_stats.review_words }} 个</p>
              <p>学习中: {{ userDetails.vocab_stats.in_progress_words }} 个</p>
            </div>
          </div>

          <div class="detail-section">
            <h3>每日练习记录</h3>
            <div class="daily-records">
              <div v-for="(count, date) in userDetails.daily_practice" :key="date" class="daily-record">
                <span class="date">{{ formatDate(date) }}</span>
                <span class="count">{{ count }} 题</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import axios from 'axios'

const authStore = useAuthStore()
const API_BASE = import.meta.env.VITE_API_BASE || '/api'

const loading = ref(false)
const error = ref('')
const stats = ref(null)
const sectionStats = ref(null)
const dailyStats = ref([])
const users = ref([])
const searchQuery = ref('')
const pagination = ref({
  total: 0,
  current_page: 1,
  pages: 1,
  per_page: 20
})

const selectedUser = ref(null)
const userDetails = ref(null)

// 计算属性
const filteredUsers = computed(() => {
  if (!searchQuery.value) return users.value
  const query = searchQuery.value.toLowerCase()
  return users.value.filter(u =>
    u.username.toLowerCase().includes(query) ||
    u.email.toLowerCase().includes(query)
  )
})

const maxDailyCount = computed(() => {
  if (!dailyStats.value.length) return 1
  return Math.max(...dailyStats.value.map(d => d.count))
})

// 方法
const formatNumber = (num) => {
  if (!num) return 0
  return num.toLocaleString()
}

const formatDate = (dateStr) => {
  if (!dateStr) return '未知'
  return new Date(dateStr).toLocaleString('zh-CN')
}

const formatDateShort = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

const calculateAccuracy = (stats) => {
  if (!stats.totalQuestions) return 0
  return ((stats.totalCorrect / stats.totalQuestions) * 100).toFixed(1)
}

const getBarColor = (accuracy) => {
  if (accuracy >= 80) return '#4caf50'
  if (accuracy >= 60) return '#ff9800'
  return '#f44336'
}

const fetchData = async () => {
  loading.value = true
  error.value = ''
  try {
    // 获取总体统计
    const statsRes = await axios.get(`${API_BASE}/admin/stats/overview`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    stats.value = statsRes.data

    // 获取各部分统计
    const sectionRes = await axios.get(`${API_BASE}/admin/stats/sections`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    sectionStats.value = sectionRes.data

    // 获取每日趋势
    const dailyRes = await axios.get(`${API_BASE}/admin/stats/daily?days=7`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    dailyStats.value = dailyRes.data.daily_practice_counts

    // 获取用户列表
    await fetchUserList()
  } catch (err) {
    console.error(err)
    error.value = err.response?.data?.error || '加载数据失败'
    if (err.response?.status === 403) {
      alert('需要管理员权限')
    }
  } finally {
    loading.value = false
  }
}

const fetchUserList = async (page = 1) => {
  try {
    const res = await axios.get(`${API_BASE}/admin/users/list?page=${page}&per_page=20`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    users.value = res.data.users
    pagination.value = {
      total: res.data.total,
      current_page: res.data.current_page,
      pages: res.data.pages,
      per_page: res.data.per_page
    }
  } catch (err) {
    console.error(err)
  }
}

const changePage = (page) => {
  if (page < 1 || page > pagination.value.pages) return
  fetchUserList(page)
}

const viewUserDetails = async (user) => {
  try {
    const res = await axios.get(`${API_BASE}/admin/users/${user.id}/details`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    userDetails.value = res.data
    selectedUser.value = user
  } catch (err) {
    alert('加载用户详情失败: ' + (err.response?.data?.error || err.message))
  }
}

const resetUserProgress = async (user) => {
  if (!confirm(`确定要重置用户 ${user.username} 的学习进度吗？此操作不可撤销。`)) {
    return
  }
  try {
    await axios.delete(`${API_BASE}/admin/users/${user.id}/progress`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    alert('进度已重置')
    // 刷新数据
    fetchData()
    if (selectedUser.value?.id === user.id) {
      selectedUser.value = null
      userDetails.value = null
    }
  } catch (err) {
    alert('重置失败: ' + (err.response?.data?.error || err.message))
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.admin-dashboard {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h1 {
  margin: 0;
  font-size: 28px;
  color: #333;
}

.btn-refresh {
  padding: 8px 16px;
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.btn-refresh:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  font-size: 36px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  color: #666;
  font-size: 14px;
}

.content-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

.card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  overflow: hidden;
}

.card-header {
  padding: 16px 20px;
  background: #f5f5f5;
  border-bottom: 1px solid #ddd;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 18px;
}

.card-body {
  padding: 20px;
}

.search-input {
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  width: 200px;
}

.loading, .error {
  text-align: center;
  padding: 40px;
  color: #666;
}

.error {
  color: #f44336;
}

.user-table {
  width: 100%;
  border-collapse: collapse;
}

.user-table th,
.user-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.user-table th {
  background: #f9f9f9;
  font-weight: 600;
  color: #555;
}

.user-table tr:hover {
  background: #f5f5f5;
}

.btn {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  margin-right: 4px;
}

.btn-sm {
  padding: 4px 8px;
  font-size: 12px;
}

.btn-view {
  background: #4a90e2;
  color: white;
}

.btn-danger {
  background: #f44336;
  color: white;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 20px;
}

.pagination button {
  padding: 6px 12px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
}

.pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 统计卡片样式 */
h3 {
  font-size: 16px;
  margin: 20px 0 12px 0;
  color: #333;
}

.section-stats {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-item {
  display: grid;
  grid-template-columns: 100px 1fr 80px;
  align-items: center;
  gap: 12px;
}

.section-name {
  font-weight: 500;
}

.section-bar {
  height: 20px;
  background: #e0e0e0;
  border-radius: 10px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.section-values {
  font-size: 12px;
  color: #666;
}

/* 每日图表 */
.daily-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 150px;
  padding: 20px 0;
}

.chart-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 40px;
}

.chart-bar .bar {
  width: 30px;
  background: #4a90e2;
  border-radius: 4px 4px 0 0;
  transition: height 0.3s ease;
}

.chart-bar .label {
  margin-top: 8px;
  font-size: 12px;
  color: #666;
}

/* 模态框 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 600px;
  max-width: 90%;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
}

.btn-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
}

.modal-body {
  padding: 20px;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h3 {
  color: #333;
  border-bottom: 2px solid #4a90e2;
  padding-bottom: 8px;
}

.detail-section p {
  margin: 8px 0;
  color: #555;
}

.mini-stats {
  display: flex;
  gap: 20px;
}

.mini-stat {
  flex: 1;
  text-align: center;
  padding: 16px;
  background: #f9f9f9;
  border-radius: 8px;
}

.mini-stat .label {
  display: block;
  color: #666;
  font-size: 14px;
  margin-bottom: 8px;
}

.mini-stat .value {
  display: block;
  font-size: 24px;
  font-weight: bold;
  color: #4a90e2;
}

.vocab-stats p {
  margin: 6px 0;
}

.daily-records {
  max-height: 200px;
  overflow-y: auto;
}

.daily-record {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  border-bottom: 1px solid #eee;
}

.daily-record .date {
  color: #555;
}

.daily-record .count {
  font-weight: bold;
  color: #4a90e2;
}
</style>
