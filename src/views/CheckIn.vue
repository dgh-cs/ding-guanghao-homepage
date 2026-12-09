<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import PageHeader from '../components/PageHeader.vue'

const STORAGE_KEY = 'ding-checkin'

const moods = [
  { emoji: '😄', label: '元气满满' },
  { emoji: '🙂', label: '平静愉快' },
  { emoji: '😐', label: '普普通通' },
  { emoji: '😮‍💨', label: '有点疲惫' },
  { emoji: '😢', label: '需要充电' }
]

const weekdays = ['一', '二', '三', '四', '五', '六', '日']

const now = new Date()
const viewYear = ref(now.getFullYear())
const viewMonth = ref(now.getMonth())
const selectedDate = ref(dateKey(now.getFullYear(), now.getMonth(), now.getDate()))
const selectedMood = ref('🙂')
const tip = ref('')
const records = ref(loadRecords())

let tipTimer = null

function pad(number) {
  return String(number).padStart(2, '0')
}

function dateKey(year, month, day) {
  return `${year}-${pad(month + 1)}-${pad(day)}`
}

function keyFromDate(date) {
  return dateKey(date.getFullYear(), date.getMonth(), date.getDate())
}

function loadRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {}
    const result = {}
    Object.entries(saved).forEach(([key, value]) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(key) && typeof value === 'string') {
        result[key] = value
      }
    })
    return result
  } catch (error) {
    return {}
  }
}

function saveRecords(nextRecords) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRecords))
    records.value = nextRecords
    return true
  } catch (error) {
    showTip('保存失败，浏览器本地空间可能已满。')
    return false
  }
}

function showTip(text) {
  tip.value = text
  clearTimeout(tipTimer)
  tipTimer = setTimeout(() => {
    tip.value = ''
  }, 2600)
}

const monthLabel = computed(() => `${viewYear.value} 年 ${viewMonth.value + 1} 月`)
const monthKey = computed(() => `${viewYear.value}-${pad(viewMonth.value + 1)}`)

const monthCheckCount = computed(() => {
  return Object.keys(records.value).filter((key) => key.startsWith(monthKey.value)).length
})

const totalCheckCount = computed(() => Object.keys(records.value).length)

// 如果今天还没打卡，从昨天开始计算，保留正在延续的连续记录
const streakCount = computed(() => {
  const cursor = new Date()
  let count = 0

  if (!records.value[keyFromDate(cursor)]) {
    cursor.setDate(cursor.getDate() - 1)
  }

  while (records.value[keyFromDate(cursor)]) {
    count += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  return count
})

const calendarDays = computed(() => {
  const firstDay = new Date(viewYear.value, viewMonth.value, 1)
  const offset = (firstDay.getDay() + 6) % 7
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate()
  const today = keyFromDate(new Date())
  const cells = []

  for (let i = 0; i < offset; i += 1) {
    cells.push({ blank: true, id: `blank-${i}` })
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = dateKey(viewYear.value, viewMonth.value, day)
    cells.push({
      blank: false,
      id: key,
      day,
      key,
      mood: records.value[key] || '',
      isToday: key === today,
      isFuture: key > today
    })
  }

  return cells
})

const selectedDateLabel = computed(() => {
  if (!selectedDate.value) return '选择一个日期'
  const [year, month, day] = selectedDate.value.split('-')
  return `${year} 年 ${Number(month)} 月 ${Number(day)} 日`
})

const selectedHasRecord = computed(() => {
  return Boolean(selectedDate.value && records.value[selectedDate.value])
})

const selectedMoodInfo = computed(() => {
  return moods.find((mood) => mood.emoji === selectedMood.value) || moods[1]
})

function selectDay(cell) {
  if (cell.blank || cell.isFuture) return
  selectedDate.value = cell.key
  selectedMood.value = cell.mood || selectedMood.value
  tip.value = ''
}

function selectMood(emoji) {
  selectedMood.value = emoji
}

function saveMood() {
  if (!selectedDate.value) {
    showTip('请先在日历中选择一个日期。')
    return
  }

  const nextRecords = {
    ...records.value,
    [selectedDate.value]: selectedMood.value
  }

  if (saveRecords(nextRecords)) {
    showTip(`已记录 ${selectedDateLabel.value} 的心情。`)
  }
}

function removeMood() {
  if (!selectedDate.value || !records.value[selectedDate.value]) return

  const nextRecords = { ...records.value }
  delete nextRecords[selectedDate.value]

  if (saveRecords(nextRecords)) {
    showTip('已清除这一天的打卡记录。')
  }
}

function changeMonth(offset) {
  const next = new Date(viewYear.value, viewMonth.value + offset, 1)
  viewYear.value = next.getFullYear()
  viewMonth.value = next.getMonth()
  selectedDate.value = ''
  selectedMood.value = '🙂'
  tip.value = ''
}

function goToday() {
  const today = new Date()
  viewYear.value = today.getFullYear()
  viewMonth.value = today.getMonth()
  selectedDate.value = keyFromDate(today)
  selectedMood.value = records.value[selectedDate.value] || '🙂'
}

onBeforeUnmount(() => {
  clearTimeout(tipTimer)
})
</script>

<template>
  <div class="page">
    <div class="container">
      <PageHeader
        eyebrow="DAILY RHYTHM"
        title="心情打卡"
        description="每天给自己留一分钟，看看今天过得怎么样。记录只保存在本机浏览器，不需要登录。"
      >
        <template #actions>
          <span class="tag tag-accent">本月已打卡 {{ monthCheckCount }} 天</span>
        </template>
      </PageHeader>

      <div class="stats-grid" data-reveal>
        <div class="stat-card card">
          <span class="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 3c2.5 3.4 5 6.5 5 9.6a5 5 0 0 1-10 0C7 9.5 9.5 6.4 12 3Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
              <path d="M10 14c.2 1.4 1 2.2 2.3 2.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            </svg>
          </span>
          <div>
            <strong>{{ streakCount }}</strong>
            <span>连续打卡 / 天</span>
          </div>
        </div>

        <div class="stat-card card">
          <span class="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="4" y="5" width="16" height="15" rx="3" stroke="currentColor" stroke-width="1.5" />
              <path d="M8 3v4M16 3v4M4 10h16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
              <path d="m9 15 2 2 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <div>
            <strong>{{ monthCheckCount }}</strong>
            <span>本月打卡 / 天</span>
          </div>
        </div>

        <div class="stat-card card">
          <span class="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 20V10M12 20V4M19 20v-7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
            </svg>
          </span>
          <div>
            <strong>{{ totalCheckCount }}</strong>
            <span>累计记录 / 天</span>
          </div>
        </div>
      </div>

      <div class="checkin-grid">
        <section class="calendar-card card" data-reveal>
          <div class="calendar-head">
            <div>
              <p class="eyebrow">CHECK-IN CALENDAR</p>
              <h2 class="section-title">{{ monthLabel }}</h2>
            </div>
            <div class="calendar-nav">
              <button class="icon-btn" type="button" aria-label="上个月" @click="changeMonth(-1)">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="m15 5-7 7 7 7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
              <button class="today-btn" type="button" @click="goToday">回到今天</button>
              <button class="icon-btn" type="button" aria-label="下个月" @click="changeMonth(1)">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="m9 5 7 7-7 7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
            </div>
          </div>

          <div class="weekday-row">
            <span v-for="day in weekdays" :key="day">{{ day }}</span>
          </div>

          <Transition name="month" mode="out-in">
            <div :key="monthKey" class="calendar-grid">
              <template v-for="cell in calendarDays" :key="cell.id">
                <div v-if="cell.blank" class="calendar-day blank"></div>
                <button
                  v-else
                  class="calendar-day"
                  :class="{
                    today: cell.isToday,
                    checked: Boolean(cell.mood),
                    selected: selectedDate === cell.key,
                    future: cell.isFuture
                  }"
                  type="button"
                  :disabled="cell.isFuture"
                  :aria-label="`${cell.key}${cell.mood ? '，已打卡' : ''}`"
                  @click="selectDay(cell)"
                >
                  <span class="day-number">{{ cell.day }}</span>
                  <span v-if="cell.mood" class="day-mood">{{ cell.mood }}</span>
                </button>
              </template>
            </div>
          </Transition>

          <div class="calendar-foot">
            <span class="legend"><i class="legend-dot"></i> 已打卡</span>
            <span>点击日期查看或修改当天心情</span>
          </div>
        </section>

        <aside class="mood-panel card" data-reveal>
          <p class="eyebrow">MOOD OF THE DAY</p>
          <h2>{{ selectedDateLabel }}</h2>
          <p class="mood-desc">
            {{ selectedDate ? '选一个最接近今天的心情，然后保存。' : '先点击左侧日历中的日期。' }}
          </p>

          <div class="mood-list" role="group" aria-label="选择心情">
            <button
              v-for="mood in moods"
              :key="mood.emoji"
              class="mood-btn"
              :class="{ active: selectedMood === mood.emoji }"
              type="button"
              :aria-pressed="selectedMood === mood.emoji"
              @click="selectMood(mood.emoji)"
            >
              <span class="mood-emoji">{{ mood.emoji }}</span>
              <span>{{ mood.label }}</span>
            </button>
          </div>

          <div class="selected-mood" v-if="selectedDate">
            <span>当前选择</span>
            <strong>{{ selectedMoodInfo.emoji }} {{ selectedMoodInfo.label }}</strong>
          </div>

          <div class="mood-actions">
            <button class="btn btn-primary" type="button" :disabled="!selectedDate" @click="saveMood">
              保存这一天
            </button>
            <button v-if="selectedHasRecord" class="btn btn-danger" type="button" @click="removeMood">
              清除记录
            </button>
          </div>

          <p v-if="tip" class="mood-tip" role="status">{{ tip }}</p>

          <div class="mood-note">
            <span>小提示</span>
            <p>连续打卡会在上方自动统计。历史月份可以直接切换查看，记录不会消失。</p>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 17px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  padding: 21px 23px;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  display: grid;
  width: 44px;
  height: 44px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 13px;
  color: var(--accent-deep);
  background: var(--accent-soft);
}

.stat-icon svg {
  width: 23px;
  height: 23px;
}

.stat-card strong,
.stat-card span {
  display: block;
}

.stat-card strong {
  font-family: var(--font-serif);
  font-size: 1.75rem;
  font-weight: 500;
  line-height: 1.1;
}

.stat-card div > span {
  margin-top: 3px;
  color: var(--muted);
  font-size: 0.72rem;
}

.checkin-grid {
  display: grid;
  grid-template-columns: 1.35fr 0.65fr;
  align-items: start;
  gap: 24px;
}

.calendar-card {
  padding: 27px;
}

.calendar-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 22px;
}

.calendar-head .eyebrow {
  margin-bottom: 8px;
}

.calendar-head .section-title {
  font-size: 1.6rem;
}

.calendar-nav {
  display: flex;
  align-items: center;
  gap: 7px;
}

.calendar-nav .icon-btn {
  width: 34px;
  height: 34px;
}

.calendar-nav .icon-btn svg {
  width: 16px;
  height: 16px;
}

.today-btn {
  padding: 6px 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  color: var(--muted);
  font-size: 0.68rem;
  transition:
    border-color 0.3s var(--ease),
    color 0.3s var(--ease);
}

.today-btn:hover {
  border-color: var(--accent);
  color: var(--accent-deep);
}

.weekday-row,
.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 7px;
}

.weekday-row {
  margin-bottom: 7px;
}

.weekday-row span {
  padding: 4px 0;
  color: var(--muted);
  font-size: 0.69rem;
  text-align: center;
}

.calendar-day {
  position: relative;
  display: flex;
  min-height: 68px;
  padding: 9px;
  align-items: flex-start;
  justify-content: space-between;
  border: 1px solid transparent;
  border-radius: 11px;
  color: var(--text);
  background: var(--surface-2);
  transition:
    background-color 0.3s var(--ease),
    border-color 0.3s var(--ease),
    transform 0.3s var(--ease);
}

.calendar-day:not(.blank):not(.future):hover {
  border-color: var(--accent);
  transform: translateY(-2px);
}

.calendar-day.blank {
  background: transparent;
}

.calendar-day.today .day-number {
  display: grid;
  width: 21px;
  height: 21px;
  place-items: center;
  border-radius: 50%;
  color: #f7f5f0;
  background: var(--accent-deep);
  margin: -3px 0 0 -4px;
}

[data-theme="dark"] .calendar-day.today .day-number {
  color: #1a1f1b;
}

.calendar-day.checked {
  background: var(--accent-soft);
}

.calendar-day.selected {
  border-color: var(--accent-deep);
  box-shadow: 0 0 0 1px var(--accent-deep) inset;
}

.calendar-day.future {
  cursor: not-allowed;
  opacity: 0.35;
}

.day-number {
  color: var(--muted);
  font-size: 0.73rem;
  font-variant-numeric: tabular-nums;
}

.calendar-day.checked .day-number,
.calendar-day.today .day-number {
  color: inherit;
}

.day-mood {
  position: absolute;
  right: 9px;
  bottom: 7px;
  font-size: 1.18rem;
  line-height: 1;
}

.calendar-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 17px;
  padding-top: 15px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.68rem;
  flex-wrap: wrap;
}

.legend {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 3px;
  background: var(--accent-soft);
  box-shadow: 0 0 0 1px var(--accent) inset;
}

.mood-panel {
  position: sticky;
  top: 100px;
  padding: 27px;
}

.mood-panel .eyebrow {
  margin-bottom: 9px;
}

.mood-panel h2 {
  font-size: 1.45rem;
}

.mood-desc {
  margin-top: 7px;
  color: var(--muted);
  font-size: 0.77rem;
  line-height: 1.7;
}

.mood-list {
  display: flex;
  margin-top: 20px;
  flex-direction: column;
  gap: 7px;
}

.mood-btn {
  display: flex;
  padding: 10px 13px;
  align-items: center;
  gap: 10px;
  border: 1px solid var(--line);
  border-radius: 11px;
  color: var(--muted);
  background: var(--surface-2);
  font-size: 0.78rem;
  text-align: left;
  transition:
    border-color 0.3s var(--ease),
    background-color 0.3s var(--ease),
    transform 0.3s var(--ease);
}

.mood-btn:hover {
  border-color: var(--accent);
  transform: translateX(2px);
}

.mood-btn.active {
  border-color: var(--accent-deep);
  color: var(--text);
  background: var(--accent-soft);
}

.mood-emoji {
  font-size: 1.18rem;
  line-height: 1;
}

.selected-mood {
  display: flex;
  margin-top: 18px;
  padding: 12px 0;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border-top: 1px dashed var(--line);
  color: var(--muted);
  font-size: 0.7rem;
}

.selected-mood strong {
  color: var(--accent-deep);
  font-size: 0.8rem;
  font-weight: 600;
}

.mood-actions {
  display: flex;
  margin-top: 15px;
  flex-direction: column;
  gap: 8px;
}

.mood-actions .btn {
  width: 100%;
}

.mood-actions .btn:disabled {
  cursor: not-allowed;
  opacity: 0.45;
  transform: none;
}

.mood-tip {
  margin-top: 11px;
  color: var(--accent-deep);
  font-size: 0.73rem;
  line-height: 1.6;
}

.mood-note {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}

.mood-note span {
  color: var(--accent-deep);
  font-size: 0.7rem;
  font-weight: 600;
}

.mood-note p {
  margin-top: 5px;
  color: var(--muted);
  font-size: 0.7rem;
  line-height: 1.7;
}

.month-enter-active,
.month-leave-active {
  transition:
    opacity 0.3s var(--ease),
    transform 0.3s var(--ease);
}

.month-enter-from {
  opacity: 0;
  transform: translateX(8px);
}

.month-leave-to {
  opacity: 0;
  transform: translateX(-8px);
}

@media (max-width: 980px) {
  .checkin-grid {
    grid-template-columns: 1fr;
  }

  .mood-panel {
    position: static;
  }

  .mood-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .stat-card {
    padding: 15px 18px;
  }

  .calendar-card,
  .mood-panel {
    padding: 19px;
  }

  .calendar-head {
    align-items: flex-start;
    flex-direction: column;
    gap: 12px;
  }

  .weekday-row,
  .calendar-grid {
    gap: 4px;
  }

  .calendar-day {
    min-height: 56px;
    padding: 6px;
    border-radius: 8px;
  }

  .day-mood {
    right: 5px;
    bottom: 5px;
    font-size: 1rem;
  }

  .mood-list {
    gap: 6px;
  }

  .mood-btn {
    padding: 9px 10px;
    font-size: 0.72rem;
  }
}
</style>
