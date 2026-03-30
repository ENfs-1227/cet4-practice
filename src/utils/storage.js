const STORAGE_KEYS = {
  USER_RECORDS: 'cet4_user_records',
  WRONG_QUESTIONS: 'cet4_wrong_questions',
  LEARNING_STATS: 'cet4_learning_stats',
  FAVORITE_QUESTIONS: 'cet4_favorite_questions',
  STUDY_PLAN: 'cet4_study_plan'
}

const VOCABULARY_STORAGE_KEY = 'cet4_vocabulary_progress'

export { STORAGE_KEYS, VOCABULARY_STORAGE_KEY }

// ==================== Basic Storage Functions ====================

export function initStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.USER_RECORDS)) {
    localStorage.setItem(STORAGE_KEYS.USER_RECORDS, JSON.stringify([]))
  }
  if (!localStorage.getItem(STORAGE_KEYS.WRONG_QUESTIONS)) {
    localStorage.setItem(STORAGE_KEYS.WRONG_QUESTIONS, JSON.stringify([]))
  }
  if (!localStorage.getItem(STORAGE_KEYS.LEARNING_STATS)) {
    localStorage.setItem(STORAGE_KEYS.LEARNING_STATS, JSON.stringify({
      totalQuestions: 0,
      totalCorrect: 0,
      totalDays: 0,
      totalTime: 0,
      sectionProgress: {},
      examHistory: []
    }))
  }
  if (!localStorage.getItem(STORAGE_KEYS.FAVORITE_QUESTIONS)) {
    localStorage.setItem(STORAGE_KEYS.FAVORITE_QUESTIONS, JSON.stringify([]))
  }
  if (!localStorage.getItem(STORAGE_KEYS.STUDY_PLAN)) {
    localStorage.setItem(STORAGE_KEYS.STUDY_PLAN, JSON.stringify({
      dailyWordGoal: 20,
      dailyQuestionGoal: 30,
      dailyStudyTime: 60, // minutes
      weeklyStudyDays: 7,
      customGoals: {},
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString()
    }))
  }
  if (!localStorage.getItem(VOCABULARY_STORAGE_KEY)) {
    localStorage.setItem(VOCABULARY_STORAGE_KEY, JSON.stringify({}))
  }
}

export function storageGetUserRecords() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_RECORDS) || '[]')
}

export function storageSaveUserRecord(record) {
  const records = storageGetUserRecords()
  records.push(record)
  localStorage.setItem(STORAGE_KEYS.USER_RECORDS, JSON.stringify(records))
  markForSync()
}

export function storageGetWrongBook() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.WRONG_QUESTIONS) || '[]')
}

export function storageAddWrongQuestion(questionId) {
  const wrongBook = storageGetWrongBook()
  const existing = wrongBook.find(item => item.questionId === questionId)

  if (existing) {
    existing.wrongCount++
    existing.lastWrongDate = new Date().toISOString().split('T')[0]
  } else {
    wrongBook.push({
      questionId,
      wrongCount: 1,
      lastWrongDate: new Date().toISOString().split('T')[0],
      mastered: false
    })
  }

  localStorage.setItem(STORAGE_KEYS.WRONG_QUESTIONS, JSON.stringify(wrongBook))
  markForSync()
}

export function storageRemoveWrongQuestion(questionId) {
  const wrongBook = storageGetWrongBook().filter(item => item.questionId !== questionId)
  localStorage.setItem(STORAGE_KEYS.WRONG_QUESTIONS, JSON.stringify(wrongBook))
  markForSync()
}

export function storageMarkQuestionMastered(questionId, mastered) {
  const wrongBook = storageGetWrongBook()
  const item = wrongBook.find(item => item.questionId === questionId)

  if (item) {
    item.mastered = mastered
    localStorage.setItem(STORAGE_KEYS.WRONG_QUESTIONS, JSON.stringify(wrongBook))
    markForSync()
  }
}

export function storageGetLearningStats() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.LEARNING_STATS) || '{}')
}

export function storageUpdateStatsAfterSession(record) {
  const stats = storageGetLearningStats()

  stats.totalQuestions = (stats.totalQuestions || 0) + record.totalQuestions
  stats.totalCorrect = (stats.totalCorrect || 0) + record.correctCount
  stats.totalDays = (stats.totalDays || 0) + 1
  stats.totalTime = (stats.totalTime || 0) + record.timeSpent

  if (record.sectionStats && Array.isArray(record.sectionStats)) {
    record.sectionStats.forEach(sectionStat => {
      const section = sectionStat.section
      if (!stats.sectionProgress[section]) {
        stats.sectionProgress[section] = { practiced: 0, correct: 0 }
      }
      stats.sectionProgress[section].practiced += sectionStat.total || 0
      stats.sectionProgress[section].correct += sectionStat.correct || 0
    })
  }

  if (record.mode === 'exam') {
    if (!stats.examHistory) stats.examHistory = []
    stats.examHistory.push({
      date: record.date,
      score: Math.round((record.correctCount / record.totalQuestions) * 100),
      duration: record.timeSpent
    })
  }

  localStorage.setItem(STORAGE_KEYS.LEARNING_STATS, JSON.stringify(stats))
  markForSync()
}

export function storageResetStats() {
  localStorage.removeItem(STORAGE_KEYS.LEARNING_STATS)
  localStorage.removeItem(STORAGE_KEYS.WRONG_QUESTIONS)
  localStorage.removeItem(STORAGE_KEYS.USER_RECORDS)
  localStorage.removeItem(VOCABULARY_STORAGE_KEY)
  initStorage()
  markForSync()
}

// ============ Favorites Functions ============

export function storageGetFavorites() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITE_QUESTIONS) || '[]')
}

export function storageAddFavorite(questionId) {
  const favorites = storageGetFavorites()
  if (!favorites.includes(questionId)) {
    favorites.push(questionId)
    localStorage.setItem(STORAGE_KEYS.FAVORITE_QUESTIONS, JSON.stringify(favorites))
    markForSync()
  }
}

export function storageRemoveFavorite(questionId) {
  const favorites = storageGetFavorites().filter(id => id !== questionId)
  localStorage.setItem(STORAGE_KEYS.FAVORITE_QUESTIONS, JSON.stringify(favorites))
  markForSync()
}

export function storageIsFavorite(questionId) {
  const favorites = storageGetFavorites()
  return favorites.includes(questionId)
}

export function storageToggleFavorite(questionId) {
  if (storageIsFavorite(questionId)) {
    storageRemoveFavorite(questionId)
    return false
  } else {
    storageAddFavorite(questionId)
    return true
  }
}

export function storageGetAllSections() {
  return ['听力', '阅读', '词汇语法', '写作翻译']
}

export function storageGetSectionStats() {
  const stats = storageGetLearningStats()
  return stats.sectionProgress || {}
}

// ==================== Vocabulary Progress Functions ====================

export function getVocabularyAllProgress() {
  return JSON.parse(localStorage.getItem(VOCABULARY_STORAGE_KEY) || '{}')
}

export function saveVocabularyProgress(progress) {
  const allProgress = getVocabularyAllProgress()
  const date = progress.today || new Date().toISOString().split('T')[0]

  if (!allProgress[date]) {
    allProgress[date] = {}
  }

  allProgress[date] = {
    ...progress,
    today: date
  }

  localStorage.setItem(VOCABULARY_STORAGE_KEY, JSON.stringify(allProgress))
  markForSync()
}

export function getVocabularyProgress(date) {
  const allProgress = getVocabularyAllProgress()
  const today = date || new Date().toISOString().split('T')[0]
  return allProgress[today] || {
    today: today,
    currentIndex: 0,
    wordStatus: {},
    totalStudied: 0,
    masteredCount: 0,
    lastUpdated: null
  }
}

export function getVocabularyStats() {
  const allProgress = getVocabularyAllProgress()
  const dates = Object.keys(allProgress).sort((a, b) => new Date(b) - new Date(a))

  const totalWordsLearned = new Set()
  let totalMastered = 0
  const dailyStats = {}

  dates.forEach(date => {
    const progress = allProgress[date]
    dailyStats[date] = {
      studied: progress.totalStudied || 0,
      mastered: progress.masteredCount || 0
    }

    if (progress.wordStatus) {
      Object.keys(progress.wordStatus).forEach(wordId => {
        if (progress.wordStatus[wordId] === 'known') {
          totalMastered++
          totalWordsLearned.add(parseInt(wordId))
        }
      })
    }
  })

  // Calculate streak days
  let streakDays = 0
  const today = new Date()
  for (let i = 0; i < dates.length; i++) {
    const checkDate = new Date(today)
    checkDate.setDate(checkDate.getDate() - i)
    const dateStr = checkDate.toISOString().split('T')[0]

    if (allProgress[dateStr]) {
      streakDays++
    } else {
      break
    }
  }

  return {
    totalDays: dates.length,
    totalWordsLearned: totalWordsLearned.size,
    totalMastered: totalMastered,
    streakDays: streakDays,
    recentDays: dailyStats,
    lastStudyDate: dates[0] || null
  }
}

export function resetVocabularyProgress() {
  localStorage.removeItem(VOCABULARY_STORAGE_KEY)
  markForSync()
}

export function getReviewWords() {
  const today = new Date().toISOString().split('T')[0]
  const progress = getVocabularyProgress(today)
  const allWords = [] // This should be filled by vocabularyManager from loaded vocabulary data

  // For sync purposes, this function is typically used by vocabularyManager
  // which has access to the vocabulary cache. We'll keep this function here
  // but it requires external allWords array as parameter in practice.
  // However, to maintain compatibility, we'll return empty array here
  // and vocabularyManager will handle it separately.
  return []
}

// ==================== Backend Sync ====================

// Debounce timer for syncing
let syncTimeout = null
const SYNC_DEBOUNCE_MS = 2000 // Wait 2 seconds after last change before syncing

// Check if user is authenticated (simple check for token)
function isAuthenticated() {
  return localStorage.getItem('auth_token') !== null
}

// Function to get all progress data as a single object
function getAllProgressData() {
  return {
    user_records: storageGetUserRecords(),
    wrong_questions: storageGetWrongBook(),
    learning_stats: storageGetLearningStats(),
    vocabulary_progress: getVocabularyAllProgress(),
    favorite_questions: storageGetFavorites(),
    study_plan: getStudyPlan()
  }
}

// Mark data as needing sync (call this after any data-modifying function)
function markForSync() {
  if (!isAuthenticated()) return

  if (syncTimeout) {
    clearTimeout(syncTimeout)
  }

  syncTimeout = setTimeout(() => {
    syncToBackend()
  }, SYNC_DEBOUNCE_MS)
}

// Sync localStorage data to backend
async function syncToBackend() {
  const token = localStorage.getItem('auth_token')
  if (!token) return

  try {
    const { progressAPI } = await import('../services/api.js')
    const data = getAllProgressData()
    await progressAPI.save(data)
    console.log('Progress synced to backend')
  } catch (error) {
    console.error('Failed to sync progress:', error)
    // Could queue for retry later
  }
}

// Fetch data from backend and populate localStorage
export async function syncFromBackend() {
  const token = localStorage.getItem('auth_token')
  if (!token) return

  try {
    const { progressAPI } = await import('../services/api.js')
    const response = await progressAPI.get()
    const data = response.data

    // Overwrite localStorage with server data
    if (data.user_records) {
      localStorage.setItem(STORAGE_KEYS.USER_RECORDS, JSON.stringify(data.user_records))
    }
    if (data.wrong_questions) {
      localStorage.setItem(STORAGE_KEYS.WRONG_QUESTIONS, JSON.stringify(data.wrong_questions))
    }
    if (data.learning_stats) {
      localStorage.setItem(STORAGE_KEYS.LEARNING_STATS, JSON.stringify(data.learning_stats))
    }
    if (data.vocabulary_progress) {
      localStorage.setItem(VOCABULARY_STORAGE_KEY, JSON.stringify(data.vocabulary_progress))
    }
    if (data.favorite_questions) {
      localStorage.setItem(STORAGE_KEYS.FAVORITE_QUESTIONS, JSON.stringify(data.favorite_questions))
    }
    if (data.study_plan) {
      localStorage.setItem(STORAGE_KEYS.STUDY_PLAN, JSON.stringify(data.study_plan))
    }

    console.log('Progress loaded from backend')
  } catch (error) {
    console.error('Failed to load progress from backend:', error)
    // Continue with local data
  }
}

// ============ Study Plan Functions ============

export function getStudyPlan() {
  const plan = localStorage.getItem(STORAGE_KEYS.STUDY_PLAN)
  return plan ? JSON.parse(plan) : {
    dailyWordGoal: 20,
    dailyQuestionGoal: 30,
    dailyStudyTime: 60,
    weeklyStudyDays: 7,
    customGoals: {},
    createdAt: new Date().toISOString(),
    lastUpdated: new Date().toISOString()
  }
}

export function saveStudyPlan(plan) {
  const existingPlan = getStudyPlan()
  const updatedPlan = {
    ...existingPlan,
    ...plan,
    lastUpdated: new Date().toISOString()
  }
  localStorage.setItem(STORAGE_KEYS.STUDY_PLAN, JSON.stringify(updatedPlan))
  markForSync()
  return updatedPlan
}

// Track daily progress
const DAILY_PROGRESS_KEY = 'cet4_daily_progress'

export function getDailyProgress() {
  const today = new Date().toISOString().split('T')[0]
  const progress = localStorage.getItem(DAILY_PROGRESS_KEY)
  const allProgress = progress ? JSON.parse(progress) : {}
  
  if (!allProgress[today]) {
    allProgress[today] = {
      date: today,
      wordsStudied: 0,
      questionsPracticed: 0,
      studyTime: 0, // minutes
      examTaken: false,
      lastUpdated: null
    }
    localStorage.setItem(DAILY_PROGRESS_KEY, JSON.stringify(allProgress))
  }
  
  return allProgress[today]
}

export function updateDailyProgress(updates) {
  const today = new Date().toISOString().split('T')[0]
  const progress = localStorage.getItem(DAILY_PROGRESS_KEY)
  const allProgress = progress ? JSON.parse(progress) : {}
  
  if (!allProgress[today]) {
    allProgress[today] = {
      date: today,
      wordsStudied: 0,
      questionsPracticed: 0,
      studyTime: 0,
      examTaken: false,
      lastUpdated: null
    }
  }
  
  allProgress[today] = {
    ...allProgress[today],
    ...updates,
    lastUpdated: new Date().toISOString()
  }
  
  localStorage.setItem(DAILY_PROGRESS_KEY, JSON.stringify(allProgress))
  markForSync()
  return allProgress[today]
}

export function incrementWordsStudied(count = 1) {
  const progress = getDailyProgress()
  const newCount = progress.wordsStudied + count
  return updateDailyProgress({ wordsStudied: newCount })
}

export function incrementQuestionsPracticed(count = 1) {
  const progress = getDailyProgress()
  const newCount = progress.questionsPracticed + count
  return updateDailyProgress({ questionsPracticed: newCount })
}

export function addStudyTime(minutes) {
  const progress = getDailyProgress()
  const newTime = progress.studyTime + minutes
  return updateDailyProgress({ studyTime: newTime })
}

export function markExamTaken() {
  return updateDailyProgress({ examTaken: true })
}

export function getWeeklyProgress() {
  const progress = localStorage.getItem(DAILY_PROGRESS_KEY)
  const allProgress = progress ? JSON.parse(progress) : {}
  
  const dates = Object.keys(allProgress).sort((a, b) => new Date(b) - new Date(a))
  const today = new Date()
  const weekAgo = new Date(today)
  weekAgo.setDate(weekAgo.getDate() - 7)
  
  const weekData = dates.filter(date => new Date(date) >= weekAgo)
  
  return weekData.map(date => allProgress[date])
}

export function resetDailyProgress() {
  const today = new Date().toISOString().split('T')[0]
  const progress = localStorage.getItem(DAILY_PROGRESS_KEY)
  const allProgress = progress ? JSON.parse(progress) : {}
  
  delete allProgress[today]
  localStorage.setItem(DAILY_PROGRESS_KEY, JSON.stringify(allProgress))
  markForSync()
}
// ============ Achievements System ============

const ACHIEVEMENTS_KEY = 'cet4_achievements'

export const ACHIEVEMENT_DEFINITIONS = {
  first_login: { id: 'first_login', title: '初次见面', description: '成功登录学习系统', icon: '👋', category: 'general' },
  words_10: { id: 'words_10', title: '词汇新手', description: '学习10个单词', icon: '📖', category: 'vocabulary', threshold: 10 },
  words_50: { id: 'words_50', title: '词汇达人', description: '学习50个单词', icon: '📚', category: 'vocabulary', threshold: 50 },
  words_100: { id: 'words_100', title: '词汇大师', description: '学习100个单词', icon: '📕', category: 'vocabulary', threshold: 100 },
  words_500: { id: 'words_500', title: '词汇王者', description: '学习500个单词', icon: '👑', category: 'vocabulary', threshold: 500 },
  words_1000: { id: 'words_1000', title: '词汇传奇', description: '学习1000个单词', icon: '🏆', category: 'vocabulary', threshold: 1000 },
  questions_50: { id: 'questions_50', title: '练习新手', description: '完成50道题目', icon: '✏️', category: 'practice', threshold: 50 },
  questions_100: { id: 'questions_100', title: '练习能手', description: '完成100道题目', icon: '🎯', category: 'practice', threshold: 100 },
  questions_500: { id: 'questions_500', title: '练习高手', description: '完成500道题目', icon: '🎓', category: 'practice', threshold: 500 },
  questions_1000: { id: 'questions_1000', title: '练习宗师', description: '完成1000道题目', icon: '💎', category: 'practice', threshold: 1000 },
  streak_3: { id: 'streak_3', title: '连续打卡3天', description: '连续3天坚持学习', icon: '🔥', category: 'streak', threshold: 3 },
  streak_7: { id: 'streak_7', title: '一周坚持', description: '连续7天坚持学习', icon: '📅', category: 'streak', threshold: 7 },
  streak_30: { id: 'streak_30', title: '月度之星', description: '连续30天坚持学习', icon: '⭐', category: 'streak', threshold: 30 },
  streak_100: { id: 'streak_100', title: '百日坚持', description: '连续100天坚持学习', icon: '🌟', category: 'streak', threshold: 100 },
  first_exam: { id: 'first_exam', title: '初次考试', description: '完成第一次模拟考试', icon: '📝', category: 'exam' },
  exam_score_80: { id: 'exam_score_80', title: '良好成绩', description: '模拟考试达到80分', icon: '🎉', category: 'exam', threshold: 80 },
  exam_score_90: { id: 'exam_score_90', title: '优秀成绩', description: '模拟考试达到90分', icon: '🏅', category: 'exam', threshold: 90 },
  favorites_10: { id: 'favorites_10', title: '收藏家', description: '收藏10道题目', icon: '❤️', category: 'general', threshold: 10 },
  favorites_50: { id: 'favorites_50', title: '资深收藏家', description: '收藏50道题目', icon: '💝', category: 'general', threshold: 50 },
  wrong_book_mastery: { id: 'wrong_book_mastery', title: '错题征服者', description: '掌握100道错题', icon: '✅', category: 'practice', threshold: 100 }
}

export function getAchievements() {
  const achievements = localStorage.getItem(ACHIEVEMENTS_KEY)
  return achievements ? JSON.parse(achievements) : { unlocked: [], unlockedDates: {}, stats: { totalUnlocked: 0, lastUnlocked: null } }
}

export function saveAchievements(achievements) {
  localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(achievements))
  markForSync()
}

export function unlockAchievement(achievementId) {
  const achievements = getAchievements()
  if (achievements.unlocked.includes(achievementId)) return { success: false, message: '成就已解锁' }
  const definition = ACHIEVEMENT_DEFINITIONS[achievementId]
  if (!definition) return { success: false, message: '成就不存在' }
  achievements.unlocked.push(achievementId)
  achievements.unlockedDates[achievementId] = new Date().toISOString()
  achievements.stats.totalUnlocked++
  achievements.stats.lastUnlocked = achievementId
  saveAchievements(achievements)
  return { success: true, message: `🎉 解锁新成就: ${definition.title}`, achievement: definition }
}

export function checkAchievements() {
  const results = []
  const vocabStats = getVocabularyStats()
  const learningStats = storageGetLearningStats()
  const favorites = storageGetFavorites()
  const wrongBook = storageGetWrongBook()
  
  const totalWords = vocabStats.totalWordsLearned
  const wordAchievements = [{ id: 'words_10', threshold: 10 }, { id: 'words_50', threshold: 50 }, { id: 'words_100', threshold: 100 }, { id: 'words_500', threshold: 500 }, { id: 'words_1000', threshold: 1000 }]
  for (const wa of wordAchievements) if (totalWords >= wa.threshold) { const result = unlockAchievement(wa.id); if (result.success) results.push(result) }

  const totalQuestions = learningStats.totalQuestions || 0
  const questionAchievements = [{ id: 'questions_50', threshold: 50 }, { id: 'questions_100', threshold: 100 }, { id: 'questions_500', threshold: 500 }, { id: 'questions_1000', threshold: 1000 }]
  for (const qa of questionAchievements) if (totalQuestions >= qa.threshold) { const result = unlockAchievement(qa.id); if (result.success) results.push(result) }

  const streakDays = vocabStats.streakDays
  const streakAchievements = [{ id: 'streak_3', threshold: 3 }, { id: 'streak_7', threshold: 7 }, { id: 'streak_30', threshold: 30 }, { id: 'streak_100', threshold: 100 }]
  for (const sa of streakAchievements) if (streakDays >= sa.threshold) { const result = unlockAchievement(sa.id); if (result.success) results.push(result) }

  const favoritesCount = favorites.length
  if (favoritesCount >= 10) { const result = unlockAchievement('favorites_10'); if (result.success) results.push(result) }
  if (favoritesCount >= 50) { const result = unlockAchievement('favorites_50'); if (result.success) results.push(result) }

  const masteredWrong = wrongBook.filter(item => item.mastered).length
  if (masteredWrong >= 100) { const result = unlockAchievement('wrong_book_mastery'); if (result.success) results.push(result) }

  return results
}

export function getAllUnlockedAchievements() {
  const achievements = getAchievements()
  return achievements.unlocked.map(id => ACHIEVEMENT_DEFINITIONS[id]).filter(Boolean)
}

export function getAchievementProgress(achievementId) {
  const definition = ACHIEVEMENT_DEFINITIONS[achievementId]
  if (!definition || !definition.threshold) return null
  const vocabStats = getVocabularyStats()
  const learningStats = storageGetLearningStats()
  const favorites = storageGetFavorites()
  let current = 0
  switch (achievementId) {
    case 'words_10': case 'words_50': case 'words_100': case 'words_500': case 'words_1000': current = vocabStats.totalWordsLearned; break
    case 'questions_50': case 'questions_100': case 'questions_500': case 'questions_1000': current = learningStats.totalQuestions || 0; break
    case 'favorites_10': case 'favorites_50': current = favorites.length; break
    case 'wrong_book_mastery': const wrongBook = storageGetWrongBook(); current = wrongBook.filter(item => item.mastered).length; break
  }
  return { current, threshold: definition.threshold, percentage: Math.min(Math.round((current / definition.threshold) * 100), 100) }
}

// ============ Social Sharing ============

const SHARES_KEY = 'cet4_shares'

export function getShareHistory() {
  const history = localStorage.getItem(SHARES_KEY)
  return history ? JSON.parse(history) : []
}

export function recordShare(shareData) {
  const history = getShareHistory()
  history.push({
    ...shareData,
    timestamp: new Date().toISOString()
  })
  localStorage.setItem(SHARES_KEY, JSON.stringify(history))
  markForSync()
}

// Generate share content for different types of shares
export function generateShareContent(type, data) {
  const baseUrl = window.location.origin
  const shares = {
    exam_result: () => {
      const { score, totalQuestions, correctCount } = data
      return {
        title: `我在CET-4模拟考试中获得了${score}分！`,
        text: `完成了${totalQuestions}道题，答对${correctCount}道。快来一起练习吧！`,
        url: `${baseUrl}/exam`
      }
    },
    achievement: () => {
      const { achievement } = data
      return {
        title: `解锁成就：${achievement.title}`,
        text: `${achievement.description}！我已经在CET-4学习系统中获得了这个成就，你也来试试吧！`,
        url: baseUrl
      }
    },
    vocabulary_progress: () => {
      const { wordsLearned } = data
      return {
        title: `我已经学习了${wordsLearned}个四级单词！`,
        text: '坚持每日学习，词汇量持续增长。加入CET-4学习计划，一起进步！',
        url: baseUrl
      }
    },
    study_streak: () => {
      const { streakDays } = data
      return {
        title: `我已经连续学习${streakDays}天了！`,
        text: `坚持学习${streakDays}天，养成良好习惯。来CET-4学习系统一起打卡吧！`,
        url: baseUrl
      }
    },
    favorites: () => {
      const { favoritesCount } = data
      return {
        title: `我收藏了${favoritesCount}道四级题目`,
        text: '收藏难题，重点突破。使用CET-4学习系统，高效备考！',
        url: baseUrl
      }
    }
  }

  const generator = shares[type]
  return generator ? generator() : { title: '', text: '', url: baseUrl }
}

// Use Web Share API if available
export async function shareViaWebAPI(shareData) {
  if (navigator.share) {
    try {
      await navigator.share(shareData)
      return { success: true, method: 'web' }
    } catch (error) {
      console.error('Web Share failed:', error)
      return { success: false, error: error.message }
    }
  }
  return { success: false, message: 'Web Share API not supported' }
}

// Copy to clipboard
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text)
    return { success: true }
  } catch (error) {
    console.error('Copy failed:', error)
    return { success: false, error: error.message }
  }
}

// Generate social media share URLs
export function getSocialShareURL(type, platform, data) {
  const baseUrl = encodeURIComponent(window.location.origin)
  const shareContent = generateShareContent(type, data)
  const title = encodeURIComponent(shareContent.title)
  const text = encodeURIComponent(shareContent.text)
  const url = encodeURIComponent(shareContent.url)

  const platforms = {
    twitter: `https://twitter.com/intent/tweet?text=${title}&url=${url}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
    weibo: `https://service.weibo.com/share/share.php?url=${url}&title=${title}`,
    qq: `https://connect.qq.com/widget/shareqq/index.html?url=${url}&title=${title}&summary=${text}`,
    wechat: null // WeChat requires QR code
  }

  return platforms[platform] || null
}
