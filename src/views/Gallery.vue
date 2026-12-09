<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import PageHeader from '../components/PageHeader.vue'

const STORAGE_KEY = 'ding-gallery'
const MAX_LOCAL_IMAGES = 12

// 如果想把照片长期展示在网站上，把图片放进 public/images，
// 再在这里添加 { id, src, tag, name } 即可。
const staticImages = [
  {
    id: 'static-campus',
    src: `${import.meta.env.BASE_URL}images/gallery-campus.svg`,
    tag: '校园',
    name: '校园的午后',
    isStatic: true
  },
  {
    id: 'static-badminton',
    src: `${import.meta.env.BASE_URL}images/gallery-badminton.svg`,
    tag: '运动',
    name: '羽毛球时间',
    isStatic: true
  },
  {
    id: 'static-study',
    src: `${import.meta.env.BASE_URL}images/gallery-study.svg`,
    tag: '学习',
    name: '桌面一角',
    isStatic: true
  }
]

const fileInput = ref(null)
const uploadTag = ref('生活')
const preview = ref(null)
const localImages = ref(loadImages())
const activeTag = ref('全部')
const lightboxIndex = ref(-1)
const message = ref('')
const compressing = ref(false)

let messageTimer = null

const tagOptions = ['生活', '校园', '运动', '学习', '风景', '朋友']

const allImages = computed(() => [...staticImages, ...localImages.value])

const tags = computed(() => ['全部', ...new Set(allImages.value.map((image) => image.tag))])

const filteredImages = computed(() => {
  if (activeTag.value === '全部') return allImages.value
  return allImages.value.filter((image) => image.tag === activeTag.value)
})

const currentImage = computed(() => filteredImages.value[lightboxIndex.value] || null)

function loadImages() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter((item) => item && typeof item.src === 'string' && item.src.startsWith('data:image/'))
  } catch (error) {
    return []
  }
}

function showMessage(text) {
  message.value = text
  clearTimeout(messageTimer)
  messageTimer = setTimeout(() => {
    message.value = ''
  }, 2800)
}

function formatSize(bytes) {
  if (!bytes) return '0 KB'
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`
}

function getDataUrlSize(dataUrl) {
  const base64 = dataUrl.split(',')[1] || ''
  return Math.round((base64.length * 3) / 4)
}

// 用 canvas 把图片压缩到最长边 1200px，减少 localStorage 占用
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    const objectUrl = URL.createObjectURL(file)

    image.onload = () => {
      const maxSize = 1200
      let width = image.width
      let height = image.height

      if (width > maxSize || height > maxSize) {
        const scale = Math.min(maxSize / width, maxSize / height)
        width = Math.round(width * scale)
        height = Math.round(height * scale)
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')
      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, width, height)
      context.drawImage(image, 0, 0, width, height)

      const src = canvas.toDataURL('image/jpeg', 0.72)
      URL.revokeObjectURL(objectUrl)
      resolve({
        src,
        width,
        height,
        size: getDataUrlSize(src)
      })
    }

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('图片读取失败'))
    }

    image.src = objectUrl
  })
}

async function handleFileChange(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return

  if (!file.type.startsWith('image/')) {
    showMessage('请选择图片文件。')
    return
  }

  if (file.size > 12 * 1024 * 1024) {
    showMessage('原图请不要超过 12 MB。')
    return
  }

  compressing.value = true
  try {
    const result = await compressImage(file)
    preview.value = {
      ...result,
      name: file.name,
      originalSize: file.size
    }
    showMessage('图片已压缩，确认后即可保存。')
  } catch (error) {
    showMessage('这张图片暂时无法读取，请换一张试试。')
  } finally {
    compressing.value = false
  }
}

function savePreview() {
  if (!preview.value) return

  if (localImages.value.length >= MAX_LOCAL_IMAGES) {
    showMessage(`本机最多保存 ${MAX_LOCAL_IMAGES} 张图片，请先删除一些。`)
    return
  }

  const newImage = {
    id: `local-${Date.now()}`,
    src: preview.value.src,
    tag: uploadTag.value.trim() || '生活',
    name: preview.value.name,
    isStatic: false
  }
  const nextImages = [...localImages.value, newImage]

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextImages))
    localImages.value = nextImages
    preview.value = null
    activeTag.value = '全部'
    showMessage('图片已保存到本机相册。')
  } catch (error) {
    showMessage('浏览器本地空间不足，请删除旧图片后再试。')
  }
}

function cancelPreview() {
  preview.value = null
  showMessage('')
}

function openLightbox(index) {
  lightboxIndex.value = index
}

function closeLightbox() {
  lightboxIndex.value = -1
}

function prevImage() {
  if (!filteredImages.value.length) return
  lightboxIndex.value =
    (lightboxIndex.value - 1 + filteredImages.value.length) % filteredImages.value.length
}

function nextImage() {
  if (!filteredImages.value.length) return
  lightboxIndex.value = (lightboxIndex.value + 1) % filteredImages.value.length
}

function deleteCurrentImage() {
  const image = currentImage.value
  if (!image || image.isStatic) return

  if (!window.confirm(`确定从本机相册删除「${image.name}」吗？`)) return

  const nextImages = localImages.value.filter((item) => item.id !== image.id)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextImages))
  } catch (error) {
    showMessage('删除失败，请稍后再试。')
    return
  }

  localImages.value = nextImages
  if (!filteredImages.value.length) {
    closeLightbox()
  } else {
    lightboxIndex.value = Math.min(lightboxIndex.value, filteredImages.value.length - 1)
  }
  showMessage('图片已从本机相册删除。')
}

function onKeydown(event) {
  if (lightboxIndex.value < 0) return
  if (event.key === 'Escape') closeLightbox()
  if (event.key === 'ArrowLeft') prevImage()
  if (event.key === 'ArrowRight') nextImage()
}

watch(activeTag, () => {
  closeLightbox()
})

watch(tags, (list) => {
  if (activeTag.value !== '全部' && !list.includes(activeTag.value)) {
    activeTag.value = '全部'
  }
})

watch(lightboxIndex, (index) => {
  document.body.style.overflow = index >= 0 ? 'hidden' : ''
})

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
  clearTimeout(messageTimer)
})
</script>

<template>
  <div class="page">
    <div class="container">
      <PageHeader
        eyebrow="LITTLE MOMENTS"
        title="相册"
        description="把生活里值得留下的瞬间收在这里。上传的图片会先压缩，再保存到本机浏览器。"
      >
        <template #actions>
          <span class="tag tag-accent">本地相册 · {{ allImages.length }} 张</span>
        </template>
      </PageHeader>

      <section class="upload-panel card" data-reveal>
        <div class="upload-copy">
          <span class="upload-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 16V4M7 9l5-5 5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
            </svg>
          </span>
          <div>
            <h2>添加一张本地图片</h2>
            <p>支持 JPG、PNG 等常见格式，最长边会自动压缩到 1200px。</p>
          </div>
        </div>
        <button class="btn btn-primary" type="button" :disabled="compressing" @click="fileInput?.click()">
          {{ compressing ? '正在压缩...' : '选择图片' }}
        </button>
        <input ref="fileInput" class="hidden-input" type="file" accept="image/*" @change="handleFileChange" />
      </section>

      <Transition name="preview">
        <section v-if="preview" class="preview-card card" data-reveal>
          <div class="preview-image">
            <img :src="preview.src" alt="待保存图片预览" />
          </div>
          <div class="preview-info">
            <p class="eyebrow">READY TO SAVE</p>
            <h2>图片预览</h2>
            <p class="preview-name">{{ preview.name }}</p>
            <div class="preview-meta">
              <span>{{ preview.width }} × {{ preview.height }}</span>
              <span>原图 {{ formatSize(preview.originalSize) }}</span>
              <span>压缩后 {{ formatSize(preview.size) }}</span>
            </div>
            <div class="preview-tag">
              <label for="upload-tag">标签</label>
              <input
                id="upload-tag"
                v-model="uploadTag"
                class="input"
                type="text"
                maxlength="8"
                list="gallery-tag-options"
                placeholder="例如：生活"
              />
              <datalist id="gallery-tag-options">
                <option v-for="tag in tagOptions" :key="tag" :value="tag"></option>
              </datalist>
            </div>
            <div class="preview-actions">
              <button class="btn btn-primary" type="button" @click="savePreview">保存到相册</button>
              <button class="btn btn-ghost" type="button" @click="cancelPreview">取消</button>
            </div>
          </div>
        </section>
      </Transition>

      <p v-if="message" class="gallery-message" role="status">{{ message }}</p>

      <div class="filter-row" data-reveal>
        <div class="filter-tags" aria-label="按标签筛选图片">
          <button
            v-for="tag in tags"
            :key="tag"
            type="button"
            class="filter-btn"
            :class="{ active: activeTag === tag }"
            @click="activeTag = tag"
          >
            {{ tag }}
          </button>
        </div>
        <span class="filter-count">{{ filteredImages.length }} 张照片</span>
      </div>

      <div v-if="filteredImages.length" class="photo-grid">
        <button
          v-for="(image, index) in filteredImages"
          :key="image.id"
          class="photo-item"
          type="button"
          :aria-label="`查看图片：${image.name}`"
          @click="openLightbox(index)"
        >
          <img :src="image.src" :alt="image.name" loading="lazy" />
          <span class="photo-overlay">
            <span class="photo-tag">{{ image.tag }}</span>
            <span class="photo-name">{{ image.name }}</span>
          </span>
          <span v-if="image.isStatic" class="repo-badge">仓库图片</span>
        </button>
      </div>

      <div v-else class="empty" data-reveal>
        这个标签下还没有照片，换一个标签看看吧。
      </div>

      <div class="gallery-note notice" data-reveal>
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5" />
          <path d="M12 10.5V17M12 7.2v.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
        <span>
          上传的图片只保存在本机浏览器中，换设备或清理浏览器数据后会丢失。
          想长期展示的照片，请放进 <code>public/images</code>，再添加到页面里的静态图片数组。
        </span>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="lightbox">
        <div v-if="currentImage" class="lightbox" role="dialog" aria-modal="true" aria-label="图片预览" @click.self="closeLightbox">
          <div class="lightbox-top">
            <span class="lightbox-counter">{{ lightboxIndex + 1 }} / {{ filteredImages.length }}</span>
            <button class="lightbox-close" type="button" aria-label="关闭预览" @click="closeLightbox">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
              </svg>
            </button>
          </div>

          <button v-if="filteredImages.length > 1" class="lightbox-nav prev" type="button" aria-label="上一张" @click.stop="prevImage">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m15 5-7 7 7 7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <figure class="lightbox-figure" @click.stop>
            <img :src="currentImage.src" :alt="currentImage.name" />
            <figcaption>
              <div>
                <strong>{{ currentImage.name }}</strong>
                <span>{{ currentImage.tag }}{{ currentImage.isStatic ? ' · 仓库图片' : ' · 本机图片' }}</span>
              </div>
              <button
                v-if="!currentImage.isStatic"
                class="btn btn-danger btn-sm"
                type="button"
                @click="deleteCurrentImage"
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 7h16M9 7V4h6v3M7 7l.8 13h8.4L17 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                删除这张
              </button>
            </figcaption>
          </figure>

          <button v-if="filteredImages.length > 1" class="lightbox-nav next" type="button" aria-label="下一张" @click.stop="nextImage">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m9 5 7 7-7 7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.upload-panel {
  display: flex;
  padding: 23px 25px;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.upload-copy {
  display: flex;
  align-items: center;
  gap: 16px;
}

.upload-icon {
  display: grid;
  width: 48px;
  height: 48px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 14px;
  color: var(--accent-deep);
  background: var(--accent-soft);
}

.upload-icon svg {
  width: 23px;
  height: 23px;
}

.upload-copy h2 {
  font-size: 1.12rem;
}

.upload-copy p {
  margin-top: 5px;
  color: var(--muted);
  font-size: 0.78rem;
  line-height: 1.65;
}

.hidden-input {
  display: none;
}

.preview-card {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 26px;
  margin-top: 18px;
  padding: 22px;
}

.preview-image {
  overflow: hidden;
  border-radius: 15px;
  background: var(--surface-2);
}

.preview-image img {
  width: 100%;
  height: 100%;
  max-height: 280px;
  object-fit: cover;
}

.preview-info {
  display: flex;
  padding: 6px 0;
  flex-direction: column;
  justify-content: center;
}

.preview-info .eyebrow {
  margin-bottom: 9px;
}

.preview-info h2 {
  font-size: 1.55rem;
}

.preview-name {
  margin-top: 7px;
  overflow: hidden;
  color: var(--muted);
  font-size: 0.8rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.preview-meta {
  display: flex;
  gap: 7px;
  margin-top: 14px;
  flex-wrap: wrap;
}

.preview-meta span {
  padding: 5px 9px;
  border-radius: 7px;
  color: var(--muted);
  background: var(--surface-2);
  font-size: 0.68rem;
}

.preview-tag {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 18px;
}

.preview-tag label {
  color: var(--muted);
  font-size: 0.77rem;
  white-space: nowrap;
}

.preview-tag .input {
  max-width: 210px;
  min-height: 40px;
}

.preview-actions {
  display: flex;
  gap: 9px;
  margin-top: 18px;
  flex-wrap: wrap;
}

.gallery-message {
  margin-top: 14px;
  padding: 10px 14px;
  border-radius: 10px;
  color: var(--accent-deep);
  background: var(--accent-soft);
  font-size: 0.78rem;
}

.filter-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin: 34px 0 20px;
}

.filter-tags {
  display: flex;
  gap: 7px;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 8px 14px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  background: transparent;
  font-size: 0.77rem;
  transition:
    color 0.3s var(--ease),
    background-color 0.3s var(--ease),
    border-color 0.3s var(--ease);
}

.filter-btn:hover {
  border-color: var(--accent);
  color: var(--accent-deep);
}

.filter-btn.active {
  border-color: transparent;
  color: #f5f4ef;
  background: var(--accent-deep);
}

[data-theme="dark"] .filter-btn.active {
  color: #1a1f1b;
}

.filter-count {
  color: var(--muted);
  font-size: 0.74rem;
  white-space: nowrap;
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.photo-item {
  position: relative;
  overflow: hidden;
  padding: 0;
  border-radius: 17px;
  aspect-ratio: 4 / 3;
  background: var(--surface-2);
  box-shadow: var(--shadow-sm);
  text-align: left;
}

.photo-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s var(--ease);
}

.photo-item:hover img {
  transform: scale(1.05);
}

.photo-overlay {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  padding: 34px 16px 14px;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  color: #fff;
  background: linear-gradient(transparent, rgba(22, 27, 23, 0.72));
  opacity: 0;
  transition: opacity 0.35s var(--ease);
}

.photo-item:hover .photo-overlay,
.photo-item:focus-visible .photo-overlay {
  opacity: 1;
}

.photo-tag {
  padding: 3px 8px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  font-size: 0.62rem;
  backdrop-filter: blur(6px);
}

.photo-name {
  overflow: hidden;
  font-size: 0.74rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.repo-badge {
  position: absolute;
  top: 11px;
  left: 11px;
  padding: 4px 8px;
  border-radius: 999px;
  color: #fff;
  background: rgba(29, 35, 31, 0.55);
  font-size: 0.58rem;
  letter-spacing: 0.04em;
  backdrop-filter: blur(6px);
}

.gallery-note {
  margin-top: 28px;
}

.gallery-note code {
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--surface);
  font-size: 0.75rem;
}

.preview-enter-active,
.preview-leave-active {
  transition:
    opacity 0.35s var(--ease),
    transform 0.35s var(--ease);
}

.preview-enter-from,
.preview-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ---------- 灯箱 ---------- */
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  padding: 72px 88px 38px;
  align-items: center;
  justify-content: center;
  background: rgba(14, 18, 15, 0.88);
  backdrop-filter: blur(12px);
}

.lightbox-top {
  position: absolute;
  top: 22px;
  right: 26px;
  left: 26px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.lightbox-counter {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.75rem;
  letter-spacing: 0.08em;
}

.lightbox-close,
.lightbox-nav {
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 50%;
  color: #fff;
  background: rgba(255, 255, 255, 0.08);
  transition: background-color 0.3s var(--ease);
}

.lightbox-close:hover,
.lightbox-nav:hover {
  background: rgba(255, 255, 255, 0.17);
}

.lightbox-close svg,
.lightbox-nav svg {
  width: 22px;
  height: 22px;
}

.lightbox-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
}

.lightbox-nav.prev {
  left: 24px;
}

.lightbox-nav.next {
  right: 24px;
}

.lightbox-figure {
  display: flex;
  width: min(980px, 100%);
  max-height: 100%;
  flex-direction: column;
  gap: 14px;
}

.lightbox-figure img {
  width: 100%;
  max-height: calc(100vh - 190px);
  border-radius: 12px;
  object-fit: contain;
}

.lightbox-figure figcaption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  color: #fff;
}

.lightbox-figure strong {
  display: block;
  font-size: 0.9rem;
  font-weight: 600;
}

.lightbox-figure figcaption span {
  display: block;
  margin-top: 3px;
  color: rgba(255, 255, 255, 0.55);
  font-size: 0.7rem;
}

.lightbox-enter-active,
.lightbox-leave-active {
  transition: opacity 0.3s var(--ease);
}

.lightbox-enter-active .lightbox-figure,
.lightbox-leave-active .lightbox-figure {
  transition: transform 0.35s var(--ease);
}

.lightbox-enter-from,
.lightbox-leave-to {
  opacity: 0;
}

.lightbox-enter-from .lightbox-figure,
.lightbox-leave-to .lightbox-figure {
  transform: scale(0.97);
}

@media (max-width: 900px) {
  .photo-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .preview-card {
    grid-template-columns: 1fr;
  }

  .preview-image img {
    max-height: 240px;
  }
}

@media (max-width: 640px) {
  .upload-panel {
    align-items: flex-start;
    flex-direction: column;
  }

  .upload-panel .btn {
    width: 100%;
  }

  .photo-grid {
    gap: 10px;
  }

  .filter-row {
    align-items: flex-start;
    flex-direction: column;
    gap: 10px;
  }

  .lightbox {
    padding: 72px 16px 30px;
  }

  .lightbox-nav {
    top: auto;
    bottom: 18px;
    width: 40px;
    height: 40px;
    transform: none;
  }

  .lightbox-nav.prev {
    left: 18px;
  }

  .lightbox-nav.next {
    right: 18px;
  }

  .lightbox-figure {
    padding-bottom: 50px;
  }

  .lightbox-figure img {
    max-height: calc(100vh - 220px);
  }

  .lightbox-figure figcaption {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
