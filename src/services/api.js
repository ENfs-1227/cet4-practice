import axios from 'axios'

// Create axios instance
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      // Token expired or invalid, clear auth and redirect
      localStorage.removeItem('auth_token')
      window.location.href = '/login'
      return Promise.reject(error)
    }

    return Promise.reject(error)
  }
)

// Auth APIs
export const authAPI = {
  register(email, username, password) {
    return api.post('/auth/register', { email, username, password })
  },
  login(email, password) {
    return api.post('/auth/login', { email, password })
  },
  getCurrentUser() {
    return api.get('/auth/me')
  }
}

// Progress APIs
export const progressAPI = {
  get() {
    return api.get('/progress')
  },
  save(data) {
    return api.put('/progress', data)
  },
  merge(data) {
    return api.post('/progress/merge', data)
  },
  reset() {
    return api.delete('/progress')
  }
}

export default api
