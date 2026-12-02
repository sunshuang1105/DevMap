import type { Rating, ReviewState } from '../types/planning'
import { addDays } from '../utils/studyDates'

export type ReviewIntervals = Record<Rating, readonly number[]>
export const REVIEW_INTERVALS: ReviewIntervals = {
  again: [1], hard: [1, 2, 4, 8], good: [1, 3, 7, 14], easy: [3, 7, 14, 30],
}
export function recordReview(previous: ReviewState | undefined, input: {
  taskId: string; topicId: string; planId: string; rating: Rating; reviewedAt: string; date: string
}, intervals: ReviewIntervals = REVIEW_INTERVALS): ReviewState {
  if (previous?.reviewHistory.some(item => item.taskId === input.taskId)) return previous
  const { rating } = input
  const sequence = intervals[rating]
  const successes = previous?.repetitions ?? 0
  const step = rating === 'again' ? 0 : rating === 'hard' ? Math.max(0, successes - 2) : successes
  const desired = Math.max(0, sequence[Math.min(step, sequence.length - 1)] ?? 1)
  const intervalDays = rating === 'hard' && previous
    ? Math.min(desired, Math.max(1, Math.floor(previous.intervalDays / 2))) : desired
  return {
    topicId: input.topicId, planId: input.planId, lastReviewedAt: input.reviewedAt,
    nextReviewAt: addDays(input.date, intervalDays), intervalDays,
    repetitions: rating === 'again' ? 0 : rating === 'hard' ? Math.max(0, successes - 1) : successes + 1,
    lapses: (previous?.lapses ?? 0) + Number(rating === 'again'),
    lastRating: rating,
    reviewHistory: [...(previous?.reviewHistory ?? []), { taskId: input.taskId, reviewedAt: input.reviewedAt, rating, intervalDays }],
  }
}
