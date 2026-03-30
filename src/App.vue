<template>
  <div class="app min-h-screen bg-gray-100">
    <!-- 导航栏 -->
    <nav class="bg-blue-600 shadow-lg">
      <div class="max-w-4xl mx-auto px-4">
        <div class="flex justify-between items-center h-16">
          <!-- Logo -->
          <router-link to="/" class="flex items-center">
            <span class="text-white font-bold text-xl">CET-4 英语四级练习</span>
          </router-link>

          <!-- 导航菜单 -->
          <div class="hidden md:flex items-center space-x-4">
            <router-link
              to="/"
              class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
              :class="isActive('/') ? 'bg-blue-700 text-white' : 'text-blue-200 hover:bg-blue-500 hover:text-white'"
            >
              首页
            </router-link>
            <router-link
              to="/vocabulary"
              class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
              :class="isActive('/vocabulary') ? 'bg-blue-700 text-white' : 'text-blue-200 hover:bg-blue-500 hover:text-white'"
            >
              背单词
            </router-link>
            <router-link
              to="/practice"
              class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
              :class="isActive('/practice') ? 'bg-blue-700 text-white' : 'text-blue-200 hover:bg-blue-500 hover:text-white'"
            >
              题库练习
            </router-link>
            <router-link
              to="/exam"
              class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
              :class="isActive('/exam') ? 'bg-blue-700 text-white' : 'text-blue-200 hover:bg-blue-500 hover:text-white'"
            >
              模拟考试
            </router-link>
            <router-link
              to="/wrong"
              class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
              :class="isActive('/wrong') ? 'bg-blue-700 text-white' : 'text-blue-200 hover:bg-blue-500 hover:text-white'"
            >
              错题本
            </router-link>
            <router-link
              to="/favorites"
              class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
              :class="isActive('/favorites') ? 'bg-blue-700 text-white' : 'text-blue-200 hover:bg-blue-500 hover:text-white'"
            >
              收藏
            </router-link>
            <router-link
              to="/study-plan"
              class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
              :class="isActive('/study-plan') ? 'bg-blue-700 text-white' : 'text-blue-200 hover:bg-blue-500 hover:text-white'"
            >
              学习计划
            </router-link>
            <router-link
              to="/achievements"
              class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
              :class="isActive('/achievements') ? 'bg-blue-700 text-white' : 'text-blue-200 hover:bg-blue-500 hover:text-white'"
            >
              成就
            </router-link>
            <router-link
              to="/reminders"
              class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
              :class="isActive('/reminders') ? 'bg-blue-700 text-white' : 'text-blue-200 hover:bg-blue-500 hover:text-white'"
            >
              提醒
            </router-link>
            <router-link
              to="/statistics"
              class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
              :class="isActive('/statistics') ? 'bg-blue-700 text-white' : 'text-blue-200 hover:bg-blue-500 hover:text-white'"
            >
              学习统计
            </router-link>
          </div>

          <!-- Auth buttons (desktop) -->
          <div class="hidden md:flex items-center space-x-3">
            <template v-if="!authStore.isAuthenticated">
              <router-link
                to="/login"
                class="px-3 py-2 rounded-md text-sm font-medium text-blue-200 hover:text-white transition-colors"
              >
                登录
              </router-link>
              <router-link
                to="/register"
                class="px-4 py-2 rounded-md text-sm font-medium bg-blue-500 hover:bg-blue-400 text-white transition-colors"
              >
                注册
              </router-link>
            </template>
            <UserMenu v-else />
          </div>

          <!-- 移动端菜单按钮 -->
          <div class="md:hidden">
            <button
              @click="mobileMenuOpen = !mobileMenuOpen"
              class="text-white hover:text-blue-200 p-2"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path v-if="!mobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
                <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- 移动端菜单 -->
        <div v-if="mobileMenuOpen" class="md:hidden pb-4">
          <router-link
            to="/"
            class="block px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:bg-blue-500 hover:text-white"
            @click="mobileMenuOpen = false"
          >
            首页
          </router-link>
          <router-link
            to="/vocabulary"
            class="block px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:bg-blue-500 hover:text-white"
            @click="mobileMenuOpen = false"
          >
            背单词
          </router-link>
          <router-link
            to="/practice"
            class="block px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:bg-blue-500 hover:text-white"
            @click="mobileMenuOpen = false"
          >
            题库练习
          </router-link>
          <router-link
            to="/exam"
            class="block px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:bg-blue-500 hover:text-white"
            @click="mobileMenuOpen = false"
          >
            模拟考试
          </router-link>
          <router-link
            to="/wrong"
            class="block px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:bg-blue-500 hover:text-white"
            @click="mobileMenuOpen = false"
          >
            错题本
          </router-link>
          <router-link
            to="/favorites"
            class="block px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:bg-blue-500 hover:text-white"
            @click="mobileMenuOpen = false"
          >
            收藏
          </router-link>
          <router-link
            to="/study-plan"
            class="block px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:bg-blue-500 hover:text-white"
            @click="mobileMenuOpen = false"
          >
            学习计划
          </router-link>
          <router-link
            to="/achievements"
            class="block px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:bg-blue-500 hover:text-white"
            @click="mobileMenuOpen = false"
          >
            成就
          </router-link>
          <router-link
            to="/reminders"
            class="block px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:bg-blue-500 hover:text-white"
            @click="mobileMenuOpen = false"
          >
            提醒
          </router-link>
          <router-link
            to="/statistics"
            class="block px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:bg-blue-500 hover:text-white"
            @click="mobileMenuOpen = false"
          >
            学习统计
          </router-link>

          <!-- Mobile auth links -->
          <div class="border-t border-blue-500 mt-3 pt-3" v-if="!authStore.isAuthenticated">
            <router-link
              to="/login"
              class="block px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:bg-blue-500 hover:text-white"
              @click="mobileMenuOpen = false"
            >
              登录
            </router-link>
            <router-link
              to="/register"
              class="block px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:bg-blue-500 hover:text-white"
              @click="mobileMenuOpen = false"
            >
              注册
            </router-link>
          </div>

          <div class="border-t border-blue-500 mt-3 pt-3" v-if="authStore.isAuthenticated">
            <button
              @click="handleLogout"
              class="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-200 hover:bg-red-500 hover:text-white"
            >
              退出登录
            </button>
          </div>
        </div>
      </div>
    </nav>

    <!-- 主内容区 -->
    <main class="flex-1">
      <router-view />
    </main>

    <!-- 页脚 -->
    <footer class="bg-gray-800 text-white py-6 mt-8">
      <div class="max-w-4xl mx-auto px-4 text-center">
        <p class="text-gray-400 text-sm">© 2026 CET-4 英语四级练习系统 - 科学备考，高效提分</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'
import UserMenu from './components/UserMenu.vue'

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()
const mobileMenuOpen = ref(false)

onMounted(() => {
  // Initialize auth on app start
  authStore.init()
})

function isActive(path) {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(path)
}

async function handleLogout() {
  await authStore.logout()
  mobileMenuOpen.value = false
  router.push('/login')
}
</script>
