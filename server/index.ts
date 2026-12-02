import { resolve } from 'node:path'
import { createApp } from './app'
import { readConfig } from './ai/config'

const config=readConfig()
const {app,repo}=createApp(config,{frontend:resolve('dist')})
const server=app.listen(config.port,'127.0.0.1',()=>{
  console.log('DevMap API http://127.0.0.1:'+config.port+' · '+(config.configured?'模型配置已读取':'模型未配置'))
})
server.on('error',error=>{
  console.error('DevMap API 无法启动：' + error.message)
  repo.close()
  process.exitCode=1
})
for (const signal of ['SIGINT','SIGTERM'] as const) process.once(signal,()=>server.close(()=>repo.close()))
