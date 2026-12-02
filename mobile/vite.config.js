import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { readFileSync } from 'node:fs'

const demoFiles = new Map([
  ['index.html', 'text/html'],
  ['personal-state.js', 'application/javascript'],
])

function demoAssets() {
  const read = (name) => readFileSync(new URL(`../product/demo/${name}`, import.meta.url))

  return {
    name: 'nextstop-demo',
    configureServer(server) {
      server.middlewares.use('/demo', (req, res, next) => {
        const path = req.url.split('?')[0]
        const name = path === '/' ? 'index.html' : path.slice(1)
        if (!demoFiles.has(name)) return next()
        res.setHeader('Content-Type', `${demoFiles.get(name)}; charset=utf-8`)
        res.end(read(name))
      })
    },
    generateBundle() {
      for (const name of demoFiles.keys()) {
        this.emitFile({ type: 'asset', fileName: `demo/${name}`, source: read(name) })
      }
    },
  }
}

// 移动端自己一个端口（5174），但**不改后端**：
// 浏览器只跟 5174 说话，/api 由 dev server 代理到 8080，所以不存在跨域问题。
export default defineConfig({
  plugins: [vue(), demoAssets()],
  server: {
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: false,
      },
    },
  },
})
