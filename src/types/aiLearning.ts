export const MODES = { quick:'快速概览', system:'系统讲解', deep:'深度学习', interview:'面试专项' } as const
export type TeachingMode = keyof typeof MODES
export const EXERCISE_TYPES = { concept:'概念理解', single:'单选题', multiple:'多选题', output:'代码输出推导', fill:'代码填空', code:'手写代码', project:'实际应用', interview:'面试问答' } as const
export type ExerciseType = keyof typeof EXERCISE_TYPES
export interface Lesson { topicId:string; mode:TeachingMode; content:string; model:string; generatedAt:string; inputTokens:number|null; outputTokens:number|null }
export interface Conversation { id:string; topicId:string; title:string; updatedAt:string }
export interface ChatMessage { id:string; role:'user'|'assistant'; content:string; selection?:string; createdAt:string }
export interface Exercise { id:string; topicId:string; type:ExerciseType; question:string; options:{ id:string; text:string }[]; createdAt:string }
export type ExerciseAnswer = string | string[]
export interface Attempt { id:string; answer:ExerciseAnswer; correct:boolean|null; solution:string; explanation:string; feedback:string; nextStep:string; createdAt:string }
export interface AISettings { maxOutput:number; dailyCalls:number; dailyTokens:number; autoGenerate:boolean; allowDeep:boolean }
export interface AIStatus { configured:boolean; model:string|null; streaming:boolean; settings:AISettings; maxOutput:number }
export interface AIUsage { id:string; task:string; model:string; startedAt:string; status:string; inputTokens:number|null; outputTokens:number|null }
export type StreamEvent<T> = { type:'delta'; text:string } | {type:'done'; result:T} | {type:'error'; code:string; message:string}
