<script setup>
import PageHeader from '../components/PageHeader.vue'
import SkillBar from '../components/SkillBar.vue'

const skills = [
  {
    name: 'C 语言',
    level: 55,
    note: '掌握基本语法、循环、数组和函数，正在练习指针与结构体。'
  },
  {
    name: 'Python',
    level: 48,
    note: '理解基础语法和简单脚本，正在尝试用函数解决小问题。'
  },
  {
    name: 'HTML / CSS',
    level: 62,
    note: '能独立完成静态页面、Flex/Grid 布局和移动端适配。'
  },
  {
    name: 'MySQL',
    level: 35,
    note: '了解建表与增删改查，正在学习多表查询和索引基础。'
  }
]

const steps = [
  { number: '01', title: '先看文档', text: '遇到新知识先读官方文档，建立一个整体印象。' },
  { number: '02', title: '动手实践', text: '把例子敲一遍，再试着改一改，看看会发生什么。' },
  { number: '03', title: '做出东西', text: '用一个小项目把知识串起来，暴露问题再补漏洞。' }
]
</script>

<template>
  <div class="page">
    <div class="container">
      <PageHeader
        eyebrow="LEARNING JOURNEY"
        title="技能学习"
        description="进度代表我当下的自我评估，不追求数字好看，只希望每一步都算数。"
      />

      <div class="skill-stats" data-reveal>
        <div class="stat-card card">
          <span class="stat-value">04</span>
          <span class="stat-label">正在学习的技能</span>
        </div>
        <div class="stat-card card">
          <span class="stat-value">02</span>
          <span class="stat-label">长期坚持的爱好</span>
        </div>
        <div class="stat-card card">
          <span class="stat-value">∞</span>
          <span class="stat-label">保持好奇的理由</span>
        </div>
      </div>

      <div class="skill-grid">
        <section class="progress-card card" data-reveal>
          <div class="card-heading">
            <div>
              <p class="eyebrow">SKILL PROGRESS</p>
              <h2 class="section-title">学习进度</h2>
            </div>
            <span class="card-note">向下滚动触发动画</span>
          </div>

          <div class="bars">
            <SkillBar
              v-for="(skill, index) in skills"
              :key="skill.name"
              :name="skill.name"
              :level="skill.level"
              :note="skill.note"
              :delay="index * 100"
            />
          </div>
          <p class="progress-tip">
            百分比只是阶段性的自我记录，随着练习会随时调整。
          </p>
        </section>

        <aside class="skill-side">
          <section class="focus-card card" data-reveal>
            <p class="eyebrow">CURRENT FOCUS</p>
            <h2>最近的专注</h2>
            <ul class="focus-list">
              <li>
                <span class="focus-dot"></span>
                <div>
                  <strong>C 语言基础巩固</strong>
                  <p>把指针、数组和函数真正用熟。</p>
                </div>
              </li>
              <li>
                <span class="focus-dot"></span>
                <div>
                  <strong>用 Python 写小工具</strong>
                  <p>从读懂代码，过渡到独立写出代码。</p>
                </div>
              </li>
              <li>
                <span class="focus-dot"></span>
                <div>
                  <strong>完成一个完整网页</strong>
                  <p>把 HTML/CSS 与 Vue 的基础串起来。</p>
                </div>
              </li>
            </ul>
          </section>

          <section class="method-card card" data-reveal>
            <p class="eyebrow">HOW I LEARN</p>
            <h2>我的学习方式</h2>
            <div class="step-list">
              <div v-for="step in steps" :key="step.number" class="step">
                <span class="step-number">{{ step.number }}</span>
                <div>
                  <strong>{{ step.title }}</strong>
                  <p>{{ step.text }}</p>
                </div>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <section class="next-card card" data-reveal>
        <div class="next-copy">
          <p class="eyebrow">WHAT'S NEXT</p>
          <h2 class="section-title">下一阶段的小目标</h2>
          <p>把“学过”变成“会用”，是我现在最想完成的事。</p>
        </div>
        <div class="next-tags">
          <span>完成 C 语言课程设计</span>
          <span>写一个 Python 小工具</span>
          <span>独立完成响应式网页</span>
          <span>练习 MySQL 多表查询</span>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.skill-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  padding: 23px 25px;
  align-items: baseline;
  gap: 13px;
}

.stat-value {
  color: var(--accent-deep);
  font-family: var(--font-serif);
  font-size: 2.15rem;
  line-height: 1;
}

.stat-label {
  color: var(--muted);
  font-size: 0.8rem;
}

.skill-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  align-items: start;
  gap: 24px;
}

.progress-card {
  padding: 30px;
}

.card-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 8px;
}

.card-heading .eyebrow {
  margin-bottom: 10px;
}

.card-note {
  color: var(--muted);
  font-size: 0.68rem;
  white-space: nowrap;
}

.bars {
  margin-top: 8px;
}

.progress-tip {
  margin-top: 18px;
  padding-top: 17px;
  border-top: 1px dashed var(--line);
  color: var(--muted);
  font-size: 0.76rem;
  line-height: 1.7;
}

.skill-side {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.focus-card,
.method-card {
  padding: 27px;
}

.focus-card .eyebrow,
.method-card .eyebrow {
  margin-bottom: 10px;
}

.focus-card h2,
.method-card h2 {
  font-size: 1.45rem;
}

.focus-list {
  display: flex;
  margin-top: 22px;
  flex-direction: column;
  gap: 18px;
}

.focus-list li {
  display: flex;
  align-items: flex-start;
  gap: 11px;
}

.focus-dot {
  width: 7px;
  height: 7px;
  margin-top: 7px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 4px var(--accent-soft);
}

.focus-list strong {
  font-size: 0.86rem;
}

.focus-list p {
  margin-top: 4px;
  color: var(--muted);
  font-size: 0.76rem;
  line-height: 1.65;
}

.step-list {
  display: flex;
  margin-top: 20px;
  flex-direction: column;
}

.step {
  display: flex;
  gap: 13px;
  padding: 14px 0;
  border-bottom: 1px solid var(--line);
}

.step:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.step-number {
  color: var(--accent);
  font-family: var(--font-serif);
  font-size: 0.8rem;
  font-style: italic;
}

.step strong {
  font-size: 0.83rem;
}

.step p {
  margin-top: 4px;
  color: var(--muted);
  font-size: 0.75rem;
  line-height: 1.65;
}

.next-card {
  display: flex;
  margin-top: 24px;
  padding: 30px;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
}

.next-copy .eyebrow {
  margin-bottom: 10px;
}

.next-copy > p:last-child {
  margin-top: 10px;
  color: var(--muted);
  font-size: 0.84rem;
}

.next-tags {
  display: flex;
  max-width: 470px;
  gap: 9px;
  justify-content: flex-end;
  flex-wrap: wrap;
}

.next-tags span {
  padding: 8px 13px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  background: var(--surface-2);
  font-size: 0.75rem;
}

@media (max-width: 980px) {
  .skill-grid {
    grid-template-columns: 1fr;
  }

  .next-card {
    align-items: flex-start;
    flex-direction: column;
  }

  .next-tags {
    justify-content: flex-start;
  }
}

@media (max-width: 640px) {
  .skill-stats {
    grid-template-columns: 1fr;
  }

  .stat-card {
    padding: 18px 20px;
  }

  .progress-card,
  .focus-card,
  .method-card {
    padding: 22px;
  }

  .card-heading {
    flex-direction: column;
    gap: 6px;
  }
}
</style>
