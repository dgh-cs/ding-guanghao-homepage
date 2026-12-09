<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'

const typedText = ref('')
const canvasRef = ref(null)

const typeLines = [
  '一名热爱编程的大一学生',
  '在代码与球场之间寻找平衡',
  '正在把好奇心变成作品'
]

let typeTimer = null
let animationId = null
let particles = []
let ctx = null
let canvasWidth = 0
let canvasHeight = 0

// ---------- 打字机 ----------
function startTyping() {
  let lineIndex = 0
  let charIndex = 0
  let deleting = false

  function typeLoop() {
    const line = typeLines[lineIndex]

    if (!deleting) {
      charIndex += 1
      typedText.value = line.slice(0, charIndex)
      if (charIndex === line.length) {
        deleting = true
        typeTimer = setTimeout(typeLoop, 1600)
        return
      }
    } else {
      charIndex -= 1
      typedText.value = line.slice(0, charIndex)
      if (charIndex === 0) {
        deleting = false
        lineIndex = (lineIndex + 1) % typeLines.length
        typeTimer = setTimeout(typeLoop, 350)
        return
      }
    }

    typeTimer = setTimeout(typeLoop, deleting ? 38 : 90)
  }

  typeTimer = setTimeout(typeLoop, 500)
}

// ---------- 粒子背景 ----------
function initParticles() {
  const count = Math.min(64, Math.max(24, Math.floor(canvasWidth / 20)))
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * canvasWidth,
    y: Math.random() * canvasHeight,
    vx: (Math.random() - 0.5) * 0.32,
    vy: (Math.random() - 0.5) * 0.32,
    r: Math.random() * 1.8 + 0.7
  }))
}

function drawParticles() {
  if (!ctx) return
  ctx.clearRect(0, 0, canvasWidth, canvasHeight)

  particles.forEach((p, index) => {
    p.x += p.vx
    p.y += p.vy

    if (p.x < 0 || p.x > canvasWidth) p.vx *= -1
    if (p.y < 0 || p.y > canvasHeight) p.vy *= -1

    ctx.beginPath()
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(126, 147, 123, 0.42)'
    ctx.fill()

    for (let j = index + 1; j < particles.length; j += 1) {
      const other = particles[j]
      const distance = Math.hypot(p.x - other.x, p.y - other.y)
      if (distance < 118) {
        ctx.beginPath()
        ctx.moveTo(p.x, p.y)
        ctx.lineTo(other.x, other.y)
        ctx.strokeStyle = `rgba(126, 147, 123, ${0.13 * (1 - distance / 118)})`
        ctx.lineWidth = 0.7
        ctx.stroke()
      }
    }
  })

  animationId = requestAnimationFrame(drawParticles)
}

function resizeCanvas() {
  if (!canvasRef.value) return
  const rect = canvasRef.value.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvasWidth = rect.width
  canvasHeight = rect.height
  canvasRef.value.width = canvasWidth * dpr
  canvasRef.value.height = canvasHeight * dpr
  ctx = canvasRef.value.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  initParticles()
}

onMounted(() => {
  startTyping()
  resizeCanvas()

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduceMotion) {
    // 尊重系统“减少动态效果”设置，只绘制一次静态粒子
    ctx.clearRect(0, 0, canvasWidth, canvasHeight)
    particles.forEach((p) => {
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(126, 147, 123, 0.35)'
      ctx.fill()
    })
  } else {
    drawParticles()
  }

  window.addEventListener('resize', resizeCanvas)
})

onBeforeUnmount(() => {
  clearTimeout(typeTimer)
  cancelAnimationFrame(animationId)
  window.removeEventListener('resize', resizeCanvas)
})
</script>

<template>
  <div class="home">
    <section class="hero">
      <canvas ref="canvasRef" class="particles" aria-hidden="true"></canvas>

      <div class="container hero-grid">
        <div class="hero-content">
          <p class="eyebrow" data-reveal>HELLO, WORLD</p>

          <h1 class="hero-title" data-reveal>
            你好，我是
            <span>丁广浩</span>
          </h1>

          <p class="typing-line" data-reveal aria-live="polite">
            <span class="terminal-sign">~$</span>
            <span>{{ typedText }}</span>
            <span class="cursor" aria-hidden="true"></span>
          </p>

          <p class="hero-desc" data-reveal>
            湖南农业大学人工智能学院 · 计算机科学与技术专业大一学生。
            喜欢打羽毛球、读书，也喜欢把脑海里的想法一点点写成代码。
          </p>

          <div class="hero-actions" data-reveal>
            <RouterLink to="/gallery" class="btn btn-primary">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" stroke-width="1.6" />
                <circle cx="8.5" cy="9.5" r="1.5" stroke="currentColor" stroke-width="1.4" />
                <path d="m5 18 5-5 3.5 3.2L17 12l4 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              打开相册
            </RouterLink>
            <RouterLink to="/game" class="btn btn-ghost">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M8 8h8a5 5 0 0 1 4.9 4l.4 3a3 3 0 0 1-5 2.6L14 16h-4l-2.3 1.6a3 3 0 0 1-5-2.6l.4-3A5 5 0 0 1 8 8Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
                <path d="M8 11v3M6.5 12.5h3M16 12h.01M18 14h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
              </svg>
              玩个小游戏
            </RouterLink>
          </div>

          <div class="hero-meta" data-reveal>
            <span class="dot"></span>
            湖南农业大学 · 计算机科学与技术 · 大一
          </div>
        </div>

        <div class="hero-visual" data-reveal>
          <div class="code-card">
            <div class="code-head">
              <span class="dots"><i></i><i></i><i></i></span>
              <span>about-me.js</span>
              <span class="code-status">● online</span>
            </div>
            <pre class="code-body"><code><span class="c-purple">const</span> <span class="c-blue">me</span> = {
  name: <span class="c-green">'丁广浩'</span>,
  age: <span class="c-orange">18</span>,
  school: <span class="c-green">'湖南农业大学'</span>,
  major: <span class="c-green">'计算机科学与技术'</span>,
  learning: [<span class="c-green">'C'</span>, <span class="c-green">'Python'</span>,
             <span class="c-green">'HTML/CSS'</span>, <span class="c-green">'MySQL'</span>],
  hobbies: [<span class="c-green">'羽毛球'</span>, <span class="c-green">'看书'</span>],
  motto: <span class="c-green">'保持热爱，持续输入'</span>
}</code></pre>
            <div class="code-foot">
              <span class="pulse"></span>
              正在加载新的技能 ...
            </div>
          </div>

          <div class="float-badge badge-one">
            <span class="badge-icon">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M8 14 5 6l4 1.5L12 14M16 14l3-8-4 1.5L12 14" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
                <path d="M7 18c0-2 2.2-3.3 5-3.3s5 1.3 5 3.3-2.2 3.3-5 3.3S7 20 7 18Z" stroke="currentColor" stroke-width="1.5" />
              </svg>
            </span>
            <span><strong>羽毛球</strong><small>周末球场见</small></span>
          </div>
          <div class="float-badge badge-two">
            <span class="badge-icon">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 5.5h6.5A2.5 2.5 0 0 1 13 8v11a2.5 2.5 0 0 0-2.5-2.5H4v-11ZM20 5.5h-6.5A2.5 2.5 0 0 0 11 8v11a2.5 2.5 0 0 1 2.5-2.5H20v-11Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
              </svg>
            </span>
            <span><strong>阅读</strong><small>把世界读厚一点</small></span>
          </div>
        </div>
      </div>
    </section>

    <section class="home-explore">
      <div class="container">
        <div class="section-head" data-reveal>
          <div>
            <p class="eyebrow">KEEP EXPLORING</p>
            <h2 class="section-title">这里记录着我的成长</h2>
          </div>
          <p class="section-note">不着急，慢慢来，比较快。</p>
        </div>

        <div class="explore-grid">
          <RouterLink to="/about" class="explore-card card card-hover" data-reveal>
            <span class="explore-index">01</span>
            <div>
              <h3>关于我</h3>
              <p>认识一个喜欢技术、也喜欢生活的普通大学生。</p>
            </div>
            <span class="explore-arrow">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          </RouterLink>

          <RouterLink to="/skill" class="explore-card card card-hover" data-reveal>
            <span class="explore-index">02</span>
            <div>
              <h3>技能学习</h3>
              <p>C、Python、HTML/CSS、MySQL 的学习进度与计划。</p>
            </div>
            <span class="explore-arrow">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          </RouterLink>

          <RouterLink to="/development" class="explore-card card card-hover" data-reveal>
            <span class="explore-index">03</span>
            <div>
              <h3>个人发展</h3>
              <p>写下大学四年的方向，也记录每一个可执行的小目标。</p>
            </div>
            <span class="explore-arrow">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  display: flex;
  min-height: 100vh;
  align-items: center;
  overflow: hidden;
  padding: 120px 0 70px;
}

.hero::before {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(var(--line) 1px, transparent 1px),
    linear-gradient(90deg, var(--line) 1px, transparent 1px);
  background-size: 74px 74px;
  content: "";
  opacity: 0.18;
  mask-image: radial-gradient(circle at 60% 35%, #000 0%, transparent 72%);
  -webkit-mask-image: radial-gradient(circle at 60% 35%, #000 0%, transparent 72%);
}

.particles {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.hero-grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  align-items: center;
  gap: 56px;
}

.hero-content {
  padding-bottom: 10px;
}

.hero-title {
  font-size: clamp(3.4rem, 7.3vw, 6.2rem);
  line-height: 1.02;
  letter-spacing: -0.06em;
}

.hero-title span {
  display: inline-block;
  color: var(--accent-deep);
}

.typing-line {
  display: flex;
  min-height: 34px;
  align-items: center;
  gap: 9px;
  margin-top: 24px;
  padding: 8px 14px;
  border: 1px solid var(--line);
  border-radius: 10px;
  color: var(--text);
  background: var(--surface);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 0.86rem;
  box-shadow: var(--shadow-sm);
}

.terminal-sign {
  color: var(--accent);
}

.cursor {
  width: 7px;
  height: 15px;
  background: var(--accent-deep);
  animation: blink 0.6s step-end infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}

.hero-desc {
  max-width: 530px;
  margin-top: 24px;
  color: var(--muted);
  font-size: 1rem;
  line-height: 1.95;
}

.hero-actions {
  display: flex;
  gap: 12px;
  margin-top: 32px;
  flex-wrap: wrap;
}

.hero-meta {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 30px;
  color: var(--muted);
  font-size: 0.79rem;
  letter-spacing: 0.02em;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 4px var(--accent-soft);
}

.hero-visual {
  position: relative;
  padding: 20px 0;
}

.code-card {
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  color: #dce4dc;
  background: #1d231f;
  box-shadow: 0 30px 70px rgba(19, 28, 21, 0.28);
  transform: rotate(-1.2deg);
  transition: transform 0.5s var(--ease);
}

.code-card:hover {
  transform: rotate(0deg) translateY(-4px);
}

.code-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 13px 17px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  color: #919d92;
  font-size: 0.71rem;
}

.dots {
  display: flex;
  gap: 5px;
}

.dots i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #59645b;
}

.dots i:first-child {
  background: #b98276;
}

.dots i:nth-child(2) {
  background: #c2ae7e;
}

.dots i:last-child {
  background: #7f9c7f;
}

.code-status {
  color: #90b089;
  font-size: 0.64rem;
}

.code-body {
  margin: 0;
  padding: 22px 20px 24px;
  overflow-x: auto;
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: clamp(0.68rem, 1.25vw, 0.82rem);
  line-height: 1.95;
  tab-size: 2;
}

.c-purple {
  color: #c4a5c9;
}

.c-blue {
  color: #9fbcd0;
}

.c-green {
  color: #a8c49a;
}

.c-orange {
  color: #d6b17f;
}

.code-foot {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 13px 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  color: #89968b;
  font-size: 0.7rem;
}

.pulse {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #9ebc96;
  box-shadow: 0 0 0 4px rgba(158, 188, 150, 0.12);
  animation: pulse 0.6s ease infinite alternate;
}

@keyframes pulse {
  to {
    opacity: 0.35;
  }
}

.float-badge {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 15px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--nav-bg);
  box-shadow: var(--shadow-sm);
  backdrop-filter: blur(12px);
  transition: transform 0.4s var(--ease);
}

.float-badge:hover {
  transform: translateY(-3px);
}

.badge-one {
  top: 8px;
  right: -18px;
}

.badge-two {
  bottom: -58px;
  left: 12px;
}

.badge-icon {
  display: grid;
  width: 30px;
  height: 30px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 9px;
  color: var(--accent-deep);
  background: var(--accent-soft);
}

.badge-icon svg {
  width: 18px;
  height: 18px;
}

.float-badge strong,
.float-badge small {
  display: block;
}

.float-badge strong {
  font-size: 0.78rem;
}

.float-badge small {
  margin-top: 2px;
  color: var(--muted);
  font-size: 0.65rem;
}

.home-explore {
  padding: 70px 0 100px;
}

.explore-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.explore-card {
  display: flex;
  min-height: 225px;
  padding: 26px;
  flex-direction: column;
  justify-content: space-between;
  gap: 24px;
}

.explore-index {
  color: var(--accent);
  font-family: var(--font-serif);
  font-size: 0.9rem;
  font-style: italic;
}

.explore-card h3 {
  margin-bottom: 10px;
  font-size: 1.45rem;
}

.explore-card p {
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.8;
}

.explore-arrow {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: 50%;
  color: var(--accent-deep);
  transition:
    background-color 0.3s var(--ease),
    transform 0.3s var(--ease);
}

.explore-card:hover .explore-arrow {
  background: var(--accent-soft);
  transform: translateX(4px);
}

.explore-arrow svg {
  width: 17px;
  height: 17px;
}

@media (max-width: 980px) {
  .hero-grid {
    grid-template-columns: 1fr;
    gap: 56px;
  }

  .hero {
    min-height: auto;
    padding-top: 138px;
  }

  .hero-visual {
    max-width: 590px;
  }

  .explore-grid {
    grid-template-columns: 1fr;
  }

  .explore-card {
    min-height: 170px;
  }
}

@media (max-width: 640px) {
  .hero {
    padding-top: 120px;
  }

  .hero-title {
    font-size: clamp(3rem, 17vw, 4.4rem);
  }

  .typing-line {
    font-size: 0.76rem;
  }

  .float-badge {
    display: none;
  }

  .code-body {
    padding: 18px 15px;
    font-size: 0.65rem;
  }

  .hero-actions .btn {
    flex: 1 1 auto;
  }

  .home-explore {
    padding: 55px 0 80px;
  }
}
</style>
