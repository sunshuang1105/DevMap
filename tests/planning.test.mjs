import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({ cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
after(() => server.close())
const load = path => server.ssrLoadModule('/src/' + path + '.ts')
const { buildRoute } = await load('engines/routeEngine')
const { scheduleRoute } = await load('engines/scheduleEngine')
const { recordReview } = await load('engines/reviewEngine')
const { dependencyOrder } = await load('engines/dependencyEngine')
const { topics } = await load('data/catalog')
const { graphRelations } = await load('data/graphRelations')
const { parseAIProposal, aiPlanningPrompt, aiPlannerProvider } = await load('services/aiPlannerService')
const { decodeStudyPlan, studyPlanRepository, STUDY_PLAN_MIGRATION_BACKUP, STUDY_PLAN_KEY } = await load('services/studyPlanRepository')
const { parseStudyImport, exportStudyData, applyStudyImport } = await load('services/studyDataTransfer')
const request = (targetIds, overrides = {}) => ({
  label: '测试', targetIds, excludedIds: [], priorities: {}, stages: ['deep'], practiceMode: 'balanced', ...overrides,
})
const settings = {
  startDate: '2026-12-02', targetDate: '2026-12-20', weekdays: [1,2,3,4,5], dailyMinutes: 80,
  overrides: {}, reviewPercent: 30, bufferPercent: 10, maxNewTopics: 2,
}

test('Vue 依赖在目标之前，多目标共享前置节点去重', () => {
  const route = buildRoute(request(['reactivity', 'watch']), topics, graphRelations)
  assert.equal(new Set(route.orderedIds).size, route.orderedIds.length)
  for (const id of ['ref','composition','proxy-reflect','vue-proxy']) {
    assert(route.orderedIds.indexOf(id) >= 0 && route.orderedIds.indexOf(id) < route.orderedIds.indexOf('reactivity'))
  }
  assert.deepEqual(buildRoute(route.request, topics, graphRelations), route)
})
test('只读取强依赖，检测环和缺失端点', () => {
  const known = new Map([['a',{title:'甲'}],['b',{title:'乙'}]])
  const edge = (source, target, type) => ({ id: source + target, source, target, type })
  assert.deepEqual(dependencyOrder(['a'], known, [edge('b','a','RELATED_TO'),edge('bad','a','NEXT_STEP')], () => 0).orderedIds, ['a'])
  assert.throws(() => dependencyOrder(['a'], known, [edge('b','a','PREREQUISITE'),edge('a','b','PREREQUISITE')], () => 0), /甲.*乙.*甲/)
  assert.throws(() => dependencyOrder(['a'], known, [edge('bad','a','PREREQUISITE')], () => 0), /bad/)
})
test('掌握状态和分阶段任务，移除强依赖显式记录', () => {
  const states = topics.map(t => t.id === 'ref' ? {...t, status:'mastered'} : t)
  const route = buildRoute(request(['ref','reactivity'], { stages: ['overview','deep','apply'], excludedIds: ['vue-proxy'] }), states, graphRelations)
  assert(!route.steps.some(s => s.topicId === 'ref' && ['learn','overview'].includes(s.type)))
  assert(route.steps.some(s => s.topicId === 'ref' && s.type === 'review'))
  assert(route.omittedPrerequisiteIds.includes('vue-proxy'))
  assert(route.steps.filter(s => s.topicId === 'reactivity' && s.type === 'learn').length > 1)
})
test('预算、休息日、顺序与时间不足', () => {
  const route = buildRoute(request(['reactivity']), topics, graphRelations)
  const plan = scheduleRoute({ route, settings: {...settings, overrides: {'2026-12-02':0}}, existing: [] })
  assert.equal(plan.unplaced.length, 0)
  assert(!plan.scheduled.some(row => row.task.date === '2026-12-02'))
  const placed = new Map(plan.scheduled.map(({task}) => [task.routeKey, task]))
  for (const step of route.steps) for (const key of step.requires) {
    const a = placed.get(key), b = placed.get(step.key)
    assert(a.date < b.date || a.date === b.date && a.order < b.order)
  }
  for (const date of new Set([...placed.values()].map(t => t.date))) {
    const tasks = [...placed.values()].filter(t => t.date === date)
    assert(tasks.reduce((a,t) => a + t.estimatedMinutes, 0) <= 72)
    assert(new Set(tasks.filter(t => t.type === 'learn').map(t => t.topicId)).size <= 2)
  }
  const short = scheduleRoute({ route, settings: {...settings, targetDate: settings.startDate}, existing: [] })
  assert(short.unplaced.length > 0 && short.gapMinutes > 0 && !short.estimatedFinish)
})
test('保留已完成和锁定任务，检测预算冲突', () => {
  const route = buildRoute(request(['variables']), topics, graphRelations)
  const task = {id:'a',planId:'p',topicId:'variables',type:'learn',date:'2026-12-02',estimatedMinutes:35,routeKey:route.steps[0].key,status:'completed'}
  const locked = {...task,id:'b',topicId:'objects',routeKey:undefined,status:'pending',locked:true,estimatedMinutes:100}
  const preview = scheduleRoute({route,settings,existing:[task,locked]})
  assert.equal(preview.added.length,0)
  assert.deepEqual(preview.kept,[task,locked])
  assert(preview.conflicts.length)
})
test('复习较早排入，活跃复习全局去重', () => {
  const route = buildRoute(request(['variables']), topics, graphRelations)
  const state = {topicId:'variables',nextReviewAt:settings.startDate,lastReviewedAt:'2026-12-01T10:00:00Z'}
  const preview = scheduleRoute({route,settings,existing:[],reviews:[state,state]})
  assert.equal(preview.scheduled.filter(row => row.task.type === 'review').length,1)
  assert.equal(preview.scheduled[0].task.type,'review')
  assert.equal(scheduleRoute({route,settings,existing:[],reviews:[state],otherPendingReviewIds:new Set(['variables'])})
    .added.filter(row => row.task.type === 'review').length,0)
})
test('反馈逐步延长间隔，遗忘缩短，同一完成事件幂等', () => {
  const input = {topicId:'reactivity',planId:'p',reviewedAt:'2026-12-02T10:00:00Z',date:'2026-12-02'}
  const a = recordReview(undefined,{...input,taskId:'a',rating:'good'})
  const b = recordReview(a,{...input,taskId:'b',rating:'easy'})
  const hard = recordReview(b,{...input,taskId:'c',rating:'hard'})
  const failed = recordReview(b,{...input,taskId:'c',rating:'again'})
  assert(b.intervalDays > a.intervalDays)
  assert(hard.intervalDays < b.intervalDays && failed.intervalDays < b.intervalDays)
  assert.equal(failed.nextReviewAt,'2026-12-03')
  assert.equal(failed.lapses,1)
  assert.equal(recordReview(failed,{...input,taskId:'c',rating:'again'}),failed)
  assert.equal(recordReview(undefined,{...input,taskId:'same-day',rating:'again'},
    {again:[0],hard:[1],good:[2],easy:[3]}).nextReviewAt,input.date)
})
test('单项时长可覆盖，批量延期后任务排在原日期之后', () => {
  const route = buildRoute(request(['variables'], {minutesByStep:{'variables:deep:1':20}}),topics,graphRelations)
  const item = {id:'t',planId:'p',topicId:'variables',type:'learn',routeKey:'variables:deep:1',
    date:'2026-12-04',status:'pending',estimatedMinutes:30}
  const preview = scheduleRoute({route,settings,existing:[item],blockedDate:item.date})
  assert.equal(preview.changed[0].taskId,item.id)
  assert(preview.changed[0].task.date>item.date)
  assert.equal(preview.changed[0].task.estimatedMinutes,20)
})

test('AI JSON 只接受目录 ID 与预算建议，提示不包含笔记', () => {
  const valid = {summary:'复盘',reasoning:'先学基础',recommendedTopicIds:['ref','ref'],suggestedPriorityChanges:[],warnings:[]}
  const known = new Set(topics.map(topic => topic.id))
  assert.deepEqual(parseAIProposal(JSON.stringify(valid), known).recommendedTopicIds,['ref'])
  assert.throws(() => parseAIProposal(JSON.stringify({...valid,recommendedTopicIds:['unknown']}),known), /未知/)
  assert.throws(() => parseAIProposal(JSON.stringify({...valid,date:'2026-12-02'}),known), /日期/)
  assert.throws(() => parseAIProposal(JSON.stringify({...valid,suggestedStudyDays:[0]}),known), /时间或学习日/)
  assert.equal(aiPlannerProvider,null)
  assert(!aiPlanningPrompt({tasks:[{topicId:'ref',status:'pending'}],reviews:[],topics:topics.map(topic => ({...topic,notes:'秘密备注'})),request:'复习 Vue'}).includes('秘密备注'))
})
test('V1 数据迁移前备份，导入验证并保留学习笔记', async () => {
  const storage = new Map()
  globalThis.localStorage = {getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)}
  try {
    const plan = {id:'p',name:'旧计划',goal:'custom',status:'active',startDate:'2026-12-02',targetDate:'2026-12-10',dailyMinutes:40,daysPerWeek:5,topicIds:['ref'],moduleIds:['vue']}
    const task = {id:'t',planId:'p',topicId:'ref',date:'2026-12-02',estimatedMinutes:20,type:'learn',status:'completed',completedAt:'2026-12-02T09:00:00Z',feedback:'explain'}
    const raw = JSON.stringify({version:1,revision:7,data:{plans:[plan],tasks:[task]}})
    localStorage.setItem(STUDY_PLAN_KEY, raw)
    localStorage.setItem('devmap.learning.v1', JSON.stringify({topics:{ref:{status:'mastered',notes:'旧学习笔记'}},activity:[]}))
    const old = await studyPlanRepository.load()
    assert.equal(old.version,1)
    await studyPlanRepository.save(old.data,old.revision)
    assert.equal(localStorage.getItem(STUDY_PLAN_MIGRATION_BACKUP),raw)
    const saved = decodeStudyPlan(localStorage.getItem(STUDY_PLAN_KEY))
    assert.equal(saved.version,2)
    assert.equal(saved.data.tasks[0].feedback,'explain')
    const exported = exportStudyData()
    assert.equal(parseStudyImport(exported).learning.topics.ref.notes, '旧学习笔记')
    const broken = JSON.parse(exported)
    broken.studyPlan.data.tasks[0].topicId = 'missing'
    assert.throws(() => applyStudyImport(JSON.stringify(broken)), /无效/)
    assert.equal(exportStudyData(), exported)
    applyStudyImport(exported)
    assert.equal(parseStudyImport(exportStudyData()).learning.topics.ref.status, 'mastered')
    assert.match(localStorage.getItem('devmap.learning.backup.before-import'), /旧学习笔记/)
  } finally {
    delete globalThis.localStorage
  }
})
test('全目录路线和一年排期性能试算', t => {
  const started = performance.now()
  const route = buildRoute(request(topics.map(topic => topic.id), {stages:['overview','deep','apply']}),topics,graphRelations)
  const result = scheduleRoute({route,settings:{...settings,targetDate:'2027-12-02',dailyMinutes:360,maxNewTopics:8},existing:[]})
  assert.equal(route.orderedIds.length,topics.length)
  assert.equal(result.unplaced.length,0)
  t.diagnostic(route.steps.length + ' tasks in ' + (performance.now() - started).toFixed(1) + ' ms')
})
