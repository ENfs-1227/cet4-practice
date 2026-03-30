import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from './stores/auth'
import Home from './views/Home.vue'
import Practice from './views/Practice.vue'
import Exam from './views/Exam.vue'
import WrongBook from './views/WrongBook.vue'
import Statistics from './views/Statistics.vue'
import Vocabulary from './views/VocabularyView.vue'
import Login from './views/Login.vue'
import Register from './views/Register.vue'
import Favorites from './views/Favorites.vue'
import StudyPlan from './views/StudyPlan.vue'
import Achievements from './views/Achievements.vue'
import Reminders from './views/Reminders.vue'
import AdminDashboard from './views/AdminDashboard.vue'

const routes = [
  { path: '/', name: 'Home', component: Home },
  {
    path: '/practice',
    name: 'Practice',
    component: Practice,
    meta: { requiresAuth: true }
  },
  {
    path: '/exam',
    name: 'Exam',
    component: Exam,
    meta: { requiresAuth: true }
  },
  {
    path: '/wrong',
    name: 'WrongBook',
    component: WrongBook,
    meta: { requiresAuth: true }
  },
  {
    path: '/favorites',
    name: 'Favorites',
    component: Favorites,
    meta: { requiresAuth: true }
  },
  {
    path: '/study-plan',
    name: 'StudyPlan',
    component: StudyPlan,
    meta: { requiresAuth: true }
  },
  {
    path: '/achievements',
    name: 'Achievements',
    component: Achievements,
    meta: { requiresAuth: true }
  },
  {
    path: '/reminders',
    name: 'Reminders',
    component: Reminders,
    meta: { requiresAuth: true }
  },
  {
    path: '/statistics',
    name: 'Statistics',
    component: Statistics,
    meta: { requiresAuth: true }
  },
  {
    path: '/vocabulary',
    name: 'Vocabulary',
    component: Vocabulary,
    meta: { requiresAuth: true }
  },
  { path: '/login', name: 'Login', component: Login, meta: { requiresGuest: true } },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { requiresGuest: true }
  },
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: { requiresAuth: true, requiresAdmin: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Route guard to protect authenticated routes
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  // Check if route requires authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
    return
  }

  // Check if route requires admin privileges
  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    alert('需要管理员权限才能访问此页面')
    next({ name: 'Home' })
    return
  }

  // Check if route requires guest (not authenticated)
  if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next({ name: 'Home' })
    return
  }

  next()
})

export default router
