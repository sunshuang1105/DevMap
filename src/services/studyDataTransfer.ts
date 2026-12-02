import { topics } from '../data/catalog'
import { STATUS } from '../types/knowledge'
import { STUDY_PLAN_KEY, STUDY_PLAN_MIGRATION_BACKUP, STUDY_PLAN_VERSION, decodeStudyPlan } from './studyPlanRepository'
import { keyOf, object, timestamp } from './planningValidation'

const LEARNING_KEY = 'devmap.learning.v1'
const BACKUP_KEY = 'devmap.learning.backup.before-import'
const ids = new Set(topics.map(topic => topic.id))
const FORMAT = 'devmap-learning-data'
function read(key: string): unknown {
  const raw = localStorage.getItem(key)
  return raw ? JSON.parse(raw) : null
}
export function exportStudyData(migration = false) {
  return JSON.stringify({ format: FORMAT, version: 1,
    studyPlan: read(migration ? STUDY_PLAN_MIGRATION_BACKUP : STUDY_PLAN_KEY), learning: read(LEARNING_KEY),
  }, null, 2)
}
export function hasMigrationBackup() {
  try { return localStorage.getItem(STUDY_PLAN_MIGRATION_BACKUP) !== null } catch { return false }
}
export function hasImportBackup() {
  try { return localStorage.getItem(BACKUP_KEY) !== null } catch { return false }
}
export function exportImportBackup() {
  const backup = read(BACKUP_KEY)
  if (!object(backup)) throw new Error('没有可导出的导入前备份。')
  return JSON.stringify({ format: FORMAT, version: 1,
    studyPlan: typeof backup.previousPlan === 'string' ? JSON.parse(backup.previousPlan) : null,
    learning: typeof backup.previousLearning === 'string' ? JSON.parse(backup.previousLearning) : null,
  }, null, 2)
}

export function parseStudyImport(raw: string) {
  let input: unknown
  try { input = JSON.parse(raw) } catch { throw new Error('文件不是有效的 JSON。') }
  if (!object(input) || input.format !== FORMAT || input.version !== 1 ||
    !Object.hasOwn(input, 'studyPlan') || !Object.hasOwn(input, 'learning')) throw new Error('文件格式或版本不受支持。')
  const decoded = decodeStudyPlan(input.studyPlan === null ? null : JSON.stringify(input.studyPlan))
  if (decoded.repaired) throw new Error('文件中存在无效计划、任务或知识点引用，导入已停止。')
  const learning = input.learning
  if (learning !== null) {
    if (!object(learning) || !object(learning.topics) || !Array.isArray(learning.activity)) throw new Error('掌握状态与笔记的格式无效。')
    for (const [id, entry] of Object.entries(learning.topics)) {
      if (!ids.has(id) || !object(entry) || !keyOf(STATUS, entry.status) || typeof entry.notes !== 'string') {
        throw new Error('掌握状态或笔记中存在无效知识点。')
      }
    }
    for (const item of learning.activity) {
      if (!object(item) || typeof item.id !== 'string' || typeof item.topicId !== 'string' || !ids.has(item.topicId) ||
        !timestamp(item.at) || (item.kind !== 'note' && !(item.kind === 'status' && keyOf(STATUS, item.status)))) {
        throw new Error('学习动态中存在无效的记录。')
      }
    }
  }
  return { decoded, learning }
}

function write(key: string, value: string | null) {
  if (value === null) localStorage.removeItem(key)
  else localStorage.setItem(key, value)
}
export function applyStudyImport(raw: string) {
  const { decoded, learning } = parseStudyImport(raw)
  const previousPlan = localStorage.getItem(STUDY_PLAN_KEY)
  const previousLearning = localStorage.getItem(LEARNING_KEY)
  const currentRevision = (() => { try { return decodeStudyPlan(previousPlan).revision } catch { return 0 } })()
  localStorage.setItem(BACKUP_KEY, JSON.stringify({ previousPlan, previousLearning }))
  if (previousPlan !== null && !hasMigrationBackup()) {
    try {
      if (decodeStudyPlan(previousPlan).version < STUDY_PLAN_VERSION) localStorage.setItem(STUDY_PLAN_MIGRATION_BACKUP, previousPlan)
    } catch { /* The raw data is already backed up above. */ }
  }
  try {
    write(STUDY_PLAN_KEY, JSON.stringify({ version: STUDY_PLAN_VERSION, revision: currentRevision + 1, data: decoded.data }))
    write(LEARNING_KEY, learning === null ? null : JSON.stringify(learning))
  } catch {
    try {
      write(STUDY_PLAN_KEY, previousPlan)
      write(LEARNING_KEY, previousLearning)
    } catch { throw new Error('导入写入失败，无法自动恢复，请导出导入前备份。') }
    throw new Error('导入写入失败，原数据已保留。')
  }
}
