import { defineConfig } from 'vite'

export default defineConfig({
  // Relative asset paths work on both /DUMBAI/ and a custom domain root.
  base: './',
  devtools: {
    apply: 'serve',
  },
})
