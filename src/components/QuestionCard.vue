<template>
  <div class="question-card bg-white rounded-lg shadow-md p-6 mb-4">
    <div class="question-header mb-4">
      <div class="flex justify-between items-center">
        <span class="text-sm text-gray-500">第 {{ currentIndex + 1 }} 题 / 共 {{ totalQuestions }} 题</span>
        <div class="flex items-center gap-2">
          <button
            @click="toggleFavorite"
            class="favorite-btn p-1 rounded-full transition-colors"
            :class="isFavorite ? 'text-red-500 hover:text-red-600' : 'text-gray-400 hover:text-gray-600'"
            title="收藏题目"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"/>
            </svg>
          </button>
          <span class="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
            {{ getSectionName(question.section) }}
            <span v-if="question.subtype"> · {{ getSubtypeName(question.subtype) }}</span>
          </span>
        </div>
      </div>
    </div>

    <div class="question-content">
      <p class="text-lg mb-4 whitespace-pre-wrap">{{ question.question }}</p>

      <!-- 听力音频 -->
      <div v-if="question.type === 'listening' && question.audio">
        <AudioPlayer
          :src="getAudioUrl(question.audio)"
          :duration="question.audioDuration"
          @ended="onAudioEnded"
        />
      </div>

      <!-- 阅读理解 - 文章区域 -->
      <div v-if="question.type === 'reading' && question.passage" class="mb-4">
        <div class="p-4 bg-gray-50 rounded-lg border">
          <p class="text-gray-700 whitespace-pre-wrap">{{ question.passage }}</p>
        </div>
      </div>

      <!-- 选词填空 -->
      <div v-if="question.type === 'reading' && question.subtype === 'banked_cloze'" class="mb-4">
        <div v-for="(blank, index) in question.blanks" :key="index" class="mb-2">
          <span class="inline-block w-8 text-center font-semibold">{{ blank.position + 1 }}.</span>
          <select
            v-model="userAnswers[blank.position]"
            :disabled="showResult"
            class="ml-2 px-3 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">请选择</option>
            <option v-for="(opt, idx) in blank.options" :key="idx" :value="idx">
              {{ opt.charAt(0) }} {{ opt.substring(2) }}
            </option>
          </select>
        </div>
      </div>

      <!-- 选择题选项 -->
      <div v-if="question.type !== 'reading' || question.subtype !== 'banked_cloze'" class="options space-y-2">
        <div
          v-for="(option, index) in question.options"
          :key="index"
          class="option-item p-3 border rounded-lg cursor-pointer transition-all"
          :class="{
            'border-blue-500 bg-blue-50': selectedAnswer === index,
            'border-gray-300 hover:border-blue-300': selectedAnswer === null || selectedAnswer !== index,
            'border-green-500 bg-green-50': showResult && index === question.answer,
            'border-red-500 bg-red-50': showResult && selectedAnswer === index && index !== question.answer
          }"
          @click="selectAnswer(index)"
        >
          <span class="option-label font-medium mr-2">{{ option.charAt(0) }}</span>
          <span class="option-text">{{ option.substring(2) }}</span>
          <span v-if="showResult" class="ml-auto">
            <svg v-if="index === question.answer" class="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
            </svg>
            <svg v-else-if="selectedAnswer === index && index !== question.answer" class="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
            </svg>
          </span>
        </div>
      </div>

      <!-- 写作翻译输入框 -->
      <div v-if="question.type === 'writing'" class="writing-input mt-4">
        <textarea
          v-model="writingAnswer"
          class="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows="6"
          placeholder="请输入您的答案..."
          :disabled="showResult"
        ></textarea>
      </div>

      <!-- 解析 -->
      <div v-if="showResult" class="explanation mt-4 p-4 bg-gray-50 rounded-lg border-l-4" :class="isCorrect ? 'border-green-500' : 'border-red-500'">
        <h4 class="font-semibold mb-2" :class="isCorrect ? 'text-green-700' : 'text-red-700'">
          {{ isCorrect ? '✓ 回答正确！' : '✗ 回答错误' }}
        </h4>
        <p class="text-gray-700">
          <span class="font-semibold">正确答案：</span>
          {{ getCorrectAnswerText() }}
        </p>
        <p class="text-gray-700 mt-2">
          <span class="font-semibold">解析：</span>{{ question.explanation }}
        </p>
      </div>

      <!-- 操作按钮 -->
      <div class="actions mt-4 flex justify-between items-center">
        <div class="navigation flex gap-2">
          <button
            @click="prevQuestion"
            :disabled="currentIndex === 0"
            class="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            上一题
          </button>
          <button
            @click="nextQuestion"
            :disabled="currentIndex >= totalQuestions - 1"
            class="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            下一题
          </button>
        </div>

        <div class="submit-section">
          <button
            v-if="!showResult && canSubmit"
            @click="submitAnswer"
            class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            提交答案
          </button>
          <span v-else-if="showResult" class="text-sm text-gray-500">
            {{ isCorrect ? '回答正确' : '已加入错题本' }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import AudioPlayer from './AudioPlayer.vue'
import { isFavorite as checkIsFavorite, toggleFavorite as toggleQuestionFavorite } from '../utils/questionManager'

const props = defineProps({
  question: {
    type: Object,
    required: true
  },
  currentIndex: {
    type: Number,
    required: true
  },
  totalQuestions: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['submit', 'prev', 'next'])

const selectedAnswer = ref(null)
const writingAnswer = ref('')
const userAnswers = ref({})
const showResult = ref(false)
const isFav = ref(false)

const isFavorite = computed(() => {
  return isFav.value
})

onMounted(() => {
  isFav.value = checkIsFavorite(props.question.id.toString())
})

function toggleFavorite() {
  const newState = toggleQuestionFavorite(props.question.id.toString())
  isFav.value = newState
}

const isCorrect = computed(() => {
  if (!showResult.value) return false

  if (props.question.type === 'reading' && props.question.subtype === 'banked_cloze') {
    const blanks = props.question.blanks || []
    return blanks.every((blank, idx) => userAnswers.value[blank.position] == blank.answer)
  }

  if (props.question.type === 'choice' || props.question.type === 'listening' || props.question.type === 'vocabulary') {
    return selectedAnswer.value === props.question.answer
  }

  return false
})

const canSubmit = computed(() => {
  if (props.question.type === 'writing') {
    return writingAnswer.value.trim().length > 0
  }
  if (props.question.type === 'reading' && props.question.subtype === 'banked_cloze') {
    const blanks = props.question.blanks || []
    return blanks.every(blank => userAnswers.value[blank.position] !== undefined)
  }
  return selectedAnswer.value !== null
})

function selectAnswer(index) {
  if (showResult.value) return
  selectedAnswer.value = index
}

function getSectionName(section) {
  const names = {
    '听力': '听力',
    '阅读': '阅读',
    '词汇语法': '词汇语法',
    '写作翻译': '写作翻译'
  }
  return names[section] || section
}

function getSubtypeName(subtype) {
  const names = {
    'short_conversation': '短对话',
    'long_conversation': '长对话',
    'passage': '篇章',
    'banked_cloze': '选词填空',
    'careful_reading': '仔细阅读',
    'matching': '匹配',
    'word_choice': '词汇选择',
    'cloze': '完形填空'
  }
  return names[subtype] || subtype
}

function getAudioUrl(audioPath) {
  return audioPath.startsWith('http') ? audioPath : `/${audioPath}`
}

function getCorrectAnswerText() {
  if (props.question.type === 'reading' && props.question.subtype === 'banked_cloze') {
    const blanks = props.question.blanks || []
    return blanks.map(b => b.options[b.answer].substring(2)).join(' ')
  }
  if (props.question.options && props.question.answer !== undefined) {
    return props.question.options[props.question.answer].substring(2)
  }
  return props.question.answer
}

function submitAnswer() {
  let isUserCorrect = false

  if (props.question.type === 'reading' && props.question.subtype === 'banked_cloze') {
    const blanks = props.question.blanks || []
    isUserCorrect = blanks.every((blank, idx) => userAnswers.value[blank.position] == blank.answer)
  } else if (props.question.type === 'choice' || props.question.type === 'listening' || props.question.type === 'vocabulary') {
    isUserCorrect = selectedAnswer.value === props.question.answer
  } else {
    isUserCorrect = true // 写作翻译题暂不自动判分
  }

  emit('submit', {
    questionId: props.question.id,
    userAnswer: props.question.type === 'choice' || props.question.type === 'listening' || props.question.type === 'vocabulary' ? selectedAnswer.value : (writingAnswer.value || userAnswers.value),
    isCorrect: isUserCorrect
  })

  showResult.value = true
}

function prevQuestion() {
  emit('prev')
}

function nextQuestion() {
  emit('next')
}

function onAudioEnded() {
  // 音频播放完成，可以自动下一题（可选）
}
</script>

<style scoped>
.question-card {
  transition: all 0.3s ease;
}

.favorite-btn {
  transition: all 0.2s ease;
}

.favorite-btn:hover {
  transform: scale(1.1);
}

.option-item {
  transition: all 0.2s ease;
}

.option-item:hover {
  transform: translateX(4px);
}
</style>
