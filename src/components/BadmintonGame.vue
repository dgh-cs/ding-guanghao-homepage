<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const STORAGE_KEY = 'ding-badminton-best'
const WIDTH = 900
const HEIGHT = 540

const canvasRef = ref(null)
const score = ref(0)
const lives = ref(3)
const best = ref(loadBest())
const running = ref(false)
const gameEnded = ref(false)

const paddle = { x: WIDTH / 2, y: HEIGHT - 48, width: 136, height: 15 }
const shuttle = { x: WIDTH / 2, y: 100, r: 11, vx: 2, vy: 3 }

let ctx = null
let animationId = null
let lastTime = 0

function loadBest() {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || 0
  } catch (error) {
    return 0
  }
}

function saveBest() {
  try {
    localStorage.setItem(STORAGE_KEY, String(best.value))
  } catch (error) {
    /* 本地存储不可用时，只在当前页面显示最高分 */
  }
}

function resetShuttle() {
  shuttle.x = 100 + Math.random() * (WIDTH - 200)
  shuttle.y = 70 + Math.random() * 30
  shuttle.vx = (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 1.4)
  shuttle.vy = 3 + score.value * 0.1
}

function startGame() {
  score.value = 0
  lives.value = 3
  running.value = true
  gameEnded.value = false
  paddle.x = WIDTH / 2
  resetShuttle()
  lastTime = performance.now()
}

function endGame() {
  running.value = false
  gameEnded.value = true
  if (score.value > best.value) {
    best.value = score.value
    saveBest()
  }
}

function movePaddle(event) {
  if (!canvasRef.value) return
  const rect = canvasRef.value.getBoundingClientRect()
  const pointerX = ((event.clientX - rect.left) / rect.width) * WIDTH
  paddle.x = Math.min(WIDTH - paddle.width / 2, Math.max(paddle.width / 2, pointerX))
}

function update(delta) {
  shuttle.x += shuttle.vx * delta
  shuttle.y += shuttle.vy * delta

  if (shuttle.x < shuttle.r || shuttle.x > WIDTH - shuttle.r) {
    shuttle.vx *= -1
    shuttle.x = Math.max(shuttle.r, Math.min(WIDTH - shuttle.r, shuttle.x))
  }

  const hitPaddle =
    shuttle.vy > 0 &&
    shuttle.y + shuttle.r >= paddle.y &&
    shuttle.y - shuttle.r <= paddle.y + paddle.height &&
    Math.abs(shuttle.x - paddle.x) <= paddle.width / 2 + shuttle.r

  if (hitPaddle) {
    score.value += 1
    if (score.value > best.value) {
      best.value = score.value
      saveBest()
    }
    resetShuttle()
    return
  }

  if (shuttle.y - shuttle.r > HEIGHT) {
    lives.value -= 1
    if (lives.value <= 0) {
      endGame()
    } else {
      resetShuttle()
    }
  }
}

function drawCourt() {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT)
  gradient.addColorStop(0, '#1c2821')
  gradient.addColorStop(1, '#2f4034')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  // 屋顶灯光
  const glow = ctx.createRadialGradient(WIDTH / 2, -60, 20, WIDTH / 2, -60, 520)
  glow.addColorStop(0, 'rgba(210, 225, 198, 0.15)')
  glow.addColorStop(1, 'rgba(210, 225, 198, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  // 球场线条
  ctx.save()
  ctx.strokeStyle = 'rgba(219, 228, 211, 0.14)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(70, 0)
  ctx.lineTo(210, HEIGHT)
  ctx.moveTo(WIDTH - 70, 0)
  ctx.lineTo(WIDTH - 210, HEIGHT)
  ctx.moveTo(WIDTH / 2, 0)
  ctx.lineTo(WIDTH / 2, HEIGHT)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(219, 228, 211, 0.09)'
  for (let y = 80; y < HEIGHT; y += 80) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(WIDTH, y)
    ctx.stroke()
  }
  ctx.restore()
}

function drawPaddle() {
  const x = paddle.x - paddle.width / 2
  ctx.save()
  ctx.shadowColor = 'rgba(167, 190, 159, 0.35)'
  ctx.shadowBlur = 18
  ctx.fillStyle = '#a9bda2'
  ctx.beginPath()
  ctx.roundRect(x, paddle.y, paddle.width, paddle.height, 8)
  ctx.fill()
  ctx.restore()

  ctx.strokeStyle = 'rgba(37, 50, 40, 0.65)'
  ctx.lineWidth = 1.5
  for (let i = 1; i < 7; i += 1) {
    const lineX = x + (paddle.width / 7) * i
    ctx.beginPath()
    ctx.moveTo(lineX, paddle.y + 2)
    ctx.lineTo(lineX, paddle.y + paddle.height - 2)
    ctx.stroke()
  }

  ctx.fillStyle = '#6f896a'
  ctx.beginPath()
  ctx.roundRect(paddle.x - 9, paddle.y + paddle.height, 18, 20, 6)
  ctx.fill()
}

function drawShuttle() {
  ctx.save()
  ctx.translate(shuttle.x, shuttle.y)
  ctx.rotate(shuttle.vx * 0.035)

  // 羽毛
  ctx.fillStyle = 'rgba(241, 238, 226, 0.92)'
  ctx.strokeStyle = 'rgba(241, 238, 226, 0.65)'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(0, 2)
  ctx.lineTo(-15, -24)
  ctx.lineTo(15, -24)
  ctx.closePath()
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(-5, -24)
  ctx.lineTo(-9, -38)
  ctx.moveTo(5, -24)
  ctx.lineTo(9, -38)
  ctx.moveTo(0, -24)
  ctx.lineTo(0, -40)
  ctx.stroke()

  // 球头
  ctx.shadowColor = 'rgba(255, 255, 255, 0.25)'
  ctx.shadowBlur = 12
  ctx.fillStyle = '#d9cdb8'
  ctx.beginPath()
  ctx.arc(0, 8, shuttle.r, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function draw() {
  if (!ctx) return
  drawCourt()

  // 地面上的球拍影子
  ctx.save()
  ctx.fillStyle = 'rgba(8, 14, 9, 0.2)'
  ctx.beginPath()
  ctx.ellipse(paddle.x, paddle.y + 26, paddle.width * 0.55, 7, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  drawPaddle()
  drawShuttle()
}

function loop(time = 0) {
  const delta = Math.min((time - lastTime) / 16.67, 2.2)
  lastTime = time

  if (running.value) update(delta)
  draw()
  animationId = requestAnimationFrame(loop)
}

onMounted(() => {
  const canvas = canvasRef.value
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = WIDTH * dpr
  canvas.height = HEIGHT * dpr
  ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.lineJoin = 'round'
  resetShuttle()
  lastTime = performance.now()
  loop(lastTime)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(animationId)
})
</script>

<template>
  <section class="badminton-game">
    <div class="game-toolbar">
      <div class="score-group">
        <div class="score-item">
          <span>得分</span>
          <strong>{{ score }}</strong>
        </div>
        <div class="score-item">
          <span>最高分</span>
          <strong>{{ best }}</strong>
        </div>
        <div class="score-item lives-item">
          <span>生命</span>
          <div class="lives">
            <svg
              v-for="n in 3"
              :key="n"
              :class="{ lost: n > lives }"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 20.3 4.7 13a4.6 4.6 0 0 1 6.5-6.5l.8.8.8-.8A4.6 4.6 0 1 1 19.3 13L12 20.3Z" />
            </svg>
          </div>
        </div>
      </div>

      <button v-if="running" class="btn btn-ghost btn-sm" type="button" @click="startGame">
        重新开始
      </button>
    </div>

    <div class="canvas-wrap">
      <canvas
        ref="canvasRef"
        class="game-canvas"
        aria-label="羽毛球接球游戏区域"
        @pointermove="movePaddle"
        @pointerdown="movePaddle"
      >
        你的浏览器不支持 Canvas，请更换现代浏览器。
      </canvas>

      <div v-if="!running" class="game-overlay">
        <p class="overlay-kicker">{{ gameEnded ? 'ROUND OVER' : 'READY TO PLAY' }}</p>
        <h3>{{ gameEnded ? '这一局结束了' : '接住落下的羽毛球' }}</h3>
        <p>
          {{ gameEnded ? `你接住了 ${score} 个球，最高分 ${best}。` : '移动鼠标或拖动手指控制球拍，漏接 3 个球游戏结束。' }}
        </p>
        <button class="btn btn-primary" type="button" @click="startGame">
          {{ gameEnded ? '再来一局' : '开始游戏' }}
        </button>
      </div>
    </div>

    <div class="game-hint">
      <span>
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9 4h6l1 5H8l1-5ZM8 9c0 6 1 10 4 11 3-1 4-5 4-11M12 20v1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        鼠标 / 触摸控制球拍
      </span>
      <span>每接住一个球，速度会快一点点</span>
    </div>
  </section>
</template>

<style scoped>
.badminton-game {
  padding: 0;
}

.game-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.score-group {
  display: flex;
  align-items: center;
  gap: 24px;
}

.score-item {
  display: flex;
  align-items: center;
  gap: 9px;
}

.score-item > span {
  color: var(--muted);
  font-size: 0.73rem;
}

.score-item strong {
  font-family: var(--font-serif);
  font-size: 1.5rem;
  font-weight: 500;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.lives {
  display: flex;
  align-items: center;
  gap: 3px;
  color: #b7786c;
}

.lives svg {
  width: 17px;
  height: 17px;
  transition:
    opacity 0.3s var(--ease),
    transform 0.3s var(--ease);
}

.lives svg.lost {
  opacity: 0.18;
  transform: scale(0.85);
}

.canvas-wrap {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: #1c2821;
  box-shadow: var(--shadow);
}

.game-canvas {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 5 / 3;
  touch-action: none;
  cursor: none;
}

.game-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  padding: 30px;
  align-items: center;
  justify-content: center;
  color: #e9eee5;
  background: rgba(16, 23, 18, 0.42);
  backdrop-filter: blur(3px);
  text-align: center;
  flex-direction: column;
}

.overlay-kicker {
  color: #a9bda2;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.2em;
}

.game-overlay h3 {
  margin-top: 10px;
  font-size: clamp(1.5rem, 3.5vw, 2.2rem);
}

.game-overlay > p:not(.overlay-kicker) {
  max-width: 380px;
  margin-top: 9px;
  color: rgba(233, 238, 229, 0.66);
  font-size: 0.8rem;
  line-height: 1.7;
}

.game-overlay .btn {
  margin-top: 20px;
}

.game-hint {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: 12px;
  color: var(--muted);
  font-size: 0.7rem;
  flex-wrap: wrap;
}

.game-hint span {
  display: flex;
  align-items: center;
  gap: 6px;
}

.game-hint svg {
  width: 16px;
  height: 16px;
}

@media (max-width: 640px) {
  .score-group {
    gap: 15px;
  }

  .score-item {
    gap: 6px;
  }

  .score-item strong {
    font-size: 1.2rem;
  }

  .lives svg {
    width: 14px;
    height: 14px;
  }

  .canvas-wrap {
    border-radius: 14px;
  }

  .game-overlay {
    padding: 20px;
  }

  .game-hint {
    align-items: flex-start;
    flex-direction: column;
    gap: 5px;
  }
}
</style>
