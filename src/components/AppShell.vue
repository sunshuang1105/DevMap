<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Activity, Bot, BookOpen, CalendarDays, ChartNoAxesColumnIncreasing, ChevronRight, CodeXml, Database, GitBranch, LayoutDashboard, Map, Menu, MonitorSmartphone, Network, Sparkles, X } from 'lucide-vue-next'
import { useLearning } from '../stores/learning'
import { graphFullscreenTarget } from '../composables/useGraphFullscreen'
import ThemeToggle from './ThemeToggle.vue'

const route = useRoute()
const store = useLearning()
const menu = ref(false)
const links = [
  { name: 'overview', title: '首页概览', icon: LayoutDashboard },
  { name: 'map', title: '前端知识图谱', icon: Map },
  { name: 'backend-map', title: '后端知识图谱', icon: Database },
  { name: 'client-map', title: '客户端开发知识图谱', icon: MonitorSmartphone },
  { name: 'agent-map', title: 'Agent 开发知识图谱', icon: Bot },
  { name: 'fullstack-map', title: '全栈知识图谱', icon: Network },
  { name: 'system-flow', title: '系统运行流程', icon: GitBranch },
  { name: 'topics', title: '知识清单', icon: BookOpen },
  { name: 'study-plan', title: '学习计划', icon: CalendarDays },
  { name: 'progress', title: '学习进度', icon: ChartNoAxesColumnIncreasing },
  { name: 'activity', title: '学习记录', icon: Activity },
  { name: 'ai-settings', title: 'AI 用量与设置', icon: Sparkles },
] as const
watch(() => route.path, () => { menu.value = false })
</script>

<template>
  <div class="app-shell" @keydown.escape="menu = false">
    <button v-if="menu" class="mobile-overlay" aria-label="关闭导航" @click="menu = false"></button>
    <aside class="sidebar" :class="{ 'is-open': menu }">
      <RouterLink :to="{ name: 'map' }" class="brand" @click="menu = false">
        <span class="brand-icon"><CodeXml :size="22" :stroke-width="2.4" /></span>
        <span><strong>DevMap<span>.</span></strong><small>全栈技术知识地图</small></span>
      </RouterLink>
      <nav aria-label="主导航">
        <div class="nav-label">学习空间</div>
        <RouterLink v-for="link in links" :key="link.name" :to="{ name: link.name }" class="nav-link" @click="menu = false">
          <component :is="link.icon" :size="18" :stroke-width="1.8" />
          <span>{{ link.title }}</span>
          <span v-if="route.name === link.name" class="nav-marker"></span>
        </RouterLink>
      </nav>
      <div class="sidebar-progress">
        <div class="sidebar-progress-title"><span><ChartNoAxesColumnIncreasing :size="16" />整体学习进度</span><strong>{{ store.stats.completion }}%</strong></div>
        <progress :value="store.stats.completion" max="100" aria-label="整体学习进度"></progress>
        <small>{{ store.stats.counts.mastered }} / {{ store.stats.total }} 个知识点已掌握</small>
      </div>
    </aside>
    <div class="app-main">
      <header class="topbar">
        <button class="icon-button menu-toggle" :aria-label="menu ? '关闭导航' : '打开导航'" :aria-expanded="menu" @click="menu = !menu">
          <X v-if="menu" :size="20" /><Menu v-else :size="20" />
        </button>
        <div class="breadcrumbs"><span>学习空间</span><ChevronRight :size="14" /><strong>{{ route.meta.title }}</strong></div>
        <span class="local-mode"><span></span>本地学习空间</span>
        <ThemeToggle v-if="!graphFullscreenTarget" />
      </header>
      <main class="page-content"><slot /></main>
    </div>
  </div>
</template>
