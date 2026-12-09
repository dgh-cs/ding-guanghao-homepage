import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// GitHub Pages 项目页地址为 https://用户名.github.io/ding-guanghao-homepage/
// 因此 base 写成仓库名对应的子路径，打包后的 JS/CSS 才能正确加载。
export default defineConfig({
  base: '/ding-guanghao-homepage/',
  plugins: [vue()]
})
