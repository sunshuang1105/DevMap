import { z } from 'zod'
import { EXERCISE_TYPES, MODES, type ExerciseType, type TeachingMode } from '../../src/types/aiLearning'

export const ModeSchema = z.enum(Object.keys(MODES) as [TeachingMode, ...TeachingMode[]])
export const ExerciseTypeSchema = z.enum(Object.keys(EXERCISE_TYPES) as [ExerciseType, ...ExerciseType[]])
export const StageSchema = z.enum(['overview','deep','apply']).optional()
export const IdSchema = z.string().regex(/^[a-zA-Z0-9_-]{1,96}$/)
const bounded = (max:number)=>z.string().trim().min(1).max(max)
export const AiSettingsSchema = z.object({maxOutput:z.number().int().min(128).max(16000),dailyCalls:z.number().int().min(1).max(1000),
  dailyTokens:z.number().int().min(128).max(2000000),autoGenerate:z.boolean(),allowDeep:z.boolean()}).strict()
export const ChatSchema = z.object({topicId:IdSchema,conversationId:IdSchema,mode:ModeSchema,stage:StageSchema,
  status:z.enum(['todo','learning','understood','mastered']).optional(),question:bounded(4000).optional(),selection:bounded(2500).optional(),
  retry:z.boolean().default(false)}).strict()
export const ExerciseDraftSchema = z.object({type:ExerciseTypeSchema,question:bounded(7000),
  options:z.array(z.object({id:bounded(40),text:bounded(700)})).max(5),
  correctIds:z.array(bounded(40)).max(5),solution:bounded(5500),explanation:bounded(6000)}).superRefine((data,ctx)=>{
  const ids=new Set(data.options.map(option=>option.id))
  const correct=new Set(data.correctIds)
  const valid = data.type==='single'||data.type==='multiple' ? data.options.length>=3 && ids.size===data.options.length &&
    correct.size===data.correctIds.length && [...correct].every(id=>ids.has(id)) &&
    (data.type==='single' ? correct.size===1 : correct.size>=2 && correct.size<ids.size)
    : !data.options.length && !correct.size
  if (!valid) ctx.addIssue({code:'custom',message:'Invalid exercise options or correct IDs'})
})
export const AnswerSchema = z.union([bounded(6000),z.array(bounded(40)).min(1).max(5)])
export const FeedbackSchema = z.object({feedback:bounded(3500),nextStep:bounded(1800)})
