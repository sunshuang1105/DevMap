import { createRouter, createWebHashHistory } from 'vue-router'
import MapView from '../views/MapView.vue'
import { MAP_LABELS, MAP_ROUTES } from '../data/knowledge/mapDefinitions'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/map' },
    { path: '/map', name: 'map', component: MapView, meta: { title: '前端知识图谱' } },
    { path: '/backend-map', name: 'backend-map', component: MapView, meta: { title: '后端知识图谱', mapId: 'backend' } },
    { path: '/client-map', name: MAP_ROUTES.client, component: MapView, meta: { title: MAP_LABELS.client, mapId: 'client' } },
    { path: '/agent-map', name: MAP_ROUTES.agent, component: MapView, meta: { title: MAP_LABELS.agent, mapId: 'agent' } },
    { path: '/fullstack-map', name: 'fullstack-map', component: MapView, meta: { title: '全栈知识图谱', mapId: 'fullstack' } },
    { path: '/system-flow', name: 'system-flow', component: () => import('../views/SystemFlowView.vue'), meta: { title: '系统运行流程' } },
    { path: '/overview', name: 'overview', component: () => import('../views/OverviewView.vue'), meta: { title: '首页概览' } },
    { path: '/topics', name: 'topics', component: () => import('../views/TopicsView.vue'), meta: { title: '知识清单' } },
    { path: '/study-plan', name: 'study-plan', component: () => import('../views/StudyPlanView.vue'), meta: { title: '学习计划' } },
    { path: '/ai-settings', name: 'ai-settings', component: () => import('../views/AISettingsView.vue'), meta: { title: 'AI 用量与设置' } },
    { path: '/progress', name: 'progress', component: () => import('../views/ProgressView.vue'), meta: { title: '学习进度' } },
    { path: '/activity', name: 'activity', component: () => import('../views/ActivityView.vue'), meta: { title: '学习记录' } },
    { path: '/:pathMatch(.*)*', redirect: '/map' },
  ],
  scrollBehavior: (to, from) => to.path === from.path ? false : { top: 0 },
})
