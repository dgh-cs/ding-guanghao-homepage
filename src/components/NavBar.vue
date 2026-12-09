<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const menuOpen = ref(false)
const navScrolled = ref(false)
const isDark = ref(document.documentElement.dataset.theme === 'dark')

const navItems = [
  { label: '主页', path: '/home' },
  { label: '关于我', path: '/about' },
  { label: '技能学习', path: '/skill' },
  { label: '个人发展', path: '/development' },
  { label: '相册', path: '/gallery' },
  { label: '简历', path: '/resume' },
  { label: '打卡', path: '/checkin' },
  { label: '小游戏', path: '/game' },
  { label: '联系', path: '/contact' }
]

const themeLabel = computed(() => (isDark.value ? '切换到浅色模式' : '切换到暗色模式'))

function toggleTheme() {
  isDark.value = !isDark.value
  const theme = isDark.value ? 'dark' : 'light'
  document.documentElement.dataset.theme = theme
  localStorage.setItem('ding-theme', theme)

  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', isDark.value ? '#161917' : '#f2efe9')
}

function onScroll() {
  navScrolled.value = window.scrollY > 16
}

function onResize() {
  if (window.innerWidth > 900) menuOpen.value = false
}

// 切换页面后自动收起移动端菜单
watch(() => route.path, () => {
  menuOpen.value = false
})

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <header class="navbar" :class="{ scrolled: navScrolled }">
    <div class="container nav-inner">
      <RouterLink to="/home" class="brand" aria-label="回到主页">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M5 19c0-7 5-12 14-14-1 9-6 14-14 14Z" stroke="currentColor" stroke-width="1.5" />
            <path d="M7 17c2.5-3.8 5.2-6 9-8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
        </span>
        <span class="brand-text">
          <strong>丁广浩</strong>
          <small>PERSONAL SPACE</small>
        </span>
      </RouterLink>

      <nav class="nav-links" aria-label="主导航">
        <RouterLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="nav-link"
          :class="{ active: route.path === item.path }"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="nav-actions">
        <button class="theme-btn" type="button" :aria-label="themeLabel" :title="themeLabel" @click="toggleTheme">
          <Transition name="swap" mode="out-in">
            <svg v-if="isDark" key="sun" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.6" />
              <path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
            </svg>
            <svg v-else key="moon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M20 14.3A8.5 8.5 0 0 1 9.7 4a8.5 8.5 0 1 0 10.3 10.3Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
            </svg>
          </Transition>
        </button>

        <button
          class="menu-btn"
          type="button"
          :aria-expanded="menuOpen"
          aria-label="打开导航菜单"
          @click="menuOpen = !menuOpen"
        >
          <span :class="{ open: menuOpen }"></span>
          <span :class="{ open: menuOpen }"></span>
        </button>
      </div>
    </div>

    <Transition name="menu">
      <div v-if="menuOpen" class="mobile-panel">
        <RouterLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="mobile-link"
          :class="{ active: route.path === item.path }"
        >
          <span>{{ item.label }}</span>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </RouterLink>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.navbar {
  position: fixed;
  inset: 0 0 auto;
  z-index: 100;
  border-bottom: 1px solid transparent;
  background: var(--nav-bg);
  backdrop-filter: blur(18px) saturate(150%);
  -webkit-backdrop-filter: blur(18px) saturate(150%);
  transition:
    border-color 0.35s var(--ease),
    box-shadow 0.35s var(--ease),
    background-color 0.35s var(--ease);
}

.navbar.scrolled {
  border-color: var(--line);
  box-shadow: 0 8px 30px rgba(30, 38, 31, 0.05);
}

.nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22px;
  height: 76px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  flex: 0 0 auto;
}

.brand-mark {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border-radius: 12px;
  color: var(--accent-deep);
  background: var(--accent-soft);
}

.brand-mark svg {
  width: 23px;
  height: 23px;
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.brand-text strong {
  font-family: var(--font-serif);
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.brand-text small {
  color: var(--muted);
  font-size: 0.52rem;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 1px;
  min-width: 0;
}

.nav-link {
  position: relative;
  padding: 10px 11px;
  border-radius: 999px;
  color: var(--muted);
  font-size: 0.81rem;
  white-space: nowrap;
  transition:
    color 0.3s var(--ease),
    background-color 0.3s var(--ease);
}

.nav-link::after {
  position: absolute;
  right: 11px;
  bottom: 3px;
  left: 11px;
  height: 1.5px;
  border-radius: 2px;
  background: var(--accent-deep);
  content: "";
  opacity: 0;
  transform: scaleX(0.4);
  transition:
    opacity 0.3s var(--ease),
    transform 0.3s var(--ease);
}

.nav-link:hover {
  color: var(--text);
  background: var(--accent-soft);
}

.nav-link.active {
  color: var(--accent-deep);
  font-weight: 600;
}

.nav-link.active::after {
  opacity: 1;
  transform: scaleX(1);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
}

.theme-btn {
  display: grid;
  width: 39px;
  height: 39px;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: 50%;
  color: var(--text);
  background: var(--surface);
  transition:
    border-color 0.3s var(--ease),
    background-color 0.3s var(--ease),
    transform 0.3s var(--ease);
}

.theme-btn:hover {
  transform: rotate(12deg);
  border-color: var(--accent);
  background: var(--accent-soft);
}

.theme-btn svg {
  width: 18px;
  height: 18px;
}

.menu-btn {
  display: none;
  width: 39px;
  height: 39px;
  padding: 10px;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: var(--surface);
}

.menu-btn span {
  display: block;
  width: 100%;
  height: 1.5px;
  border-radius: 2px;
  background: var(--text);
  transition: transform 0.3s var(--ease);
}

.menu-btn span:first-child.open {
  transform: translateY(3.75px) rotate(45deg);
}

.menu-btn span:last-child.open {
  transform: translateY(-3.75px) rotate(-45deg);
}

.mobile-panel {
  position: absolute;
  top: calc(100% + 10px);
  right: 4vw;
  left: 4vw;
  display: grid;
  max-height: calc(100vh - 110px);
  padding: 10px;
  overflow-y: auto;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--surface);
  box-shadow: var(--shadow);
}

.mobile-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 15px;
  border-radius: 12px;
  color: var(--muted);
  font-size: 0.92rem;
}

.mobile-link svg {
  width: 16px;
  height: 16px;
  opacity: 0.45;
}

.mobile-link.active {
  color: var(--accent-deep);
  background: var(--accent-soft);
  font-weight: 600;
}

.swap-enter-active,
.swap-leave-active {
  transition:
    opacity 0.2s var(--ease),
    transform 0.2s var(--ease);
}

.swap-enter-from,
.swap-leave-to {
  opacity: 0;
  transform: rotate(-35deg) scale(0.7);
}

.menu-enter-active,
.menu-leave-active {
  transition:
    opacity 0.28s var(--ease),
    transform 0.28s var(--ease);
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.985);
}

@media (max-width: 1080px) {
  .nav-link {
    padding-inline: 8px;
    font-size: 0.77rem;
  }
}

@media (max-width: 900px) {
  .nav-links {
    display: none;
  }

  .menu-btn {
    display: flex;
  }

  .nav-inner {
    height: 68px;
  }
}
</style>
