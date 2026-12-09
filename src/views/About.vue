<script setup>
import PageHeader from '../components/PageHeader.vue'

const basicInfo = [
  { label: '姓名', value: '丁广浩' },
  { label: '性别', value: '男' },
  { label: '年龄', value: '18 岁' },
  { label: '年级', value: '大一' },
  { label: '学校', value: '湖南农业大学' },
  { label: '学院', value: '人工智能学院' },
  { label: '专业', value: '计算机科学与技术' },
  { label: '坐标', value: '湖南 · 长沙' }
]

const interests = [
  {
    title: '羽毛球',
    text: '挥拍的时候，脑子只需要专注在下一颗球上。',
    icon: 'shuttle'
  },
  {
    title: '阅读',
    text: '在别人的故事里，找到看待世界的新角度。',
    icon: 'book'
  }
]
</script>

<template>
  <div class="page">
    <div class="container">
      <PageHeader
        eyebrow="ABOUT ME"
        title="关于我"
        description="保持对世界的好奇，也保持对生活的热爱。这里是一些关于我的小事。"
      />

      <div class="about-grid">
        <article class="profile-card card" data-reveal>
          <div class="avatar-wrap">
            <div class="avatar-ring"></div>
            <div class="avatar" aria-label="头像占位">
              <span>丁</span>
              <svg class="avatar-leaf" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <path d="M9 39C9 22 20 11 40 8c-1 18-12 29-31 31Z" stroke="currentColor" stroke-width="1.4" />
                <path d="M13 35c5-8 11-13 19-17" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
              </svg>
            </div>
            <span class="avatar-badge">OPEN TO LEARN</span>
          </div>

          <div class="profile-main">
            <p class="profile-kicker">HELLO THERE</p>
            <h2>丁广浩</h2>
            <p class="profile-role">计算机科学与技术 · 大一在读</p>
            <p class="profile-text">
              一个正在学习如何用代码解决问题的普通学生。喜欢把复杂的事情拆小，
              也喜欢在球场和书页里给自己充电。
            </p>
            <div class="profile-tags">
              <span class="tag tag-accent"># 编程初学者</span>
              <span class="tag"># 羽毛球</span>
              <span class="tag"># 阅读</span>
            </div>
          </div>

          <div class="profile-bottom">
            <span>湖南农业大学人工智能学院</span>
            <RouterLink to="/contact" class="text-link">
              联系我
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </RouterLink>
          </div>
        </article>

        <article class="info-card card" data-reveal>
          <div class="card-heading">
            <div>
              <p class="eyebrow">BASIC INFO</p>
              <h2 class="section-title">基础信息</h2>
            </div>
            <span class="info-mark">01</span>
          </div>

          <dl class="info-list">
            <div v-for="item in basicInfo" :key="item.label" class="info-row">
              <dt>{{ item.label }}</dt>
              <dd>{{ item.value }}</dd>
            </div>
          </dl>

          <div class="learning-strip">
            <span class="strip-label">正在学习</span>
            <div class="strip-tags">
              <span>C 语言</span>
              <span>Python</span>
              <span>HTML/CSS</span>
              <span>MySQL</span>
            </div>
          </div>
        </article>
      </div>

      <div class="about-lower">
        <div class="hobby-grid">
          <article
            v-for="item in interests"
            :key="item.title"
            class="hobby-card card card-hover"
            data-reveal
          >
            <span class="hobby-icon">
              <svg v-if="item.icon === 'shuttle'" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <path d="M18 29 9 11l10 4 6 12M30 29l9-18-10 4-6 12" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
                <path d="M18 29h12M17 34c0-3 3-5 7-5s7 2 7 5-3 5-7 5-7-2-7-5Z" stroke="currentColor" stroke-width="1.5" />
              </svg>
              <svg v-else viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <path d="M8 12h13a4 4 0 0 1 4 4v22a4 4 0 0 0-4-4H8V12ZM40 12H27a4 4 0 0 0-4 4v22a4 4 0 0 1 4-4h13V12Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
                <path d="M13 19h6M13 24h6M29 19h6M29 24h6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
              </svg>
            </span>
            <div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.text }}</p>
            </div>
          </article>
        </div>

        <aside class="quote-card card" data-reveal>
          <svg class="quote-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <path d="M10 30c0-9 4-15 12-20v7c-4 3-5 6-5 8h5v11H10V30ZM28 30c0-9 4-15 12-20v7c-4 3-5 6-5 8h5v11H28V30Z" fill="currentColor" opacity=".18" />
          </svg>
          <p>“先把眼前的一小步走好，远方自然会变得清晰。”</p>
          <span>— 写给自己</span>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.about-grid {
  display: grid;
  grid-template-columns: 1.08fr 0.92fr;
  gap: 24px;
}

.profile-card {
  position: relative;
  display: flex;
  overflow: hidden;
  padding: 30px;
  flex-direction: column;
  gap: 26px;
  box-shadow: var(--shadow);
}

.profile-card::before {
  position: absolute;
  top: -100px;
  right: -80px;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  background: var(--accent-soft);
  content: "";
  filter: blur(4px);
}

.profile-card .avatar-wrap,
.profile-card .profile-main,
.profile-card .profile-bottom {
  position: relative;
  z-index: 1;
}

.avatar-wrap {
  display: flex;
  align-items: center;
  gap: 20px;
}

.avatar-ring {
  position: absolute;
  left: 4px;
  width: 108px;
  height: 108px;
  border: 1px dashed color-mix(in srgb, var(--accent) 55%, transparent);
  border-radius: 50%;
  animation: spin 18s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.avatar {
  position: relative;
  display: grid;
  width: 96px;
  height: 96px;
  flex: 0 0 auto;
  place-items: center;
  overflow: hidden;
  border: 5px solid var(--surface);
  border-radius: 50%;
  color: #f7f5ef;
  background:
    radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.25), transparent 36%),
    linear-gradient(145deg, var(--accent) 0%, var(--accent-deep) 100%);
  box-shadow: 0 12px 26px rgba(74, 91, 72, 0.2);
  font-family: var(--font-serif);
  font-size: 2.5rem;
}

.avatar-leaf {
  position: absolute;
  right: 10px;
  bottom: 9px;
  width: 22px;
  height: 22px;
  color: rgba(255, 255, 255, 0.75);
}

.avatar-badge {
  align-self: flex-end;
  margin-bottom: 8px;
  padding: 5px 10px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--accent-deep);
  background: var(--surface);
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.profile-kicker {
  color: var(--accent);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.18em;
}

.profile-main h2 {
  margin-top: 5px;
  font-size: 2.25rem;
  letter-spacing: -0.03em;
}

.profile-role {
  margin-top: 6px;
  color: var(--accent-deep);
  font-size: 0.84rem;
  font-weight: 600;
}

.profile-text {
  max-width: 480px;
  margin-top: 15px;
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.9;
}

.profile-tags {
  display: flex;
  gap: 8px;
  margin-top: 19px;
  flex-wrap: wrap;
}

.profile-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.76rem;
  flex-wrap: wrap;
}

.text-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--accent-deep);
  font-weight: 600;
}

.text-link svg {
  width: 15px;
  height: 15px;
  transition: transform 0.3s var(--ease);
}

.text-link:hover svg {
  transform: translateX(3px);
}

.info-card {
  padding: 30px;
}

.card-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
}

.card-heading .eyebrow {
  margin-bottom: 10px;
}

.info-mark {
  color: var(--accent);
  font-family: var(--font-serif);
  font-size: 1rem;
  font-style: italic;
}

.info-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 20px;
  margin-top: 18px;
}

.info-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding: 13px 0;
  border-bottom: 1px solid var(--line);
}

.info-row dt {
  color: var(--muted);
  font-size: 0.77rem;
  white-space: nowrap;
}

.info-row dd {
  margin: 0;
  font-size: 0.82rem;
  font-weight: 600;
  text-align: right;
}

.learning-strip {
  margin-top: 24px;
  padding: 16px;
  border-radius: 14px;
  background: var(--surface-2);
}

.strip-label {
  color: var(--muted);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
}

.strip-tags {
  display: flex;
  gap: 7px;
  margin-top: 10px;
  flex-wrap: wrap;
}

.strip-tags span {
  padding: 4px 9px;
  border-radius: 7px;
  color: var(--accent-deep);
  background: var(--surface);
  font-size: 0.7rem;
}

.about-lower {
  display: grid;
  grid-template-columns: 1.35fr 0.65fr;
  gap: 24px;
  margin-top: 24px;
}

.hobby-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.hobby-card {
  display: flex;
  padding: 25px;
  align-items: flex-start;
  gap: 17px;
}

.hobby-icon {
  display: grid;
  width: 48px;
  height: 48px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 14px;
  color: var(--accent-deep);
  background: var(--accent-soft);
}

.hobby-icon svg {
  width: 29px;
  height: 29px;
}

.hobby-card h3 {
  font-size: 1.2rem;
}

.hobby-card p {
  margin-top: 8px;
  color: var(--muted);
  font-size: 0.8rem;
  line-height: 1.75;
}

.quote-card {
  position: relative;
  display: flex;
  padding: 28px;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  background: var(--surface-2);
}

.quote-mark {
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
  color: var(--accent);
}

.quote-card p {
  position: relative;
  font-family: var(--font-serif);
  font-size: 1.15rem;
  line-height: 1.75;
}

.quote-card span {
  margin-top: 14px;
  color: var(--muted);
  font-size: 0.75rem;
}

@media (max-width: 980px) {
  .about-grid,
  .about-lower {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .profile-card,
  .info-card {
    padding: 23px;
  }

  .avatar-wrap {
    flex-wrap: wrap;
  }

  .avatar-badge {
    align-self: center;
  }

  .info-list {
    grid-template-columns: 1fr;
  }

  .hobby-grid {
    grid-template-columns: 1fr;
  }

  .info-row {
    padding: 12px 0;
  }
}
</style>
