<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import PageHeader from '../components/PageHeader.vue'

const STORAGE_KEY = 'ding-resume'
const sheet = ref(null)
const tip = ref('')
let defaultValues = {}
let tipTimer = null

function showTip(text) {
  tip.value = text
  clearTimeout(tipTimer)
  tipTimer = setTimeout(() => {
    tip.value = ''
  }, 2600)
}

function getFields() {
  return sheet.value ? sheet.value.querySelectorAll('[data-field]') : []
}

function saveResume() {
  const data = {}
  getFields().forEach((element) => {
    data[element.dataset.field] = element.textContent
  })

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    showTip('保存失败：浏览器本地空间可能已满。')
  }
}

function printResume() {
  window.print()
}

function resetResume() {
  if (!window.confirm('确定恢复默认简历内容吗？当前修改会被覆盖。')) return

  getFields().forEach((element) => {
    element.textContent = defaultValues[element.dataset.field] || ''
  })
  localStorage.removeItem(STORAGE_KEY)
  showTip('已恢复默认简历。')
}

onMounted(() => {
  // 先记下默认文字，再读取之前保存在本机的修改
  getFields().forEach((element) => {
    defaultValues[element.dataset.field] = element.textContent
  })

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (!saved || typeof saved !== 'object') return

    getFields().forEach((element) => {
      const value = saved[element.dataset.field]
      if (typeof value === 'string') element.textContent = value
    })
  } catch (error) {
    showTip('读取本地简历失败，已显示默认内容。')
  }
})

onBeforeUnmount(() => {
  clearTimeout(tipTimer)
})
</script>

<template>
  <div class="page resume-page">
    <div class="container">
      <PageHeader
        eyebrow="CURRICULUM VITAE"
        title="我的简历"
        description="一份可以随时修改的 A4 简历。点击文字直接编辑，内容会自动保存在本机浏览器。"
      >
        <template #actions>
          <button class="btn btn-primary" type="button" @click="printResume">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 9V4h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
              <rect x="7" y="14" width="10" height="7" rx="1" stroke="currentColor" stroke-width="1.6" />
            </svg>
            打印 / 导出 PDF
          </button>
          <button class="btn btn-ghost" type="button" @click="resetResume">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 10a8 8 0 1 1 2.3 6.3M4 4v6h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            恢复默认
          </button>
        </template>
      </PageHeader>

      <div class="resume-actions" data-reveal>
        <p class="edit-hint">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
            <path d="m13.5 7.5 3 3" stroke="currentColor" stroke-width="1.5" />
          </svg>
          点击任意文字即可编辑；建议把示例邮箱、电话和 GitHub 地址替换成真实信息。
        </p>
        <p v-if="tip" class="save-tip" role="status">{{ tip }}</p>
      </div>

      <div class="resume-stage" data-reveal>
        <article ref="sheet" class="resume-sheet" spellcheck="false" @input="saveResume">
          <header class="resume-head">
            <div class="resume-monogram">DGH</div>
            <div class="resume-identity">
              <h1 contenteditable="true" data-field="name">丁广浩</h1>
              <p class="resume-role" contenteditable="true" data-field="role">计算机科学与技术 · 大一在读</p>
              <div class="resume-contact">
                <span contenteditable="true" data-field="email">dingguanghao@example.com</span>
                <i>·</i>
                <span contenteditable="true" data-field="phone">138-0000-0000</span>
                <i>·</i>
                <span contenteditable="true" data-field="location">湖南 · 长沙</span>
              </div>
            </div>
            <div class="resume-head-tag">PERSONAL RESUME</div>
          </header>

          <div class="resume-divider"></div>

          <div class="resume-columns">
            <main class="resume-main">
              <section class="resume-section">
                <h2>教育背景</h2>
                <div class="resume-entry">
                  <div class="entry-head">
                    <strong contenteditable="true" data-field="school">湖南农业大学</strong>
                    <span contenteditable="true" data-field="edu-period">大一在读</span>
                  </div>
                  <p class="entry-sub" contenteditable="true" data-field="edu-major">人工智能学院 · 计算机科学与技术（本科）</p>
                  <p contenteditable="true" data-field="edu-desc">
                    主修课程：C 语言程序设计、高等数学、大学英语、计算机导论。
                    正在建立编程基础与计算机系统思维。
                  </p>
                </div>
              </section>

              <section class="resume-section">
                <h2>项目经历</h2>
                <div class="resume-entry">
                  <div class="entry-head">
                    <strong contenteditable="true" data-field="project-name">个人主页 · 学习项目</strong>
                    <span contenteditable="true" data-field="project-year">2026</span>
                  </div>
                  <p class="entry-sub" contenteditable="true" data-field="project-stack">Vue 3 / Vite / Vue Router / 原生 CSS</p>
                  <ul class="resume-list">
                    <li contenteditable="true" data-field="project-point-1">使用组合式 API 搭建多页面个人主页，并通过 hash 路由适配 GitHub Pages。</li>
                    <li contenteditable="true" data-field="project-point-2">独立完成主题切换、滚动动画、相册压缩、打卡日历与小游戏等交互。</li>
                    <li contenteditable="true" data-field="project-point-3">使用 localStorage 实现目标、相册、简历和最高分等数据的本地持久化。</li>
                  </ul>
                </div>
              </section>

              <section class="resume-section">
                <h2>校园经历与兴趣</h2>
                <div class="resume-entry">
                  <p contenteditable="true" data-field="campus-desc">
                    热爱羽毛球与阅读，保持规律运动和持续输入的习惯。
                    愿意在团队中沟通协作，也在学习独立拆解问题、查阅文档和验证结果。
                  </p>
                </div>
              </section>

              <section class="resume-section">
                <h2>自我评价</h2>
                <div class="resume-entry">
                  <p contenteditable="true" data-field="self-evaluation">
                    计算机基础仍在积累阶段，但学习主动、对新知识保持好奇。
                    习惯把大问题拆成小步骤，愿意花时间把一件事真正做明白。
                  </p>
                </div>
              </section>
            </main>

            <aside class="resume-side">
              <section class="resume-side-section">
                <h2>专业技能</h2>
                <div class="skill-item">
                  <div class="skill-label">
                    <span>C 语言</span>
                    <span>基础</span>
                  </div>
                  <div class="skill-track"><span style="width: 55%"></span></div>
                </div>
                <div class="skill-item">
                  <div class="skill-label">
                    <span>Python</span>
                    <span>基础</span>
                  </div>
                  <div class="skill-track"><span style="width: 48%"></span></div>
                </div>
                <div class="skill-item">
                  <div class="skill-label">
                    <span>HTML / CSS</span>
                    <span>入门</span>
                  </div>
                  <div class="skill-track"><span style="width: 62%"></span></div>
                </div>
                <div class="skill-item">
                  <div class="skill-label">
                    <span>MySQL</span>
                    <span>入门</span>
                  </div>
                  <div class="skill-track"><span style="width: 35%"></span></div>
                </div>
              </section>

              <section class="resume-side-section">
                <h2>学习方向</h2>
                <div class="side-tags">
                  <span>前端开发</span>
                  <span>Python</span>
                  <span>数据库</span>
                  <span>算法基础</span>
                </div>
              </section>

              <section class="resume-side-section">
                <h2>联系方式</h2>
                <ul class="contact-list">
                  <li contenteditable="true" data-field="contact-email">邮箱：dingguanghao@example.com</li>
                  <li contenteditable="true" data-field="contact-github">GitHub：github.com/dingguanghao</li>
                  <li contenteditable="true" data-field="contact-school">学校：湖南农业大学</li>
                </ul>
              </section>

              <section class="resume-side-section">
                <h2>兴趣</h2>
                <div class="side-tags">
                  <span>羽毛球</span>
                  <span>阅读</span>
                  <span>写代码</span>
                </div>
              </section>
            </aside>
          </div>

          <footer class="resume-footer" contenteditable="true" data-field="footer">
            保持好奇，持续输入 · 感谢阅读
          </footer>
        </article>
      </div>

      <p class="resume-bottom-tip no-print">
        打印时请选择 A4 纸张、边距“无”、勾选“背景图形”，即可得到完整的一页简历。
      </p>
    </div>
  </div>
</template>

<style scoped>
.resume-page {
  padding-bottom: 70px;
}

.resume-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.edit-hint {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--muted);
  font-size: 0.76rem;
}

.edit-hint svg {
  width: 16px;
  height: 16px;
  flex: 0 0 auto;
}

.save-tip {
  color: var(--accent-deep);
  font-size: 0.76rem;
}

.resume-stage {
  overflow-x: auto;
  padding: 10px 0 24px;
}

.resume-sheet {
  width: 210mm;
  min-height: 297mm;
  margin: 0 auto;
  padding: 15mm 15mm 12mm;
  border-radius: 4px;
  color: #2e332e;
  background: #fbfaf6;
  box-shadow: 0 30px 70px rgba(23, 32, 25, 0.17);
  font-family: var(--font-sans);
  font-size: 10.5pt;
  line-height: 1.65;
}

.resume-sheet [contenteditable] {
  border-radius: 3px;
  outline: none;
  transition:
    background-color 0.3s var(--ease),
    box-shadow 0.3s var(--ease);
}

.resume-sheet [contenteditable]:hover {
  background: rgba(123, 143, 120, 0.1);
  box-shadow: 0 0 0 3px rgba(123, 143, 120, 0.08);
}

.resume-sheet [contenteditable]:focus {
  background: rgba(123, 143, 120, 0.13);
  box-shadow: 0 0 0 1px rgba(123, 143, 120, 0.55);
}

.resume-head {
  display: flex;
  align-items: center;
  gap: 16px;
}

.resume-monogram {
  display: grid;
  width: 54px;
  height: 54px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 14px;
  color: #f7f5ef;
  background: #63775f;
  font-family: var(--font-serif);
  font-size: 14pt;
  letter-spacing: 0.04em;
}

.resume-identity {
  min-width: 0;
  flex: 1;
}

.resume-identity h1 {
  font-family: var(--font-serif);
  font-size: 25pt;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: 0.04em;
}

.resume-role {
  margin-top: 4px;
  color: #66745f;
  font-size: 9.5pt;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.resume-contact {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 7px;
  color: #7a8076;
  font-size: 8.2pt;
  flex-wrap: wrap;
}

.resume-contact i {
  color: #b0b5aa;
  font-style: normal;
}

.resume-head-tag {
  align-self: flex-start;
  padding: 4px 9px;
  border-radius: 999px;
  color: #6a7c64;
  background: #edf0e8;
  font-size: 6.7pt;
  font-weight: 700;
  letter-spacing: 0.12em;
  white-space: nowrap;
}

.resume-divider {
  height: 1px;
  margin: 13px 0 16px;
  background: linear-gradient(90deg, #7b8f78, #d8d5c9 60%, transparent);
}

.resume-columns {
  display: grid;
  grid-template-columns: 1.62fr 0.88fr;
  gap: 24px;
}

.resume-section {
  margin-bottom: 16px;
}

.resume-section h2,
.resume-side-section h2 {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 9px;
  color: #4c6049;
  font-family: var(--font-serif);
  font-size: 11pt;
  letter-spacing: 0.06em;
}

.resume-section h2::before,
.resume-side-section h2::before {
  width: 4px;
  height: 13px;
  border-radius: 2px;
  background: #7b8f78;
  content: "";
}

.entry-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}

.entry-head strong {
  font-size: 9.8pt;
}

.entry-head span {
  color: #8b9187;
  font-size: 8pt;
  white-space: nowrap;
}

.entry-sub {
  margin-top: 1px;
  color: #687264;
  font-size: 8.6pt;
  font-weight: 600;
}

.resume-entry > p:not(.entry-sub) {
  margin-top: 4px;
  color: #5e645b;
  font-size: 8.8pt;
  line-height: 1.7;
}

.resume-list {
  margin-top: 5px;
  padding-left: 15px;
  list-style: disc;
  color: #5e645b;
  font-size: 8.7pt;
  line-height: 1.7;
}

.resume-list li {
  margin-bottom: 2px;
  padding-left: 2px;
}

.resume-side {
  padding-left: 20px;
  border-left: 1px solid #e1ddd1;
}

.resume-side-section {
  margin-bottom: 17px;
}

.skill-item {
  margin-bottom: 8px;
}

.skill-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: #555c53;
  font-size: 8.3pt;
}

.skill-label span:last-child {
  color: #949a90;
  font-size: 7.3pt;
}

.skill-track {
  height: 3px;
  margin-top: 4px;
  overflow: hidden;
  border-radius: 999px;
  background: #e8e5dc;
}

.skill-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #84957e;
}

.side-tags {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}

.side-tags span {
  padding: 3px 7px;
  border-radius: 5px;
  color: #5f6e5b;
  background: #eef0e8;
  font-size: 7.5pt;
}

.contact-list {
  color: #5e645b;
  font-size: 8pt;
  line-height: 1.8;
  overflow-wrap: anywhere;
}

.resume-footer {
  margin-top: 5px;
  padding-top: 10px;
  border-top: 1px solid #e4e0d5;
  color: #9ba095;
  font-size: 7.4pt;
  letter-spacing: 0.08em;
  text-align: center;
}

.resume-bottom-tip {
  margin-top: 6px;
  color: var(--muted);
  font-size: 0.75rem;
  line-height: 1.7;
  text-align: center;
}

@media (max-width: 900px) {
  .resume-actions {
    align-items: flex-start;
    flex-direction: column;
    gap: 7px;
  }

  .resume-stage {
    margin-inline: -4vw;
    padding-inline: 4vw;
  }
}

/* 手机上把 A4 纸变成单栏阅读版；打印时仍使用上面的 A4 版式 */
@media screen and (max-width: 760px) {
  .resume-stage {
    margin-inline: 0;
    padding-inline: 0;
    overflow: visible;
  }

  .resume-sheet {
    width: 100%;
    min-height: 0;
    padding: 24px 20px;
    font-size: 10pt;
  }

  .resume-columns {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .resume-side {
    margin-top: 5px;
    padding-top: 15px;
    padding-left: 0;
    border-top: 1px solid #e1ddd1;
    border-left: 0;
  }

  .resume-head {
    align-items: flex-start;
  }

  .resume-head-tag {
    display: none;
  }

  .resume-identity h1 {
    font-size: 21pt;
  }

  .resume-contact {
    gap: 5px;
  }
}

@media (max-width: 640px) {
  .resume-sheet {
    padding: 20px 16px;
    font-size: 10pt;
  }

  .resume-columns {
    gap: 0;
  }
}
</style>
