import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import process from 'node:process'

export default defineConfig(({mode})=>{
  const local = loadEnv(mode,process.cwd(),'DEVMAP_')
  const proxy = { '/api': {target:'http://127.0.0.1:' + (local.DEVMAP_API_PORT || '8787'), changeOrigin:false} }
  return { plugins:[vue()], base:'./', server:{proxy}, preview:{proxy},
    build:{rollupOptions:{output:{manualChunks(id) {
      if (id.includes('/src/data/knowledge/client/') || id.includes('/src/data/knowledge/ai/')) return 'domain-knowledge'
    }}}} }
})
