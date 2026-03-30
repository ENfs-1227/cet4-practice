import {
  STORAGE_KEYS,
  initStorage,
  storageGetUserRecords,
  storageSaveUserRecord,
  storageGetWrongBook,
  storageAddWrongQuestion,
  storageRemoveWrongQuestion,
  storageMarkQuestionMastered,
  storageGetLearningStats,
  storageUpdateStatsAfterSession,
  storageResetStats,
  // Vocabulary progress functions from storage
  getVocabularyAllProgress,
  saveVocabularyProgress,
  getVocabularyProgress,
  getVocabularyStats,
  resetVocabularyProgress
} from './storage'

// Re-export vocabulary progress functions for backward compatibility
export {
  getVocabularyAllProgress,
  saveVocabularyProgress,
  getVocabularyProgress,
  getVocabularyStats,
  resetVocabularyProgress
}

// 词汇缓存大小限制，避免性能问题
const MAX_CACHE_SIZE = 4000
let vocabularyCache = null

// 加载词汇数据
export async function loadVocabulary() {
  if (vocabularyCache) return vocabularyCache

  try {
    const response = await fetch('/data/vocabulary.json')
    vocabularyCache = await response.json()
    return vocabularyCache
  } catch (error) {
    console.error('加载词汇数据失败:', error)
    return []
  }
}

// 获取所有词汇
export function getAllVocabulary() {
  return vocabularyCache || []
}

// 根据ID获取词汇
export function getVocabularyById(id) {
  return vocabularyCache?.find(word => word.id === id)
}

// 按频率筛选词汇
export function getVocabularyByFrequency(minFrequency = 1) {
  return vocabularyCache?.filter(word => word.frequency >= minFrequency)
}

// 按难度筛选词汇
export function getVocabularyByLevel(level) {
  return vocabularyCache?.filter(word => word.level === level)
}

// 随机选择词汇
export function randomSelectVocabulary(count) {
  if (!vocabularyCache) return []

  const shuffled = [...vocabularyCache].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, Math.min(count, vocabularyCache.length))
}

// ========== 词汇进度管理 ==========

// 保存词汇学习进度 (now uses storage function)
// 获取指定日期的词汇进度 (now uses storage function)
// 获取所有历史进度 (now uses storage function)
// 获取词汇学习统计 (now uses storage function)
// 重置词汇进度 (now uses storage function)

// 获取需要复习的单词（标记为unknown的）
export function getReviewWords() {
  const today = new Date().toISOString().split('T')[0]
  const progress = getVocabularyProgress(today)
  const allWords = getAllVocabulary()

  // 找到今天标记为unknown的单词
  const unknownIds = Object.keys(progress.wordStatus).filter(
    id => progress.wordStatus[id] === 'unknown'
  )

  return allWords.filter(word => unknownIds.includes(word.id.toString()))
}

// 初始化
initStorage()
