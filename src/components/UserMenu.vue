<template>
  <div class="relative">
    <button
      @click="isOpen = !isOpen"
      class="flex items-center space-x-2 text-white hover:text-blue-200 transition-colors"
    >
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
      <span class="hidden md:inline font-medium">{{ authStore.user?.username || '用户' }}</span>
    </button>

    <!-- Dropdown menu -->
    <div
      v-if="isOpen"
      class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50"
    >
      <div class="px-4 py-2 border-b border-gray-100">
        <p class="text-sm font-semibold text-gray-800">{{ authStore.user?.username }}</p>
        <p class="text-xs text-gray-500 truncate">{{ authStore.user?.email }}</p>
      </div>

      <router-link
        to="/statistics"
        @click="isOpen = false"
        class="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
      >
        学习统计
      </router-link>

      <button
        @click="handleLogout"
        class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
      >
        退出登录
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const isOpen = ref(false)

// Close dropdown when clicking outside
import { onMounted, onUnmounted } from 'vue'

function handleClickOutside(event) {
  if (!event.target.closest('.relative')) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

async function handleLogout() {
  await authStore.logout()
  isOpen.value = false
  router.push('/login')
}
</script>
