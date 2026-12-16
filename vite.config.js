import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Pages serves this project from /DUMBAI/.
  base: '/DUMBAI/',
  devtools: {
    apply: 'serve',
  },
})
