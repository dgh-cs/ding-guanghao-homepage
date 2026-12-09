import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './style.css'

// 读取上次选择的主题；没有记录时跟随系统设置
const savedTheme = localStorage.getItem('ding-theme')
const isDark = savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)
document.documentElement.dataset.theme = isDark ? 'dark' : 'light'

createApp(App).use(router).mount('#app')
