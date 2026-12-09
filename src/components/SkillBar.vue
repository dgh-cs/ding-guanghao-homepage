<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
  level: { type: Number, required: true },
  note: { type: String, default: '' },
  delay: { type: Number, default: 0 }
})

const root = ref(null)
const visible = ref(false)
let observer = null

onMounted(() => {
  if (!('IntersectionObserver' in window)) {
    visible.value = true
    return
  }

  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        visible.value = true
        observer.disconnect()
      }
    },
    { threshold: 0.35 }
  )

  observer.observe(root.value)
})

onBeforeUnmount(() => {
  if (observer) observer.disconnect()
})
</script>

<template>
  <div ref="root" class="skill-bar">
    <div class="bar-top">
      <span class="bar-name">{{ name }}</span>
      <span class="bar-level">{{ visible ? level : 0 }}%</span>
    </div>
    <div
      class="bar-track"
      role="progressbar"
      :aria-label="`${name}学习进度`"
      :aria-valuenow="level"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <span
        class="bar-fill"
        :style="{ width: visible ? `${level}%` : '0%', transitionDelay: `${props.delay}ms` }"
      ></span>
    </div>
    <p v-if="note" class="bar-note">{{ note }}</p>
  </div>
</template>

<style scoped>
.skill-bar {
  padding: 17px 0;
}

.bar-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.bar-name {
  font-size: 0.94rem;
  font-weight: 600;
}

.bar-level {
  color: var(--accent-deep);
  font-family: var(--font-serif);
  font-size: 0.92rem;
  font-variant-numeric: tabular-nums;
}

.bar-track {
  height: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--surface-2);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.04);
}

.bar-fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--accent), var(--accent-deep));
  transition: width 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.bar-note {
  margin-top: 8px;
  color: var(--muted);
  font-size: 0.77rem;
  line-height: 1.6;
}
</style>
