import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style.css'
import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/auth'
import { syncFromBackend } from './utils/storage'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// Initialize auth and sync data from backend if logged in
app.mount('#app')

// After app is mounted, check auth and sync
const authStore = useAuthStore()
authStore.init().then(() => {
  if (authStore.isAuthenticated) {
    syncFromBackend()
  }
})
