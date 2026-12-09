<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import NavBar from './components/NavBar.vue'
import FooterBar from './components/FooterBar.vue'
import BackToTop from './components/BackToTop.vue'

const route = useRoute()
const showBackTop = ref(false)
let observer = null

// 统一处理页面里的滚动淡入元素
function setupReveal() {
  if (observer) observer.disconnect()

  const items = document.querySelectorAll('[data-reveal]')

  if (!('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'))
    return
  }

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.1, rootMargin: '0px 0px -36px' }
  )

  items.forEach((item) => observer.observe(item))
}

function onScroll() {
  showBackTop.value = window.scrollY > 460
}

watch(
  () => route.fullPath,
  async () => {
    await nextTick()
    setupReveal()
  }
)

onMounted(async () => {
  await nextTick()
  setupReveal()
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  if (observer) observer.disconnect()
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <div class="app-shell">
    <NavBar />

    <main id="main-content">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in" @after-enter="setupReveal">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <FooterBar />
    <BackToTop :show="showBackTop" />
  </div>
</template>

<style>
.app-shell {
  display: flex;
  min-height: 100vh;
  flex-direction: column;
}

.app-shell main {
  flex: 1;
}

.page-enter-active,
.page-leave-active {
  transition:
    opacity 0.3s var(--ease),
    transform 0.3s var(--ease);
}

.page-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
