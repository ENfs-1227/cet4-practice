import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authAPI } from '../services/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('auth_token') || null)
  const loading = ref(false)
  const error = ref(null)

  const isAuthenticated = computed(() => !!token.value)

  const isAdmin = computed(() => {
    return user.value?.is_admin === true
  })

  // Initialize auth state on app load
  async function init() {
    if (token.value) {
      try {
        const response = await authAPI.getCurrentUser()
        user.value = response.data.user
      } catch (err) {
        // Token invalid, clear it
        console.error('Auth init failed:', err)
        clearAuth()
      }
    }
  }

  async function register(email, username, password) {
    loading.value = true
    error.value = null

    try {
      const response = await authAPI.register(email, username, password)
      const { user: newUser, access_token } = response.data

      setAuth(access_token, newUser)
      error.value = null
      return { success: true, user: newUser }
    } catch (err) {
      error.value = err.response?.data?.error || 'Registration failed'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }

  async function login(email, password) {
    loading.value = true
    error.value = null

    try {
      const response = await authAPI.login(email, password)
      const { user: loggedInUser, access_token } = response.data

      setAuth(access_token, loggedInUser)
      error.value = null
      return { success: true, user: loggedInUser }
    } catch (err) {
      error.value = err.response?.data?.error || 'Login failed'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    clearAuth()
    // Optional: could call backend logout endpoint to blacklist token
  }

  function setAuth(accessToken, userData) {
    token.value = accessToken
    user.value = userData
    localStorage.setItem('auth_token', accessToken)
  }

  function clearAuth() {
    token.value = null
    user.value = null
    localStorage.removeItem('auth_token')
  }

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    isAdmin,
    init,
    register,
    login,
    logout
  }
})
