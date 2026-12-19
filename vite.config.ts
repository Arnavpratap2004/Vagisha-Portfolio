import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  server: {
    host: '127.0.0.1',
    watch: {
      ignored: ['**/design/**', '**/verification/**', '**/dist-portfolio/**'],
      // Editors can briefly truncate a file while saving. Don't cache an incomplete CSS read.
      awaitWriteFinish: { stabilityThreshold: 200, pollInterval: 25 },
    },
  },
  preview: { host: '127.0.0.1' },
})
