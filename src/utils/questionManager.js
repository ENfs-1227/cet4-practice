import { STORAGE_KEYS, initStorage, storageGetUserRecords, storageSaveUserRecord, storageGetWrongBook, storageAddWrongQuestion, storageRemoveWrongQuestion, storageMarkQuestionMastered, storageGetLearningStats, storageUpdateStatsAfterSession, storageResetStats, storageGetFavorites, storageAddFavorite, storageRemoveFavorite, storageToggleFavorite, storageIsFavorite, storageGetAllSections, storageGetSectionStats } from './storage'

let questionsCache = null

export async function loadQuestions() {
  if (questionsCache) return questionsCache

  try {
    const response = await fetch('/data/questions.json')
    questionsCache = await response.json()
    return questionsCache
  } catch (error) {
    console.error('加载题库失败:', error)
    return []
  }
}

export function getAllQuestions() {
  return questionsCache || []
}

export function getQuestionsBySection(section) {
  return questionsCache ? questionsCache.filter(q => q.section === section) : []
}

export function getQuestionsByType(type) {
  return questionsCache ? questionsCache.filter(q => q.type === type) : []
}

export function randomSelectQuestions(count, filter = {}) {
  let questions = questionsCache || []

  if (filter.section && filter.section !== 'all') {
    questions = questions.filter(q => filter.section.includes(q.section))
  }
  if (filter.difficulty && filter.difficulty !== 'all') {
    questions = questions.filter(q => q.difficulty === filter.difficulty)
  }

  const shuffled = [...questions].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, Math.min(count, questions.length))
}

export function getUserRecords() {
  return storageGetUserRecords()
}

export function saveUserRecord(record) {
  storageSaveUserRecord(record)
}

export function getWrongBook() {
  return storageGetWrongBook()
}

export function addWrongQuestion(questionId) {
  storageAddWrongQuestion(questionId)
}

export function removeWrongQuestion(questionId) {
  storageRemoveWrongQuestion(questionId)
}

export function markQuestionMastered(questionId, mastered = true) {
  storageMarkQuestionMastered(questionId, mastered)
}

export function getLearningStats() {
  return storageGetLearningStats()
}

export function updateStatsAfterSession(record) {
  storageUpdateStatsAfterSession(record)
}

export function resetStats() {
  storageResetStats()
}

export function getAllSections() {
  if (!questionsCache) return []
  const sections = new Set(questionsCache.map(q => q.section))
  return Array.from(sections)
}

export function getSectionStats() {
  if (!questionsCache) return {}

  const stats = {}
  questionsCache.forEach(q => {
    if (!stats[q.section]) {
      stats[q.section] = { total: 0, correct: 0 }
    }
    stats[q.section].total++
  })

  const userStats = storageGetLearningStats()
  Object.keys(stats).forEach(section => {
    const progress = userStats.sectionProgress[section]
    if (progress) {
      stats[section].practiced = progress.practiced
      stats[section].correct = progress.correct
    } else {
      stats[section].practiced = 0
      stats[section].correct = 0
    }
  })

  return stats
}

// ============ Favorites Functions ============

export function getFavorites() {
  return storageGetFavorites()
}

export function addFavorite(questionId) {
  storageAddFavorite(questionId)
}

export function removeFavorite(questionId) {
  storageRemoveFavorite(questionId)
}

export function toggleFavorite(questionId) {
  return storageToggleFavorite(questionId)
}

export function isFavorite(questionId) {
  return storageIsFavorite(questionId)
}

export function getFavoriteQuestions() {
  const favorites = storageGetFavorites()
  const allQuestions = getAllQuestions()
  return allQuestions.filter(q => favorites.includes(q.id.toString()))
}

// 初始化
initStorage()
