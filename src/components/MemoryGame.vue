<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'

const STORAGE_KEY = 'ding-memory-best'

const symbols = [
  {
    name: '太阳',
    color: '#b98a55',
    svg: '<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="8" stroke="currentColor" stroke-width="1.7"/><path d="M24 5v5M24 38v5M5 24h5M38 24h5M10.6 10.6l3.5 3.5M33.9 33.9l3.5 3.5M37.4 10.6l-3.5 3.5M14.1 33.9l-3.5 3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
  },
  {
    name: '月亮',
    color: '#7b8ca6',
    svg: '<svg viewBox="0 0 48 48" fill="none"><path d="M36 29.5A14 14 0 0 1 18.5 12 14 14 0 1 0 36 29.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M33 12h.01M38 17h.01" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
  },
  {
    name: '星星',
    color: '#b49a5f',
    svg: '<svg viewBox="0 0 48 48" fill="none"><path d="m24 7 5 10.3 11.4 1.6-8.3 8 2 11.3L24 32.8l-10.1 5.4 2-11.3-8.3-8L19 17.3 24 7Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>'
  },
  {
    name: '爱心',
    color: '#b4766d',
    svg: '<svg viewBox="0 0 48 48" fill="none"><path d="M24 39 9.8 25.3a9 9 0 0 1 12.7-12.7L24 14l1.5-1.4a9 9 0 1 1 12.7 12.7L24 39Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>'
  },
  {
    name: '叶子',
    color: '#6f8f6b',
    svg: '<svg viewBox="0 0 48 48" fill="none"><path d="M9 39C9 22 20 11 40 8c-1 18-12 29-31 31Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M13 35c5-8 11-13 19-17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
  },
  {
    name: '云朵',
    color: '#8399a0',
    svg: '<svg viewBox="0 0 48 48" fill="none"><path d="M14 36h21a8 8 0 0 0 1-15.9A12 12 0 0 0 12.7 18 9 9 0 0 0 14 36Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>'
  },
  {
    name: '闪电',
    color: '#b18c4e',
    svg: '<svg viewBox="0 0 48 48" fill="none"><path d="M27 5 12 27h10l-2 16 16-23H25l2-15Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>'
  },
  {
    name: '小花',
    color: '#b07d88',
    svg: '<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="20" r="4" stroke="currentColor" stroke-width="1.6"/><circle cx="24" cy="11" r="5" stroke="currentColor" stroke-width="1.6"/><circle cx="32.5" cy="16" r="5" stroke="currentColor" stroke-width="1.6"/><circle cx="29" cy="26" r="5" stroke="currentColor" stroke-width="1.6"/><circle cx="19" cy="26" r="5" stroke="currentColor" stroke-width="1.6"/><circle cx="15.5" cy="16" r="5" stroke="currentColor" stroke-width="1.6"/><path d="M24 31v10M24 36c-4 0-7-2-8-5M24 38c4 0 6-2 7-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  }
]

let deckId = 0
let timerId = null
let pendingTimers = []

const cards = ref(buildDeck())
const moves = ref(0)
const seconds = ref(0)
const locked = ref(false)
const won = ref(false)
const best = ref(loadBest())
const firstCard = ref(null)

const matchedPairs = computed(() => cards.value.filter((card) => card.matched).length / 2)

function shuffle(list) {
  const result = [...list]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function buildDeck() {
  const deck = []
  symbols.forEach((symbol) => {
    for (let copy = 0; copy < 2; copy += 1) {
      deck.push({
        id: `card-${deckId}`,
        symbol,
        flipped: false,
        matched: false
      })
      deckId += 1
    }
  })
  return shuffle(deck)
}

function loadBest() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (saved && Number.isFinite(saved.moves) && Number.isFinite(saved.seconds)) {
      return { moves: saved.moves, seconds: saved.seconds }
    }
  } catch (error) {
    return null
  }
  return null
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
  const rest = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}

function startTimer() {
  if (timerId) return
  timerId = setInterval(() => {
    seconds.value += 1
  }, 1000)
}

function stopTimer() {
  if (timerId) {
    clearInterval(timerId)
    timerId = null
  }
}

function later(callback, delay) {
  const id = setTimeout(callback, delay)
  pendingTimers.push(id)
}

function clearPendingTimers() {
  pendingTimers.forEach((id) => clearTimeout(id))
  pendingTimers = []
}

function flipCard(card) {
  if (locked.value || won.value || card.flipped || card.matched) return

  startTimer()
  card.flipped = true

  if (!firstCard.value) {
    firstCard.value = card
    return
  }

  const first = firstCard.value
  const second = card
  moves.value += 1
  locked.value = true

  if (first.symbol.name === second.symbol.name) {
    later(() => {
      first.matched = true
      second.matched = true
      firstCard.value = null
      locked.value = false
      checkWin()
    }, 450)
  } else {
    later(() => {
      first.flipped = false
      second.flipped = false
      firstCard.value = null
      locked.value = false
    }, 600)
  }
}

function checkWin() {
  if (!cards.value.every((card) => card.matched)) return

  won.value = true
  stopTimer()

  const result = { moves: moves.value, seconds: seconds.value }
  const isBetter =
    !best.value || result.seconds < best.value.seconds || (result.seconds === best.value.seconds && result.moves < best.value.moves)

  if (isBetter) {
    best.value = result
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(result))
    } catch (error) {
      /* 本地空间不可用时，最佳成绩只保留到刷新前 */
    }
  }
}

function resetGame() {
  stopTimer()
  clearPendingTimers()
  cards.value = buildDeck()
  moves.value = 0
  seconds.value = 0
  locked.value = false
  won.value = false
  firstCard.value = null
}

onBeforeUnmount(() => {
  stopTimer()
  clearPendingTimers()
})
</script>

<template>
  <section class="memory-game">
    <div class="memory-toolbar">
      <div class="memory-stats">
        <div class="memory-stat">
          <span>步数</span>
          <strong>{{ moves }}</strong>
        </div>
        <div class="memory-stat">
          <span>用时</span>
          <strong>{{ formatTime(seconds) }}</strong>
        </div>
        <div class="memory-stat best-stat">
          <span>最佳</span>
          <strong>{{ best ? `${best.moves} 步 · ${formatTime(best.seconds)}` : '暂无' }}</strong>
        </div>
      </div>

      <button class="btn btn-ghost btn-sm" type="button" @click="resetGame">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 10a8 8 0 1 1 2.3 6.3M4 4v6h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        重新开始
      </button>
    </div>

    <div class="memory-subbar">
      <p>翻开两张卡片，找出相同的图案。每翻开两张记一步。</p>
      <span>已配对 {{ matchedPairs }} / 8</span>
    </div>

    <div class="board-wrap">
      <div class="memory-board" aria-label="4 乘 4 记忆翻牌游戏">
        <button
          v-for="card in cards"
          :key="card.id"
          class="memory-card"
          :class="{ revealed: card.flipped || card.matched, matched: card.matched }"
          type="button"
          :aria-label="card.matched ? `已配对：${card.symbol.name}` : '未翻开的卡片'"
          @click="flipCard(card)"
        >
          <span class="card-inner">
            <span class="card-front">
              <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <path d="M10 38c0-16 10-26 29-29-1 18-11 28-29 29Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
                <path d="M14 34c4-7 10-12 17-15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            </span>
            <span class="card-back" :style="{ color: card.symbol.color }" v-html="card.symbol.svg"></span>
          </span>
        </button>
      </div>

      <Transition name="win">
        <div v-if="won" class="win-panel">
          <span class="win-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" stroke="currentColor" stroke-width="1.5" />
              <path d="M8 6H5v2a3 3 0 0 0 3 3M16 6h3v2a3 3 0 0 1-3 3M12 13v5M8 21h8M9 18h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
            </svg>
          </span>
          <h3>全部配对成功</h3>
          <p>用了 {{ moves }} 步，耗时 {{ formatTime(seconds) }}。</p>
          <button class="btn btn-primary" type="button" @click="resetGame">再玩一次</button>
        </div>
      </Transition>
    </div>

    <p class="memory-hint">小提示：记住每张牌的位置，比盲目翻牌更快。</p>
  </section>
</template>

<style scoped>
.memory-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.memory-stats {
  display: flex;
  align-items: center;
  gap: 26px;
}

.memory-stat {
  display: flex;
  align-items: baseline;
  gap: 7px;
}

.memory-stat span {
  color: var(--muted);
  font-size: 0.7rem;
}

.memory-stat strong {
  font-family: var(--font-serif);
  font-size: 1.2rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.best-stat strong {
  color: var(--accent-deep);
  font-family: var(--font-sans);
  font-size: 0.76rem;
  font-weight: 600;
}

.memory-subbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
  padding: 11px 15px;
  border-radius: 11px;
  background: var(--surface-2);
  color: var(--muted);
  font-size: 0.72rem;
}

.memory-subbar span {
  color: var(--accent-deep);
  font-weight: 600;
  white-space: nowrap;
}

.board-wrap {
  position: relative;
  width: min(560px, 100%);
  margin: 0 auto;
}

.memory-board {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 11px;
}

.memory-card {
  padding: 0;
  aspect-ratio: 1 / 1;
  border-radius: 14px;
  perspective: 900px;
}

.card-inner {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.45s var(--ease);
}

.memory-card.revealed .card-inner {
  transform: rotateY(180deg);
}

.memory-card:not(.revealed):hover .card-inner {
  transform: translateY(-3px);
}

.card-front,
.card-back {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 14px;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.card-front {
  color: color-mix(in srgb, var(--accent) 55%, transparent);
  background:
    radial-gradient(circle at 25% 22%, var(--accent-soft), transparent 55%),
    var(--surface-2);
}

.card-front svg {
  width: 45%;
  height: 45%;
  opacity: 0.8;
}

.card-back {
  transform: rotateY(180deg);
  background: var(--surface);
  box-shadow: var(--shadow-sm);
}

.card-back :deep(svg) {
  width: 62%;
  height: 62%;
}

.memory-card.matched .card-back {
  border-color: color-mix(in srgb, var(--accent) 55%, var(--line));
  background: var(--accent-soft);
}

.memory-card.matched {
  animation: matchPop 0.4s var(--ease);
}

@keyframes matchPop {
  50% {
    transform: scale(0.96);
  }
}

.win-panel {
  position: absolute;
  inset: 0;
  display: flex;
  padding: 24px;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: color-mix(in srgb, var(--surface) 88%, transparent);
  backdrop-filter: blur(8px);
  text-align: center;
  flex-direction: column;
}

.win-icon {
  display: grid;
  width: 52px;
  height: 52px;
  place-items: center;
  border-radius: 50%;
  color: var(--accent-deep);
  background: var(--accent-soft);
}

.win-icon svg {
  width: 26px;
  height: 26px;
}

.win-panel h3 {
  margin-top: 13px;
  font-size: 1.55rem;
}

.win-panel p {
  margin-top: 6px;
  color: var(--muted);
  font-size: 0.8rem;
}

.win-panel .btn {
  margin-top: 17px;
}

.win-enter-active,
.win-leave-active {
  transition:
    opacity 0.35s var(--ease),
    transform 0.35s var(--ease);
}

.win-enter-from,
.win-leave-to {
  opacity: 0;
  transform: scale(0.97);
}

.memory-hint {
  margin-top: 16px;
  color: var(--muted);
  font-size: 0.7rem;
  text-align: center;
}

@media (max-width: 640px) {
  .memory-toolbar {
    align-items: flex-start;
    flex-direction: column;
    gap: 10px;
  }

  .memory-stats {
    width: 100%;
    gap: 15px;
    flex-wrap: wrap;
  }

  .memory-subbar {
    align-items: flex-start;
    flex-direction: column;
    gap: 5px;
  }

  .memory-board {
    gap: 7px;
  }

  .card-front,
  .card-back {
    border-radius: 10px;
  }

  .memory-card {
    border-radius: 10px;
  }

  .win-panel h3 {
    font-size: 1.3rem;
  }
}
</style>
