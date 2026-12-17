import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, rmdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'
import { compatibleFixture, shutdown } from './helpers/compatibleFixture.mjs'
const vite=await createServer({configFile:false,cacheDir:'node_modules/.vite-test',server:{middlewareMode:true,hmr:false},appType:'custom'})
after(()=>vite.close())
const {createApp}=await vite.ssrLoadModule('/server/app.ts')
const {readConfig}=await vite.ssrLoadModule('/server/ai/config.ts')
const {openRepository}=await vite.ssrLoadModule('/server/ai/repository.ts')
const {renderWorkbenchMarkdown}=await vite.ssrLoadModule('/src/utils/workbenchMarkdown.ts')
const wait = ms=>new Promise(resolve=>setTimeout(resolve,ms))

async function setup(t,env={},online=true) {
  const fake=await compatibleFixture()
  const config={...readConfig(online?{AI_BASE_URL:fake.url+'/v1',AI_API_KEY:'fixture-secret',AI_MODEL:'local-fixture',AI_PER_MINUTE:'40',...env}:{}),dbPath:':memory:'}
  const {app,repo}=createApp(config)
  const server=app.listen(0,'127.0.0.1')
  if (!server.listening) await new Promise(resolve=>server.once('listening',resolve))
  const base='http://127.0.0.1:'+server.address().port+'/api'
  t.after(async()=>{await shutdown(server);await fake.close();repo.close()})
  return {...fake,call:async(path,body,method='POST',options={})=>fetch(base+path,body===undefined?options:{
    ...options,method,headers:{'Content-Type':'application/json',...options.headers},body:JSON.stringify(body),
  })}
}
const parseEvents=async response=>(await (await response).text()).trim().split('\n').map(row=>JSON.parse(row))
const lesson = '/knowledge/html-document/lessons'
test('百炼 Qwen3.7 Plus 默认关闭思考，其他服务保留默认参数', () => {
  const env = {AI_MODEL:'qwen3.7-plus',AI_BASE_URL:'https://workspace.cn-beijing.maas.aliyuncs.com/compatible-mode/v1'}
  assert.equal(readConfig(env).thinking,false)
  assert.equal(readConfig({...env,AI_ENABLE_THINKING:'true'}).thinking,true)
  assert.equal(readConfig({...env,AI_BASE_URL:'https://example.com/v1'}).thinking,undefined)
})

test('按配置发送或省略模型输出长度参数',async t=>{
  for (const [env,expected] of [
    [{}, {max_completion_tokens:1000}],
    [{AI_TOKEN_PARAMETER:'max_tokens'}, {max_tokens:1000}],
    [{AI_TOKEN_PARAMETER:'omit'}, {}],
  ]) {
    const {call,state}=await setup(t,env)
    const events=await parseEvents(call(lesson+'/generate',{mode:'quick'}))
    assert.equal(events.at(-1).type,'done')
    const {body}=state.requests[0]
    const sent=Object.fromEntries(Object.entries(body).filter(([key])=>key==='max_tokens'||key==='max_completion_tokens'))
    assert.deepEqual(sent,expected)
  }
})

test('客户端教程和 Agent 导师请求携带独立教学指引，继续使用现有模型接口',async t=>{
  const {call,state}=await setup(t)
  const generated=await parseEvents(call('/knowledge/electron-ipc/lessons/generate',{mode:'quick'}))
  assert.equal(generated.at(-1).type,'done')
  const input=state.requests[0].body.messages.at(-1).content
  assert.match(input,/电子|Electron IPC/)
  assert.match(input,/线程或进程/)
  assert.match(input,/electronjs.org/)
  const conversation=await (await call('/ai/conversations',{topicId:'agent-loop'})).json()
  const answer=await parseEvents(call('/ai/chat',{topicId:'agent-loop',conversationId:conversation.id,mode:'quick',
    question:'模型和应用程序分别做什么？',selection:'受控工具调用'}))
  assert.equal(answer.at(-1).type,'done')
  assert(JSON.stringify(state.requests[1].body.messages).includes('宿主校验参数与权限'))
  assert(JSON.stringify(state.requests[1].body.messages).includes('受控工具调用'))
})
test('模型配置保密、流式分块、按模式缓存、去重、重生成失败与删除',async t=>{
  const {call,state}=await setup(t)
  const status=await (await call('/ai/config/status')).json()
  assert.equal(status.configured,true)
  assert(!JSON.stringify(status).includes('fixture-secret'))
  assert.equal((await call('/ai/config/status',undefined,'GET',{headers:{Origin:'https://external.example'}})).status,403)
  assert.equal((await call('/knowledge/no-topic/lessons')).status,404)
  const start=await call(lesson+'/generate',{mode:'system',stage:'overview'})
  const events=await parseEvents(start)
  const cached=events.at(-1).result
  assert(events.filter(event=>event.type==='delta').length>=2)
  assert.match(cached.content,/HTML 文档结构/)
  assert.equal(cached.inputTokens,133)
  assert.equal(state.requests[0].authorization,'Bearer fixture-secret')
  assert.match(JSON.stringify(state.requests[0].body.messages),/全局概览/)
  assert.equal((await (await call(lesson+'?mode=system')).json()).lesson.content,cached.content)
  assert.equal((await parseEvents(call(lesson+'/generate',{mode:'system'}))).at(-1).result.content,cached.content)
  assert.equal(state.requests.length,1)

  state.behavior='slow'
  const generating=await call(lesson+'/generate',{mode:'quick'})
  const duplicate=await parseEvents(call(lesson+'/generate',{mode:'quick'}))
  assert.equal(duplicate.at(-1).code,'running')
  assert.match((await parseEvents(generating)).at(-1).result.content,/HTML 文档结构/)
  assert.equal(state.requests.length,2)

  for (const [behavior,code] of [['quota','quota'],['rate','provider_rate'],['interrupted','incomplete'],['truncated','incomplete']]) {
    state.behavior=behavior
    assert.equal((await parseEvents(call(lesson+'/generate',{mode:'system',force:true}))).at(-1).code,code)
    assert.equal((await (await call(lesson)).json()).lesson.content,cached.content)
  }
  assert.equal((await call(lesson+'?mode=system',undefined,'DELETE',{method:'DELETE'})).status,204)
  assert.equal((await (await call(lesson)).json()).lesson,null)
  assert.notEqual((await (await call(lesson+'?mode=quick')).json()).lesson,null)
})

test('导师按主题隔离历史及选区，可重新回答并删除',async t=>{
  const {call,state}=await setup(t)
  const create=async topicId=>(await (await call('/ai/conversations',{topicId})).json())
  const c=await create('html-document')
  await create('closure')
  const body={topicId:'html-document',conversationId:c.id,mode:'system'}
  assert.equal((await parseEvents(call('/ai/chat',{...body,question:'为什么需要视口？',selection:'width=device-width'}))).at(-1).type,'done')
  assert.equal((await parseEvents(call('/ai/chat',{...body,question:'这与你刚才的解释有什么联系？'}))).at(-1).type,'done')
  assert(JSON.stringify(state.requests[1].body.messages).includes('为什么需要视口'))
  assert(JSON.stringify(state.requests[0].body.messages).includes('width=device-width'))
  await parseEvents(call('/ai/chat',{...body,retry:true}))
  const path='/ai/conversations/'+c.id
  const history=await (await call(path)).json()
  assert.equal(history.length,4)
  assert.equal(history[0].selection,'width=device-width')
  assert.equal((await parseEvents(call('/ai/chat',{...body,topicId:'closure',question:'错配'}))).at(-1).code,'topic_mismatch')
  assert.equal((await (await call('/ai/conversations?topicId=closure')).json()).length,1)
  assert.equal((await call(path,undefined,'DELETE',{method:'DELETE'})).status,204)
  assert.equal((await call(path)).status,404)
})

test('练习 Schema、提交前隐藏答案、本地客观判分和 AI 主观评价',async t=>{
  const {call,state}=await setup(t)
  const path='/knowledge/html-document/exercises'
  state.behavior='bad-schema'
  assert.equal((await call(path+'/generate',{type:'single'})).status,502)
  state.behavior='normal'
  const exercise=await (await call(path+'/generate',{type:'multiple'})).json()
  assert.equal(exercise.options.length,3)
  assert(!('solution' in exercise))
  assert(!('correctIds' in exercise))
  assert.deepEqual(await (await call('/exercises/'+exercise.id+'/attempts')).json(),[])
  const answer=await (await call('/exercises/'+exercise.id+'/evaluate',{answer:['b','a']})).json()
  assert.equal(answer.correct,true)
  assert.match(answer.solution,/仅在提交后/)
  assert.equal(state.requests.length,2)
  const subject=await (await call(path+'/generate',{type:'concept'})).json()
  const judged=await (await call('/exercises/'+subject.id+'/evaluate',{answer:'用自己的例子解释。'})).json()
  assert.equal(judged.correct,null)
  assert.match(judged.feedback,/反例/)
  assert.equal((await (await call('/exercises/'+subject.id+'/evaluate',{answer:'用自己的例子解释。'})).json()).id,judged.id)
  assert.equal(state.requests.length,4)
})

test('停止传播至供应商、超时、未知 Token 与次数预算',async t=>{
  const {call,state}=await setup(t,{AI_TIMEOUT_MS:'1000',AI_DAILY_CALLS:'3'})
  state.behavior='slow'
  const abort=new AbortController()
  const request=await call(lesson+'/generate',{mode:'system'},'POST',{signal:abort.signal})
  const reader=request.body.getReader()
  assert.equal((await reader.read()).done,false)
  abort.abort()
  await assert.rejects(reader.read())
  for (let i=0;i<20&&!state.cancelled;i++) await wait(20)
  assert.equal(state.cancelled,1)
  assert.equal((await (await call(lesson)).json()).lesson,null)
  state.behavior='timeout'
  assert.equal((await parseEvents(call(lesson+'/generate',{mode:'system'}))).at(-1).code,'timeout')
  state.behavior='unknown'
  assert.equal((await parseEvents(call(lesson+'/generate',{mode:'system'}))).at(-1).result.inputTokens,null)
  assert.equal((await parseEvents(call(lesson+'/generate',{mode:'quick'}))).at(-1).code,'daily_calls')
  const usage=await (await call('/ai/usage')).json()
  assert.equal(usage.summary.calls,3)
  assert.equal(usage.summary.unknown,3)
  assert(usage.summary.charged>0)
})

test('未配置诚实反馈，Markdown 阻止主动 HTML 并保留高亮代码工具',async t=>{
  const {call,state}=await setup(t,{},false)
  assert.equal((await (await call('/ai/config/status')).json()).configured,false)
  assert.equal((await parseEvents(call(lesson+'/generate',{mode:'system'}))).at(-1).code,'unconfigured')
  assert.equal(state.requests.length,0)
  const html=renderWorkbenchMarkdown('## 示例\n\n<img src=x onerror=bad()>\n\n[点击](javascript:bad())\n\n~~~js\nconst n = 1;\n~~~')
  assert(!html.includes('<img'))
  assert(!html.includes('href="javascript:'))
  assert(html.includes('hljs-keyword'))
  assert(html.includes('data-copy-code'))
})

test('关闭并重新打开 SQLite 后，讲解、对话、练习、用量和设置继续存在',async t=>{
  const folder=await mkdtemp(join(tmpdir(),'devmap-workbench-'))
  const path=join(folder,'study.sqlite')
  t.after(async()=>{
    for (const file of [path,path+'-shm',path+'-wal']) await rm(file,{force:true})
    await rmdir(folder)
  })
  let repository=openRepository(path)
  const timestamp=new Date().toISOString()
  const exercise={id:'practice-id',topicId:'closure',type:'concept',options:[],correctIds:[],
    question:'解释闭包绑定。',solution:'参考答案',explanation:'词法环境',createdAt:timestamp}
  const config=readConfig({})
  const lesson={cacheKey:'closure:system:test:3',topicId:'closure',mode:'system',content:'讲解',model:'fixture',generatedAt:timestamp,inputTokens:null,outputTokens:null}
  const conversation=repository.createConversation('closure')
  repository.saveLesson(lesson)
  repository.saveTurn(conversation,'什么是闭包？',undefined,'回答')
  repository.saveExercise(exercise)
  repository.saveAttempt(exercise.id,'学习者回答',{correct:null,solution:'参考答案',explanation:'说明',feedback:'反馈',nextStep:'下一步'})
  repository.startUsage('2026-12-02','lesson','fixture',1400)
  repository.saveSettings(config.defaults)
  repository.close()
  repository=openRepository(path)
  try {
    assert.equal(repository.lesson(lesson.cacheKey).content,lesson.content)
    assert.equal(repository.messages(conversation.id)[1].content,'回答')
    assert.deepEqual(repository.exercise(exercise.id),exercise)
    assert.equal(repository.attempts(exercise.id)[0].feedback,'反馈')
    assert.deepEqual(repository.settings(),config.defaults)
    assert.equal(repository.usage('2026-12-02')[0].status,'interrupted')
  } finally { repository.close() }
})
