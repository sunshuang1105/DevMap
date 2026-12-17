import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server = await createServer({ cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
after(() => server.close())
const load = path => server.ssrLoadModule('/src/' + path + '.ts')
const { topics, knowledgeById, searchKnowledge, topicTracks } = await load('data/knowledge/registry')
const { knowledgeMaps, mapsForTopic, moduleNodeId } = await load('data/knowledge/mapDefinitions')
const { graphRelations } = await load('data/graphRelations')
const { scenarios } = await load('data/knowledge/scenarios')
const { frontendTopics } = await load('data/knowledge/frontend')
const { dependencyOrder } = await load('engines/dependencyEngine')
const { topicLearningContext } = await load('utils/topicLearning')
const { PLANNING_GOALS, goalPriority } = await load('data/planningGoals')
const { modules } = await load('data/modules')
const { expansionTopics, clientModules, agentModules } = await load('data/knowledge/expansion')

test('知识点唯一，现有前端 ID 完整，全栈覆盖全库', t => {
  assert.equal(frontendTopics.length, 155)
  for (const topic of frontendTopics) assert.equal(knowledgeById.get(topic.id).title, topic.title)
  assert.equal(knowledgeById.size, topics.length)
  assert.equal(knowledgeMaps.fullstack.topicIds.size, topics.length)
  const names = new Set()
  for (const topic of topics) {
    const normalized = topic.title.normalize('NFKC').toLocaleLowerCase()
    assert(!names.has(normalized), '重复名称：' + topic.title)
    names.add(normalized)
    assert(topic.description.trim().length > 12 && topic.content.length >= 2 && topic.english && topic.domains.length, topic.id)
    assert(Number.isInteger(topic.estimatedMinutes) && topic.estimatedMinutes > 0 && /^P[0-3]$/.test(topic.priority), topic.id)
  }
  t.diagnostic(JSON.stringify(Object.fromEntries(Object.values(knowledgeMaps).map(map => [map.id, [map.groups.length,map.topicIds.size]]))))
})

test('地图共享实体、引用合法、学习强依赖无环', t => {
  const valid = new Set(knowledgeById.keys())
  for (const map of Object.values(knowledgeMaps)) {
    valid.add(map.rootId)
    const groups = new Set()
    function add(items) {
      for (const group of items) {
        assert(!groups.has(group.id), '重复地图分组 ' + group.id)
        groups.add(group.id)
        valid.add(moduleNodeId(group.id))
        if (group.children) add(group.children)
      }
    }
    add(map.groups)
  }
  assert.deepEqual(mapsForTopic('http').map(map => map.id),['frontend','backend','client','agent','fullstack'])
  assert.equal(topics.filter(topic => topic.title === 'HTTP').length,1)
  assert.equal(new Set(graphRelations.map(edge => edge.id)).size, graphRelations.length)
  for (const edge of graphRelations) assert(valid.has(edge.source) && valid.has(edge.target), edge.id)
  const order = dependencyOrder([...knowledgeById.keys()],knowledgeById,graphRelations,(a,b)=>a.localeCompare(b)).orderedIds
  assert.equal(order.length,topics.length)
  assert(order.indexOf('http') < order.indexOf('controller'))
  const required = dependencyOrder(['three-tier'],knowledgeById,graphRelations,(a,b)=>a.localeCompare(b)).orderedIds
  assert(!required.includes('microservices') && !required.includes('express'))
  t.diagnostic(JSON.stringify(Object.groupBy(graphRelations, edge => edge.type), (key,value) => Array.isArray(value) ? value.length : value))
})

test('原有和新增的运行流程只引用标准知识 ID，并提供领域教学提示', () => {
  assert.equal(scenarios.length,13)
  for (const scenario of scenarios) for (const step of scenario.steps) {
    assert(step.description && step.topicIds.length)
    for (const id of step.topicIds) assert(knowledgeById.has(id),scenario.id + ': ' + id)
  }
  for (const [id,expect] of [['controller',/Java 或 Spring Boot/],['mysql',/SQL 或相应数据库/],['nginx',/Linux 命令/],
    ['ai-streaming',/模型、存储和前端/],['electron-ipc',/宿主、线程或进程/],['agent-loop',/宿主校验参数与权限/]]) {
    assert.match(topicLearningContext(knowledgeById.get(id),topics,knowledgeById).prompt(),expect)
  }
  assert(searchKnowledge(knowledgeById.get('http'),'超文本传输协议'))
  assert(searchKnowledge(knowledgeById.get('java-interface'),'java interface'))
})

test('两个新增领域保留模块层级、资料与原有共享实体', () => {
  assert.equal(knowledgeMaps.client.groups.length,12)
  assert.equal(knowledgeMaps.agent.groups.length,16)
  assert.deepEqual(knowledgeMaps.fullstack.paths.get('flutter').find(path => path[0]==='domain-client'),
    ['domain-client','client-cross-platform','client-flutter'])
  for (const [map, groups] of [[knowledgeMaps.client,clientModules],[knowledgeMaps.agent,agentModules]]) {
    for (const group of groups) for (const item of group.topics) assert(map.topicIds.has(item.id),item.id)
  }
  for (const id of ['agent','rag','mcp','ai-skills','tool-calling','sqlite']) {
    assert(knowledgeMaps.agent.topicIds.has(id) && knowledgeMaps.fullstack.topicIds.has(id),id)
  }
  assert(knowledgeMaps.client.topicIds.has('sqlite'))
  assert.equal(topics.filter(topic => topic.title === '环境变量').length,1)
  assert.equal(topics.filter(topic => topic.title === 'B/S 与 C/S 架构').length,1)
  assert(expansionTopics.every(topic => topic.examples?.length))
  assert(searchKnowledge(knowledgeById.get('mcp-transports'),'Streamable HTTP'))
  assert(topicLearningContext(knowledgeById.get('tauri-capability'),topics,knowledgeById).references.some(ref => ref.url.includes('v2.tauri.app')))
  assert(topicTracks(knowledgeById.get('react-native')).includes('react-native'))
})
test('预设路线的引用完整且可以覆盖通用优先级', () => {
  const moduleIds = new Set(modules.map(item => item.id))
  for (const item of PLANNING_GOALS) {
    for (const id of item.moduleIds ?? []) assert(moduleIds.has(id),item.id + ': ' + id)
    for (const id of item.topicIds ?? []) assert(knowledgeById.has(id),item.id + ': ' + id)
  }
  assert.equal(goalPriority('ai-fullstack',knowledgeById.get('sse')),'P0')
  assert.equal(knowledgeById.get('sse').priority,'P2')
  const expressTracks = topicTracks(knowledgeById.get('express'))
  assert(expressTracks.includes('node') && !expressTracks.includes('java'))
  const nodePlan = PLANNING_GOALS.find(goal => goal.id === 'node-api')
  const targetIds = topics.filter(topic => nodePlan.moduleIds.includes(topic.moduleId)).map(topic => topic.id)
  const route = dependencyOrder(targetIds, knowledgeById, graphRelations, (a,b) => a.localeCompare(b)).orderedIds
  assert(!route.some(id => ['spring','java'].includes(knowledgeById.get(id).moduleId)), 'Node 路线不应依赖 Java 或 Spring')
})
