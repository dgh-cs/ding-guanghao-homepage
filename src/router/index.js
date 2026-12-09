import { createRouter, createWebHashHistory } from 'vue-router'

import Home from '../views/Home.vue'
import About from '../views/About.vue'
import Skill from '../views/Skill.vue'
import Development from '../views/Development.vue'
import Gallery from '../views/Gallery.vue'
import Resume from '../views/Resume.vue'
import CheckIn from '../views/CheckIn.vue'
import Game from '../views/Game.vue'
import Contact from '../views/Contact.vue'

const routes = [
  { path: '/', redirect: '/home' },
  { path: '/home', component: Home, meta: { title: '主页' } },
  { path: '/about', component: About, meta: { title: '关于我' } },
  { path: '/skill', component: Skill, meta: { title: '技能学习' } },
  { path: '/development', component: Development, meta: { title: '个人发展' } },
  { path: '/gallery', component: Gallery, meta: { title: '相册' } },
  { path: '/resume', component: Resume, meta: { title: '简历' } },
  { path: '/checkin', component: CheckIn, meta: { title: '打卡' } },
  { path: '/game', component: Game, meta: { title: '放松小游戏' } },
  { path: '/contact', component: Contact, meta: { title: '联系方式' } },
  { path: '/:pathMatch(.*)*', redirect: '/home' }
]

// hash 模式不需要服务器重写规则，直接上传到 GitHub Pages 就能使用
const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.afterEach((to) => {
  document.title = `${to.meta.title || '个人主页'} · 丁广浩`
})

export default router
