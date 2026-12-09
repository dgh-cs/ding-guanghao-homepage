<script setup>
import { ref } from 'vue'
import PageHeader from '../components/PageHeader.vue'
import BadmintonGame from '../components/BadmintonGame.vue'
import MemoryGame from '../components/MemoryGame.vue'

const activeGame = ref('badminton')
</script>

<template>
  <div class="page">
    <div class="container game-container">
      <PageHeader
        eyebrow="TAKE A BREAK"
        title="放松小游戏"
        description="学累了就休息一下。两个小游戏都不需要联网，最高成绩会保存在本机浏览器。"
      />

      <div class="game-tabs" role="tablist" aria-label="选择小游戏" data-reveal>
        <button
          class="game-tab"
          :class="{ active: activeGame === 'badminton' }"
          type="button"
          role="tab"
          :aria-selected="activeGame === 'badminton'"
          @click="activeGame = 'badminton'"
        >
          <span class="tab-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M8 14 4 5l5 2 3 6M16 14l4-9-5 2-3 6" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
              <path d="M8 14h8M7 18c0-2 2-3 5-3s5 1 5 3-2 3-5 3-5-1-5-3Z" stroke="currentColor" stroke-width="1.5" />
            </svg>
          </span>
          <span>
            <strong>羽毛球接球</strong>
            <small>考验反应与手感</small>
          </span>
        </button>

        <button
          class="game-tab"
          :class="{ active: activeGame === 'memory' }"
          type="button"
          role="tab"
          :aria-selected="activeGame === 'memory'"
          @click="activeGame = 'memory'"
        >
          <span class="tab-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="4" y="4" width="7" height="7" rx="2" stroke="currentColor" stroke-width="1.5" />
              <rect x="13" y="4" width="7" height="7" rx="2" stroke="currentColor" stroke-width="1.5" />
              <rect x="4" y="13" width="7" height="7" rx="2" stroke="currentColor" stroke-width="1.5" />
              <path d="m16.5 14 1 2 2 .3-1.5 1.5.4 2.2-1.9-1-1.9 1 .4-2.2L13.5 16l2-.3 1-2Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
            </svg>
          </span>
          <span>
            <strong>记忆翻牌</strong>
            <small>4 × 4 配对挑战</small>
          </span>
        </button>
      </div>

      <div class="game-stage card" data-reveal>
        <Transition name="game-switch" mode="out-in">
          <BadmintonGame v-if="activeGame === 'badminton'" key="badminton" />
          <MemoryGame v-else key="memory" />
        </Transition>
      </div>

      <div class="game-note notice" data-reveal>
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 3v2M12 19v2M5.6 5.6 7 7M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4 7 17M17 7l1.4-1.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.5" />
        </svg>
        <span>玩游戏也要记得休息眼睛。建议每学习 45 分钟，起身活动一下。</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-container {
  max-width: 1040px;
}

.game-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}

.game-tab {
  display: flex;
  padding: 16px 18px;
  align-items: center;
  gap: 13px;
  border: 1px solid var(--line);
  border-radius: 15px;
  color: var(--muted);
  background: var(--surface);
  box-shadow: var(--shadow-sm);
  text-align: left;
  transition:
    border-color 0.3s var(--ease),
    background-color 0.3s var(--ease),
    transform 0.3s var(--ease);
}

.game-tab:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
}

.game-tab.active {
  border-color: color-mix(in srgb, var(--accent) 60%, var(--line));
  color: var(--text);
  background: var(--accent-soft);
}

.tab-icon {
  display: grid;
  width: 42px;
  height: 42px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 12px;
  color: var(--accent-deep);
  background: var(--surface);
}

.tab-icon svg {
  width: 23px;
  height: 23px;
}

.game-tab strong,
.game-tab small {
  display: block;
}

.game-tab strong {
  font-size: 0.86rem;
  font-weight: 600;
}

.game-tab small {
  margin-top: 3px;
  color: var(--muted);
  font-size: 0.68rem;
}

.game-stage {
  padding: 22px;
}

.game-note {
  margin-top: 20px;
}

.game-switch-enter-active,
.game-switch-leave-active {
  transition:
    opacity 0.3s var(--ease),
    transform 0.3s var(--ease);
}

.game-switch-enter-from,
.game-switch-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 640px) {
  .game-tabs {
    grid-template-columns: 1fr;
    gap: 9px;
  }

  .game-stage {
    padding: 13px;
  }
}
</style>
