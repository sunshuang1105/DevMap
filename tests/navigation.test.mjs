import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server = await createServer({ cacheDir:'node_modules/.vite-test', server:{middlewareMode:true,hmr:false}, appType:'custom' })
after(()=>server.close())
const load = path=>server.ssrLoadModule('/src/' + path + '.ts')
const { knowledgeById } = await load('data/knowledge/registry')
const { graphRelations } = await load('data/graphRelations')
const { configuredRoute, navigationRoutes } = await load('data/learningRoutes')
const { prepareNavigation, recommendNavigation } = await load('engines/navigationEngine')
const { focusNeighborhood } = await load('engines/focusGraph')

const date = '2026-12-02'
const makeTopic = (id,prerequisites=[],minutes=20)=>({ id,title:id,moduleId:'js',priority:'P0',status:'todo',prerequisites,estimatedMinutes:minutes })
const stage = (id,ids,overview=false)=>({id,title:'阶段 '+id,goal:'',criteria:'',ids,overview})
function fixture(data = {}) {
  const topics = new Map(['a','b','c','x'].map(id=>[id,makeTopic(id, id === 'c' ? ['b'] : id === 'b' ? ['a'] : [])]))
  const route = prepareNavigation({id:'custom',label:'测试',stages:[stage('0',['c'],true),stage('1',['c'])]},topics,[])
  const record = (topicId,round,rating='good')=>({topicId,round,rating,at:date+'T10:00:00Z'})
  const simulate = (change={})=>recommendNavigation({route,topics,tasks:[],reviews:[],records:[],round:'deep',today:date,availableMinutes:60,...data,...change})
  return { topics, route, record, simulate }
}

test('学习目标引用真实知识，阶段内去重且 Java 与 Node 分支可独立学习',()=>{
  for (const item of navigationRoutes) for (const branch of ['java','node']) {
    const route = configuredRoute(item.id,branch,['http','ref'])
    const result = prepareNavigation(route,knowledgeById,graphRelations)
    assert.equal(result.error,'',item.id + ' / ' + branch)
    const ids = result.stages.filter(item=>!item.overview).flatMap(item=>item.ids)
    assert.equal(new Set(ids).size,ids.length)
    const ranks = new Map(ids.map((id,i)=>[id,i]))
    for (const id of ids) for (const parent of result.parents.get(id) ?? []) assert(ranks.get(parent) < ranks.get(id), parent+' → '+id)
    if (item.id === 'node-api' || branch === 'node' && ['fullstack-intro','ai-fullstack'].includes(item.id)) {
      assert(!result.scope.has('spring-boot'), item.id)
      assert(result.scope.has('node-http'), item.id)
    }
  }
  const front = prepareNavigation(configuredRoute('recruitment','java',[]),knowledgeById,graphRelations)
  assert.equal(front.stages.filter(item=>!item.parallel).length,9)
  assert(front.stages.some(item=>item.parallel && item.ids.includes('time-complexity')))
  assert.equal(front.priority('closure'),'P0')
  assert.equal(prepareNavigation(configuredRoute('node-api','node',[]),knowledgeById,graphRelations).priority('closure'),'P3')
})

test('客户端平台分支以及 Agent 专项各自生成计划顺序，不带入无关框架',()=>{
  const mobile = ['client-android','client-ios','client-react-native','client-flutter']
  const families = ['client-android','client-ios','client-react-native','client-flutter','client-tauri']
  for (const id of mobile) {
    const route = configuredRoute(id,'java',[])
    const result = prepareNavigation(route,knowledgeById,graphRelations)
    assert(result.assigned.size && route.project)
    assert([...result.assigned.keys()].some(key => knowledgeById.get(key).moduleId === id),id)
    assert(![...result.assigned.keys()].some(key => families.filter(family => family!==id).includes(knowledgeById.get(key).moduleId)),id)
  }
  for (const id of ['agent-from-chat','agent-coding','agent-personal']) {
    const route = configuredRoute(id,'java',[])
    const result = prepareNavigation(route, knowledgeById, graphRelations)
    assert(result.scope.has('agent-loop') && !result.scope.has('langgraph'), id)
    assert(result.assigned.size > 10 && route.project, id)
  }
})

test('概览独立计数，必要的间接前置优先推荐，之后推进下一步',()=>{
  const { topics,record,simulate } = fixture()
  const first = simulate()
  assert.equal(first.availableNew[0].round,'overview')
  assert.equal(first.availableNew[0].id,'c')
  const overview = [record('c','overview')]
  const afterOverview = simulate({records:overview})
  assert.equal(afterOverview.stage.id,'1')
  assert.equal(afterOverview.availableNew[0].id,'a')
  assert.match(afterOverview.availableNew[0].reason,/补齐/)
  assert.equal(topics.get('c').status,'todo')
  topics.get('a').status='mastered'
  assert.equal(simulate({records:overview}).availableNew[0].id,'b')
  const deepFinished = simulate({records:[...overview,record('b','deep'),record('c','deep')]})
  assert.equal(deepFinished.stage,undefined)
  assert.equal(simulate({records:[...overview,record('b','deep'),record('c','deep')],round:'apply'}).availableNew[0].round,'apply')
})

test('到期复习和较差反馈先占用预算，之后至多建议一个核心新任务',()=>{
  const { record,simulate } = fixture()
  const changes = {availableMinutes:35, records:[record('c','overview'),record('b','deep','again')],
    reviews:[{topicId:'c',nextReviewAt:date,lastRating:'good',lastReviewedAt:'2026-11-01'}]}
  const result = simulate(changes)
  assert.deepEqual(result.picks.map(item=>item.id),['c','b'])
  assert.equal(result.availableNew.length,0)
  assert.equal(result.state.get('b'),'reinforcement')
  assert(result.picks.reduce((sum,item)=>sum+item.minutes,0)<=35)
  assert.equal(simulate({...changes,availableMinutes:60}).availableNew[0].id,'a')
})

test('进行中计划优先，保留锁定任务、预算及未来安排，并反馈已完成任务',()=>{
  const { simulate } = fixture()
  const plan = {id:'p',name:'已排计划',status:'active',topicIds:['b','c']}
  const today = {id:'in',planId:'p',topicId:'b',type:'learn',status:'inProgress',estimatedMinutes:25,date,locked:true}
  const later = {id:'future',planId:'p',topicId:'c',type:'learn',status:'pending',estimatedMinutes:20,date:'2026-12-03'}
  const result = simulate({plan,tasks:[today,later],availableMinutes:30})
  assert.equal(result.picks[0].task.id,'in')
  assert(result.markedToday.has('b'))
  assert(result.openToday.has('b'))
  assert.match(result.picks[0].reason,/前置/)
  assert.equal(today.locked,true)
  const afterTask = simulate({plan,tasks:[{...today,status:'completed',feedback:'unclear'},later],availableMinutes:40})
  assert.equal(afterTask.budget,15)
  assert.equal(afterTask.picks[0].id,'b')
  assert.equal(afterTask.picks[0].kind,'review')
  assert(!afterTask.availableNew.some(item=>item.id==='c'))
})

test('诊断缺失引用和依赖环，专注视图可切换直接与间接前置',()=>{
  const { topics,simulate } = fixture()
  topics.get('a').prerequisites=['b']
  const input = {id:'custom',label:'测试',stages:[stage('1',['c'])]}
  const cycle = prepareNavigation(input,topics,[])
  assert.match(cycle.error,/循环/)
  assert.equal(simulate({route:cycle}).availableNew.length,0)
  topics.get('a').prerequisites=['lost']
  assert.match(prepareNavigation(input,topics,[]).error,/lost/)
  const full = focusNeighborhood('copy',2,knowledgeById,graphRelations,[])
  const direct = focusNeighborhood('copy',1,knowledgeById,graphRelations,[])
  assert(full.direct.some(item=>item.topic.id==='objects'))
  assert(full.indirect.length>0)
  assert.equal(direct.indirect.length,0)
  assert.equal(new Set([...full.direct,...full.indirect,...full.next,...full.related].map(item=>item.topic.id)).size,
    full.direct.length+full.indirect.length+full.next.length+full.related.length)
})
