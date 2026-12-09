<script setup>
import { onBeforeUnmount, ref } from 'vue'
import PageHeader from '../components/PageHeader.vue'

// 请把这里替换成你的真实邮箱和 GitHub 主页
const EMAIL = 'dingguanghao@example.com'
const GITHUB_URL = 'https://github.com/dingguanghao'
const GITHUB_NAME = 'github.com/dingguanghao'

const copyStatus = ref('')
let statusTimer = null

function showStatus(text) {
  copyStatus.value = text
  clearTimeout(statusTimer)
  statusTimer = setTimeout(() => {
    copyStatus.value = ''
  }, 2600)
}

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(EMAIL)
    showStatus('邮箱已复制到剪贴板。')
  } catch (error) {
    // 某些浏览器或非 HTTPS 环境不支持 Clipboard API，使用兼容方案
    const textarea = document.createElement('textarea')
    textarea.value = EMAIL
    textarea.style.position = 'fixed'
    textarea.style.top = '-1000px'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()

    try {
      const success = document.execCommand('copy')
      showStatus(success ? '邮箱已复制到剪贴板。' : `复制失败，请手动复制：${EMAIL}`)
    } catch (fallbackError) {
      showStatus(`复制失败，请手动复制：${EMAIL}`)
    }

    document.body.removeChild(textarea)
  }
}

onBeforeUnmount(() => {
  clearTimeout(statusTimer)
})
</script>

<template>
  <div class="page">
    <div class="container">
      <PageHeader
        eyebrow="GET IN TOUCH"
        title="联系方式"
        description="欢迎交流学习、项目或羽毛球。这里没有后端，也不收集任何信息，直接通过邮箱或 GitHub 找到我。"
      />

      <section class="contact-hero card" data-reveal>
        <div class="contact-copy">
          <p class="eyebrow">SAY HELLO</p>
          <h2>很高兴认识你。</h2>
          <p class="contact-intro">
            如果你也在学习编程，或者想分享一本好书、约一场球，
            都欢迎给我发邮件。简单的问题也可以直接聊。
          </p>

          <div class="contact-actions">
            <button class="btn btn-primary" type="button" @click="copyEmail">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.6" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
              </svg>
              复制邮箱
            </button>
            <a class="btn btn-ghost" :href="GITHUB_URL" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0 1 12 6.8c.85 0 1.71.11 2.51.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.86v2.77c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
              </svg>
              GitHub
            </a>
          </div>

          <p class="email-line">{{ EMAIL }}</p>
          <p v-if="copyStatus" class="copy-status" role="status">{{ copyStatus }}</p>
        </div>

        <div class="contact-art" aria-hidden="true">
          <div class="orbit orbit-one"></div>
          <div class="orbit orbit-two"></div>
          <div class="at-circle">@</div>
          <span class="art-note note-one">learn</span>
          <span class="art-note note-two">create</span>
          <span class="art-note note-three">share</span>
        </div>
      </section>

      <div class="contact-grid">
        <a class="contact-card card card-hover" :href="`mailto:${EMAIL}`" data-reveal>
          <span class="contact-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" stroke-width="1.6" />
              <path d="m4 7 8 6 8-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span class="contact-label">EMAIL</span>
          <strong>{{ EMAIL }}</strong>
          <span class="contact-action">发送邮件 →</span>
        </a>

        <a class="contact-card card card-hover" :href="GITHUB_URL" target="_blank" rel="noopener noreferrer" data-reveal>
          <span class="contact-icon">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0 1 12 6.8c.85 0 1.71.11 2.51.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.86v2.77c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
            </svg>
          </span>
          <span class="contact-label">GITHUB</span>
          <strong>{{ GITHUB_NAME }}</strong>
          <span class="contact-action">访问主页 →</span>
        </a>

        <div class="contact-card card" data-reveal>
          <span class="contact-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m3 9 9-5 9 5-9 5-9-5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
              <path d="M7 11v5c2 2 8 2 10 0v-5M21 9v6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
            </svg>
          </span>
          <span class="contact-label">SCHOOL</span>
          <strong>湖南农业大学</strong>
          <span class="contact-action muted">人工智能学院 · 计算机科学与技术</span>
        </div>
      </div>

      <div class="contact-bottom" data-reveal>
        <p>“保持好奇，持续输入。也许下一次见面，我们都已经比现在更好一点。”</p>
        <span>— 丁广浩</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.contact-hero {
  position: relative;
  display: grid;
  grid-template-columns: 1.25fr 0.75fr;
  align-items: center;
  gap: 40px;
  overflow: hidden;
  padding: 44px;
  background:
    radial-gradient(circle at 90% 10%, var(--accent-soft), transparent 45%),
    var(--surface);
  box-shadow: var(--shadow);
}

.contact-copy {
  position: relative;
  z-index: 1;
}

.contact-copy .eyebrow {
  margin-bottom: 12px;
}

.contact-copy h2 {
  font-size: clamp(2rem, 3.8vw, 3.1rem);
  letter-spacing: -0.04em;
}

.contact-intro {
  max-width: 520px;
  margin-top: 14px;
  color: var(--muted);
  font-size: 0.91rem;
  line-height: 1.9;
}

.contact-actions {
  display: flex;
  gap: 10px;
  margin-top: 25px;
  flex-wrap: wrap;
}

.email-line {
  margin-top: 17px;
  color: var(--accent-deep);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 0.8rem;
  overflow-wrap: anywhere;
}

.copy-status {
  margin-top: 9px;
  color: var(--accent-deep);
  font-size: 0.74rem;
}

.contact-art {
  position: relative;
  display: grid;
  min-height: 280px;
  place-items: center;
}

.orbit {
  position: absolute;
  border: 1px dashed color-mix(in srgb, var(--accent) 38%, transparent);
  border-radius: 50%;
}

.orbit-one {
  width: 250px;
  height: 250px;
  animation: spin 26s linear infinite;
}

.orbit-two {
  width: 190px;
  height: 190px;
  border-style: solid;
  opacity: 0.6;
  animation: spin 18s linear infinite reverse;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.at-circle {
  display: grid;
  width: 124px;
  height: 124px;
  place-items: center;
  border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
  border-radius: 50%;
  color: var(--accent-deep);
  background: var(--accent-soft);
  font-family: var(--font-serif);
  font-size: 4.2rem;
  font-style: italic;
  box-shadow: 0 0 50px var(--accent-soft);
}

.art-note {
  position: absolute;
  padding: 5px 10px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  background: var(--surface);
  font-family: var(--font-serif);
  font-size: 0.7rem;
  font-style: italic;
}

.note-one {
  top: 25px;
  right: 28px;
}

.note-two {
  bottom: 40px;
  left: 4px;
}

.note-three {
  right: 8px;
  bottom: 68px;
}

.contact-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin-top: 22px;
}

.contact-card {
  display: flex;
  min-height: 205px;
  padding: 24px;
  flex-direction: column;
  gap: 7px;
}

.contact-icon {
  display: grid;
  width: 43px;
  height: 43px;
  margin-bottom: 10px;
  place-items: center;
  border-radius: 12px;
  color: var(--accent-deep);
  background: var(--accent-soft);
}

.contact-icon svg {
  width: 21px;
  height: 21px;
}

.contact-label {
  color: var(--muted);
  font-size: 0.59rem;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.contact-card strong {
  font-size: 0.9rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.contact-action {
  margin-top: auto;
  padding-top: 12px;
  color: var(--accent-deep);
  font-size: 0.72rem;
  font-weight: 600;
}

.contact-action.muted {
  color: var(--muted);
  font-weight: 400;
  line-height: 1.6;
}

.contact-bottom {
  margin-top: 52px;
  text-align: center;
}

.contact-bottom p {
  font-family: var(--font-serif);
  font-size: clamp(1.1rem, 2vw, 1.45rem);
  line-height: 1.8;
}

.contact-bottom span {
  display: block;
  margin-top: 10px;
  color: var(--muted);
  font-size: 0.75rem;
}

@media (max-width: 980px) {
  .contact-hero {
    grid-template-columns: 1fr;
  }

  .contact-art {
    display: none;
  }

  .contact-grid {
    grid-template-columns: 1fr;
  }

  .contact-card {
    min-height: 165px;
  }
}

@media (max-width: 640px) {
  .contact-hero {
    padding: 27px 22px;
  }

  .contact-actions .btn {
    flex: 1 1 auto;
  }

  .contact-bottom {
    margin-top: 38px;
    text-align: left;
  }
}
</style>
