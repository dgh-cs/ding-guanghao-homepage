<script setup>
import { computed, ref } from 'vue'
import PageHeader from '../components/PageHeader.vue'

const STORAGE_KEY = 'ding-goals'

const defaultGoals = [
  { id: 1, text: '夯实 C 语言与数学基础', done: false, progress: 55 },
  { id: 2, text: '通过英语四级考试', done: false, progress: 30 },
  { id: 3, text: '每周至少运动两次', done: false, progress: 65 },
  { id: 4, text: '完成并上线个人主页', done: false, progress: 45 }
]

const timeline = [
  {
    period: '大一',
    title: '打牢基础，适应节奏',
    text: '认真学好 C 语言、高数和英语，养成稳定的学习习惯，同时保持运动与阅读。',
    tags: ['C 语言', '数学基础', '英语', '时间管理'],
    current: true
  },
  {
    period: '大二',
    title: '确定方向，深入学习',
    text: '系统学习数据结构与算法，深入一门主力语言，尝试参加程序设计或创新竞赛。',
    tags: ['数据结构', 'Python', '算法练习', '学科竞赛'],
    current: false
  },
  {
    period: '大三',
    title: '项目实践，连接真实世界',
    text: '做完整的课程项目，学习 Git、数据库和后端基础，争取一次实习或团队开发经历。',
    tags: ['项目实践', 'Git', 'MySQL', '团队协作'],
    current: false
  },
  {
    period: '大四',
    title: '完成毕业设计，做出选择',
    text: '高质量完成毕业设计，整理作品集，结合兴趣与能力决定就业或继续深造的方向。',
    tags: ['毕业设计', '作品集', '求职 / 考研', '长期规划'],
    current: false
  }
]

function loadGoals() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (!Array.isArray(saved)) return defaultGoals
    return saved
      .filter((item) => item && typeof item.text === 'string')
      .map((item, index) => ({
        id: item.id || Date.now() + index,
        text: item.text,
        done: Boolean(item.done),
        progress: Math.min(100, Math.max(0, Number(item.progress) || 0))
      }))
  } catch (error) {
    return defaultGoals
  }
}

const goals = ref(loadGoals())
const newGoal = ref('')
const formTip = ref('')

const totalProgress = computed(() => {
  if (!goals.value.length) return 0
  const total = goals.value.reduce((sum, goal) => sum + goal.progress, 0)
  return Math.round(total / goals.value.length)
})

const doneCount = computed(() => goals.value.filter((goal) => goal.done).length)
const doingCount = computed(() => goals.value.filter((goal) => !goal.done && goal.progress > 0).length)

function saveGoals() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(goals.value))
}

function addGoal() {
  const text = newGoal.value.trim()
  if (!text) {
    formTip.value = '先写下一个具体的小目标吧。'
    return
  }

  goals.value.push({
    id: Date.now(),
    text,
    done: false,
    progress: 0
  })
  newGoal.value = ''
  formTip.value = '目标已添加，慢慢完成它。'
  saveGoals()
}

function toggleGoal(goal) {
  goal.done = !goal.done
  goal.progress = goal.done ? 100 : 0
  saveGoals()
}

function updateProgress(goal, value) {
  goal.progress = Number(value)
  goal.done = goal.progress >= 100
  saveGoals()
}

function removeGoal(id) {
  goals.value = goals.value.filter((goal) => goal.id !== id)
  saveGoals()
}
</script>

<template>
  <div class="page">
    <div class="container">
      <PageHeader
        eyebrow="MY ROADMAP"
        title="个人发展"
        description="大学不是一条标准答案，而是一段可以自己设计的旅程。写下方向，也完成今天的一小步。"
      />

      <section class="timeline-section" data-reveal>
        <div class="section-head">
          <div>
            <p class="eyebrow">FOUR YEARS</p>
            <h2 class="section-title">大学阶段规划</h2>
          </div>
          <p class="section-note">方向可以调整，行动不能停。</p>
        </div>

        <ol class="timeline">
          <li v-for="item in timeline" :key="item.period" class="timeline-item">
            <span class="timeline-phase">{{ item.period }}</span>
            <span class="timeline-dot" :class="{ current: item.current }"></span>
            <article class="timeline-card card card-hover">
              <div class="timeline-title">
                <h3>{{ item.title }}</h3>
                <span v-if="item.current" class="tag tag-accent">现在</span>
              </div>
              <p>{{ item.text }}</p>
              <div class="timeline-tags">
                <span v-for="tag in item.tags" :key="tag" class="tag">{{ tag }}</span>
              </div>
            </article>
          </li>
        </ol>
      </section>

      <section class="goal-section" data-reveal>
        <div class="section-head">
          <div>
            <p class="eyebrow">SMALL STEPS</p>
            <h2 class="section-title">可编辑目标清单</h2>
          </div>
          <p class="section-note">目标会自动保存在本机浏览器。</p>
        </div>

        <div class="dev-grid">
          <div class="goal-card card">
            <form class="goal-form" @submit.prevent="addGoal">
              <input
                v-model="newGoal"
                class="input"
                type="text"
                maxlength="50"
                placeholder="写下一个具体、可执行的小目标..."
                aria-label="新目标内容"
              />
              <button class="btn btn-primary" type="submit">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                </svg>
                添加目标
              </button>
            </form>
            <p v-if="formTip" class="form-tip">{{ formTip }}</p>

            <div v-if="goals.length" class="goal-list">
              <article v-for="goal in goals" :key="goal.id" class="goal-item" :class="{ finished: goal.done }">
                <button
                  class="goal-check"
                  :class="{ checked: goal.done }"
                  type="button"
                  :aria-label="goal.done ? '标记为未完成' : '标记为已完成'"
                  @click="toggleGoal(goal)"
                >
                  <svg v-if="goal.done" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="m5 12 4.2 4.2L19 6.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>

                <div class="goal-main">
                  <div class="goal-title-row">
                    <h3>{{ goal.text }}</h3>
                    <span class="goal-percent">{{ goal.progress }}%</span>
                  </div>
                  <div class="goal-controls">
                    <div class="mini-track">
                      <span :style="{ width: `${goal.progress}%` }"></span>
                    </div>
                    <input
                      class="goal-range"
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      :value="goal.progress"
                      :aria-label="`${goal.text}的完成进度`"
                      @input="updateProgress(goal, $event.target.value)"
                    />
                  </div>
                </div>

                <button class="goal-delete" type="button" aria-label="删除目标" @click="removeGoal(goal.id)">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M4 7h16M9 7V4h6v3M7 7l.8 13h8.4L17 7M10 11v5M14 11v5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>
              </article>
            </div>

            <p v-else class="empty goal-empty">还没有目标。先写下一件想完成的小事吧。</p>
          </div>

          <aside class="summary-card card">
            <p class="eyebrow">OVERALL</p>
            <h2>总进度</h2>

            <div class="progress-ring" :style="{ '--progress': `${totalProgress * 3.6}deg` }">
              <div class="ring-inner">
                <strong>{{ totalProgress }}<small>%</small></strong>
                <span>全部目标</span>
              </div>
            </div>

            <div class="summary-stats">
              <div>
                <strong>{{ goals.length }}</strong>
                <span>目标总数</span>
              </div>
              <div>
                <strong>{{ doingCount }}</strong>
                <span>进行中</span>
              </div>
              <div>
                <strong>{{ doneCount }}</strong>
                <span>已完成</span>
              </div>
            </div>

            <p class="summary-tip">
              “不必一下子走很远，今天比昨天多走一点就好。”
            </p>
          </aside>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.timeline-section {
  margin-bottom: 70px;
}

.timeline {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin-top: 8px;
  padding-left: 92px;
}

.timeline::before {
  position: absolute;
  top: 20px;
  bottom: 20px;
  left: 82px;
  width: 1px;
  background: linear-gradient(var(--accent), var(--line));
  content: "";
}

.timeline-item {
  position: relative;
}

.timeline-phase {
  position: absolute;
  top: 22px;
  left: -92px;
  color: var(--accent-deep);
  font-family: var(--font-serif);
  font-size: 0.92rem;
  font-weight: 600;
}

.timeline-dot {
  position: absolute;
  top: 26px;
  left: -15px;
  width: 9px;
  height: 9px;
  border: 2px solid var(--bg);
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 1px var(--accent);
}

.timeline-dot.current {
  background: var(--accent-deep);
  box-shadow: 0 0 0 4px var(--accent-soft);
}

.timeline-card {
  padding: 22px 24px;
}

.timeline-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.timeline-title h3 {
  font-size: 1.15rem;
}

.timeline-card > p {
  margin-top: 8px;
  color: var(--muted);
  font-size: 0.83rem;
  line-height: 1.8;
}

.timeline-tags {
  display: flex;
  gap: 7px;
  margin-top: 14px;
  flex-wrap: wrap;
}

.goal-section {
  padding-top: 10px;
}

.dev-grid {
  display: grid;
  grid-template-columns: 1.3fr 0.7fr;
  align-items: start;
  gap: 24px;
}

.goal-card {
  padding: 26px;
}

.goal-form {
  display: flex;
  gap: 10px;
}

.goal-form .input {
  flex: 1;
}

.form-tip {
  margin-top: 9px;
  color: var(--muted);
  font-size: 0.74rem;
}

.goal-list {
  display: flex;
  margin-top: 16px;
  flex-direction: column;
}

.goal-item {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  padding: 18px 0;
  border-bottom: 1px solid var(--line);
}

.goal-item:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.goal-check {
  display: grid;
  width: 22px;
  height: 22px;
  margin-top: 2px;
  flex: 0 0 auto;
  place-items: center;
  border: 1.5px solid color-mix(in srgb, var(--muted) 48%, transparent);
  border-radius: 7px;
  color: #f5f4ef;
  transition:
    background-color 0.3s var(--ease),
    border-color 0.3s var(--ease);
}

.goal-check:hover {
  border-color: var(--accent-deep);
}

.goal-check.checked {
  border-color: var(--accent-deep);
  background: var(--accent-deep);
}

.goal-check svg {
  width: 14px;
  height: 14px;
}

.goal-main {
  min-width: 0;
  flex: 1;
}

.goal-title-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.goal-title-row h3 {
  font-family: var(--font-sans);
  font-size: 0.88rem;
  font-weight: 600;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.finished .goal-title-row h3 {
  color: var(--muted);
  text-decoration: line-through;
  text-decoration-color: var(--accent);
}

.goal-percent {
  color: var(--accent-deep);
  font-size: 0.73rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.goal-controls {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 10px;
}

.mini-track {
  height: 5px;
  overflow: hidden;
  flex: 1;
  border-radius: 999px;
  background: var(--surface-2);
}

.mini-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--accent);
  transition: width 0.3s var(--ease);
}

.goal-range {
  width: 92px;
  height: 4px;
  opacity: 0.72;
}

.goal-range:hover {
  opacity: 1;
}

.goal-delete {
  display: grid;
  width: 30px;
  height: 30px;
  margin-top: -2px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 8px;
  color: var(--muted);
  transition:
    color 0.3s var(--ease),
    background-color 0.3s var(--ease);
}

.goal-delete:hover {
  color: var(--danger);
  background: color-mix(in srgb, var(--danger) 10%, transparent);
}

.goal-delete svg {
  width: 16px;
  height: 16px;
}

.goal-empty {
  margin-top: 18px;
  padding: 35px 20px;
}

.summary-card {
  position: sticky;
  top: 100px;
  padding: 28px;
  text-align: center;
}

.summary-card .eyebrow {
  justify-content: center;
  margin-bottom: 10px;
}

.summary-card h2 {
  font-size: 1.55rem;
}

.progress-ring {
  display: grid;
  width: 168px;
  height: 168px;
  margin: 25px auto;
  place-items: center;
  border-radius: 50%;
  background: conic-gradient(var(--accent-deep) var(--progress), var(--surface-2) var(--progress));
  transition: background 0.4s var(--ease);
}

.ring-inner {
  display: flex;
  width: 136px;
  height: 136px;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--surface);
  flex-direction: column;
}

.ring-inner strong {
  color: var(--text);
  font-family: var(--font-serif);
  font-size: 2.5rem;
  font-weight: 500;
  line-height: 1;
}

.ring-inner strong small {
  font-size: 1rem;
}

.ring-inner span {
  margin-top: 6px;
  color: var(--muted);
  font-size: 0.7rem;
}

.summary-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: 16px 0;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.summary-stats div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.summary-stats div + div {
  border-left: 1px solid var(--line);
}

.summary-stats strong {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 500;
}

.summary-stats span {
  color: var(--muted);
  font-size: 0.66rem;
}

.summary-tip {
  margin-top: 20px;
  color: var(--muted);
  font-family: var(--font-serif);
  font-size: 0.9rem;
  line-height: 1.8;
}

@media (max-width: 980px) {
  .dev-grid {
    grid-template-columns: 1fr;
  }

  .summary-card {
    position: static;
  }
}

@media (max-width: 640px) {
  .timeline-section {
    margin-bottom: 50px;
  }

  .timeline {
    padding-left: 62px;
  }

  .timeline::before {
    left: 52px;
  }

  .timeline-phase {
    left: -62px;
    font-size: 0.8rem;
  }

  .timeline-dot {
    left: -15px;
  }

  .timeline-card {
    padding: 18px;
  }

  .goal-card {
    padding: 20px;
  }

  .goal-form {
    flex-direction: column;
  }

  .goal-controls {
    gap: 8px;
  }

  .goal-range {
    width: 70px;
  }

  .summary-card {
    padding: 24px;
  }
}
</style>
