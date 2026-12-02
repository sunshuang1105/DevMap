<script setup lang="ts">
import { ref } from 'vue'
import { Download, Upload } from 'lucide-vue-next'
import { applyStudyImport, exportImportBackup, exportStudyData, hasImportBackup, hasMigrationBackup, parseStudyImport } from '../../services/studyDataTransfer'
import StudyDialog from './StudyDialog.vue'

const file = ref<HTMLInputElement>()
const error = ref('')
const pending = ref<{ raw: string; plans: number; tasks: number }>()
function download(kind: 'current' | 'migration' | 'import' = 'current') {
  error.value = ''
  try {
    const payload = kind === 'import' ? exportImportBackup() : exportStudyData(kind === 'migration')
    const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = kind === 'migration' ? 'devmap-学习数据-v1备份.json' :
      kind === 'import' ? 'devmap-学习数据-导入前备份.json' : 'devmap-学习数据.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch { error.value = '无法导出学习数据，请检查浏览器权限和存储。' }
}
async function select(event: Event) {
  const input = event.target as HTMLInputElement
  const selected = input.files?.[0]
  input.value = ''
  pending.value = undefined
  error.value = ''
  if (!selected) return
  try {
    const raw = await selected.text()
    const { decoded } = parseStudyImport(raw)
    pending.value = { raw, plans: decoded.data.plans.length, tasks: decoded.data.tasks.length }
  } catch (cause) { error.value = cause instanceof Error ? cause.message : '读取文件失败。' }
}
function restore() {
  if (!pending.value) return
  try { applyStudyImport(pending.value.raw); window.location.reload() }
  catch (cause) { error.value = cause instanceof Error ? cause.message : '导入失败。' }
}
</script>

<template>
  <section class="panel" aria-labelledby="study-data-title">
    <div class="study-section-head"><div><h2 id="study-data-title">学习数据</h2><p>导出或恢复本浏览器中的学习计划、反馈、掌握状态和笔记。</p></div></div>
    <div class="study-plan-actions">
      <button class="study-button" @click="download()"><Download :size="16" />导出学习数据</button>
      <button v-if="hasMigrationBackup()" class="study-button" @click="download('migration')">导出 V1 计划备份</button>
      <button v-if="hasImportBackup()" class="study-button" @click="download('import')">导出导入前备份</button>
      <button class="study-button" @click="file?.click()"><Upload :size="16" />导入学习数据</button>
      <input ref="file" hidden type="file" accept=".json,application/json" aria-label="学习数据文件" @change="select">
    </div>
    <p v-if="error && !pending" class="study-error" role="alert">{{ error }}</p>
    <StudyDialog v-if="pending" title="恢复学习数据" @close="pending = undefined">
      <p>文件包含 {{ pending.plans }} 个计划、{{ pending.tasks }} 项任务。确认后会替换本地学习数据，浏览器会先保留当前数据备份。</p>
      <p v-if="error" class="study-error" role="alert">{{ error }}</p>
      <footer class="study-form-actions"><button class="study-button" @click="pending = undefined">取消</button>
      <button class="primary-button" @click="restore">确认恢复</button></footer>
    </StudyDialog>
  </section>
</template>
