<template>
  <div class="social-share">
    <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold text-gray-800">分享到</h3>
          <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div class="mb-4">
          <div class="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg mb-4">
            <p class="font-medium text-gray-800 mb-1">{{ shareData.title }}</p>
            <p class="text-sm text-gray-600">{{ shareData.text }}</p>
          </div>

          <div class="grid grid-cols-3 gap-3 mb-4">
            <button
              v-if="navigator.share"
              @click="shareViaNative"
              class="flex flex-col items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg class="w-8 h-8 text-green-600 mb-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z"/>
              </svg>
              <span class="text-xs text-gray-600">系统分享</span>
            </button>

            <button
              @click="shareOnSocial('wechat')"
              class="flex flex-col items-center p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
            >
              <svg class="w-8 h-8 text-green-600 mb-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 01.213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 00.167-.054l1.903-1.114a.864.864 0 01.717-.098 10.16 10.16 0 002.837.403c.276 0 .543-.027.811-.05a5.79 5.79 0 01-2.95-.544l-.422-.32a.52.52 0 00-.557.288l-.03.091c-.042.126-.168.22-.297.223a.356.356 0 00-.16-.034l-.315-.183a.456.456 0 00-.236-.058l-.044.01-3.494 1.004a.51.51 0 00-.372.471c0 .146.076.281.201.373a.35.35 0 00.293-.072l.315-.183a.456.456 0 00-.054-.506c-.09-.147-.22-.265-.378-.345l-.046-.022a.52.52 0 00-.468.222l-.039.09a.298.298 0 00.062.363l1.305 1.054c-.037.156-.073.313-.073.475 0 .316.167.6.427.792a.63.63 0 00.398-.105l.315-.183a.52.52 0 00-.183-.51c-.09-.147-.22-.265-.378-.345l-.046-.022a.52.52 0 00-.468.222l-.039.09a.298.298 0 00.062.363l1.305 1.054a.293.293 0 00.343-.073c.132-.12.24-.255.325-.406.06-.105.111-.214.154-.327a.585.585 0 01.073-.334l.037-.09a.52.52 0 00.024-.445c-.09-.147-.22-.265-.378-.345z"/>
              </svg>
              <span class="text-xs text-gray-600">微信</span>
            </button>

            <button
              @click="shareOnSocial('weibo')"
              class="flex flex-col items-center p-3 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
            >
              <svg class="w-8 h-8 text-red-600 mb-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10.098 20.323c-3.977.391-7.414-1.406-7.672-4.02-.259-2.609 2.759-5.047 6.74-5.441 3.979-.394 7.413 1.404 7.671 4.018.259 2.6-2.759 5.049-6.739 5.443zM9.05 17.219c-.384.616-1.208.884-1.829.602-.612-.279-.793-.991-.406-1.593.379-.595 1.176-.861 1.793-.601.622.263.82.972.442 1.592zm1.27-1.627c-.141.237-.449.353-.689.253-.236-.09-.313-.361-.177-.586.138-.227.436-.346.672-.24.239.09.315.36.194.573zm.176-2.719c-1.893-.493-4.033.45-4.857 2.118-.836 1.704-.026 3.591 1.886 4.21 1.983.64 4.318-.341 5.132-2.179.8-1.793-.201-3.642-2.161-4.149zm7.563-1.224c-.346-.105-.579-.18-.405-.649.381-1.017.422-1.896-.003-2.521-.795-1.169-2.966-1.107-5.452-.032 0 0-.782.344-.583-.279.386-1.21.329-2.221-.273-2.817-1.366-1.349-5.005.045-8.157 3.099C.957 11.96-.059 14.649.005 16.958c.12 4.428 3.621 7.125 7.273 7.125l.003-.002c2.169 0 4.458-.802 6.125-2.254.901-.781 1.525-1.799 1.839-2.987.109-.404-.092-.733-.401-.842z"/>
              </svg>
              <span class="text-xs text-gray-600">微博</span>
            </button>

            <button
              @click="shareOnSocial('qq')"
              class="flex flex-col items-center p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <svg class="w-8 h-8 text-blue-600 mb-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5.34 14.14c-.27.36-1.77.59-2.73.37-1.14-.25-1.88-1.11-1.65-1.83.27-.82 1.17-1.19 2.05-.98 1.12.27 1.68 1.18 1.33 2.44zm-.59-1.98c-.15.2-.95.32-1.46.19-.61-.15-1.18-.66-.99-1.05.15-.39.74-.52 1.23-.38.52.15.78.62.62 1.09l-.01.09z"/>
              </svg>
              <span class="text-xs text-gray-600">QQ</span>
            </button>

            <button
              @click="copyLink"
              class="flex flex-col items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg class="w-8 h-8 text-gray-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
              </svg>
              <span class="text-xs text-gray-600">复制链接</span>
            </button>
          </div>

          <div v-if="copySuccess" class="p-3 bg-green-50 text-green-700 rounded-lg text-sm text-center">
            ✓ 链接已复制到剪贴板
          </div>
        </div>

        <button
          @click="closeModal"
          class="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
        >
          取消
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { recordShare, generateShareContent, shareViaWebAPI, copyToClipboard } from '../utils/storage'

const props = defineProps({
  type: {
    type: String,
    required: true,
    validator: (value) => ['exam_result', 'achievement', 'vocabulary_progress', 'study_streak', 'favorites'].includes(value)
  },
  data: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['shared'])

const showModal = ref(false)
const copySuccess = ref(false)
const shareData = ref({})

function openModal() {
  shareData.value = generateShareContent(props.type, props.data)
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  copySuccess.value = false
}

async function shareViaNative() {
  const result = await shareViaWebAPI(shareData.value)
  if (result.success) {
    recordShare({ type: props.type, data: props.data, method: 'web' })
    emit('shared')
    closeModal()
  } else {
    alert('系统分享失败，请选择其他方式')
  }
}

function shareOnSocial(platform) {
  const url = generateShareURL(props.type, platform, props.data)
  if (url) {
    window.open(url, '_blank')
    recordShare({ type: props.type, data: props.data, method: platform })
    emit('shared')
    closeModal()
  } else {
    alert(`${platform}分享暂不支持，请使用复制链接功能`)
  }
}

async function copyLink() {
  const textToCopy = `${shareData.value.title}\n${shareData.value.text}\n${shareData.value.url}`
  const result = await copyToClipboard(textToCopy)
  if (result.success) {
    copySuccess.value = true
    recordShare({ type: props.type, data: props.data, method: 'clipboard' })
    emit('shared')
    setTimeout(() => {
      closeModal()
    }, 1500)
  } else {
    alert('复制失败，请手动复制')
  }
}

function generateShareURL(type, platform, data) {
  const baseUrl = window.location.origin
  const content = generateShareContent(type, data)
  const title = encodeURIComponent(content.title)
  const text = encodeURIComponent(content.text)
  const url = encodeURIComponent(content.url)

  const platforms = {
    weibo: `https://service.weibo.com/share/share.php?url=${url}&title=${title}`,
    qq: `https://connect.qq.com/widget/shareqq/index.html?url=${url}&title=${title}&summary=${text}`
  }

  return platforms[platform] || null
}

defineExpose({
  openModal
})
</script>
