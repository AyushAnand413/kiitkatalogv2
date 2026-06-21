// ── Analytics computation ─────────────────────────────────────────────────────
// Derives topic, exam, year, and marks analytics from IQuestion[].
// Replace MOCK_QUESTIONS with real API data once the backend is wired —
// this layer needs no changes.

import type { IQuestion } from './types/questions'
import type { ExamType } from './types/subjects'

// ── Output types ──────────────────────────────────────────────────────────────

export interface ITopicStat {
  topic:     string
  count:     number
  years:     number[]                      // unique years this topic appeared
  examTypes: Partial<Record<ExamType, number>>
}

export interface IYearStat {
  year:      number
  total:     number
  mid:       number
  end:       number
  supple:    number
}

export interface IMarksStat {
  marks: number
  count: number
}

export interface IAnalytics {
  totalQuestions:    number
  uniqueTopics:      number
  yearsCovered:      number
  topicStats:        ITopicStat[]              // sorted by count desc
  examDistribution:  Record<ExamType, number>
  yearStats:         IYearStat[]               // sorted by year desc
  marksDistribution: IMarksStat[]              // sorted by marks asc
  highYieldTopics:   ITopicStat[]              // topics appearing in 3+ questions
}

// ── computeAnalytics ──────────────────────────────────────────────────────────

export function computeAnalytics(questions: IQuestion[]): IAnalytics {
  const topicMap = new Map<string, ITopicStat>()
  const yearMap  = new Map<number, IYearStat>()
  const marksMap = new Map<number, number>()

  const examDist: Record<ExamType, number> = {
    midsem: 0,
    'makeup-midsem': 0,
    endsem: 0,
    supplementary: 0,
    quiz: 0,
    other: 0,
  }

  for (const q of questions) {
    // ── exam distribution ─────────────────────────────────────────────────────
    examDist[q.examType] = (examDist[q.examType] ?? 0) + 1

    // ── year stats ────────────────────────────────────────────────────────────
    if (!yearMap.has(q.year)) {
      yearMap.set(q.year, { year: q.year, total: 0, mid: 0, end: 0, supple: 0 })
    }
    const ys = yearMap.get(q.year)!
    ys.total++
    if (q.examType === 'midsem')        ys.mid++
    if (q.examType === 'endsem')        ys.end++
    if (q.examType === 'supplementary') ys.supple++

    // ── marks distribution ────────────────────────────────────────────────────
    marksMap.set(q.marks, (marksMap.get(q.marks) ?? 0) + 1)

    // ── topic stats ───────────────────────────────────────────────────────────
    for (const topic of q.topics) {
      if (!topicMap.has(topic)) {
        topicMap.set(topic, { topic, count: 0, years: [], examTypes: {} })
      }
      const ts = topicMap.get(topic)!
      ts.count++
      if (!ts.years.includes(q.year)) ts.years.push(q.year)
      ts.examTypes[q.examType] = (ts.examTypes[q.examType] ?? 0) + 1
    }
  }

  const topicStats = [...topicMap.values()].sort((a, b) => b.count - a.count)
  const yearStats  = [...yearMap.values()].sort((a, b) => b.year - a.year)
  const marksDistribution = [...marksMap.entries()]
    .map(([marks, count]) => ({ marks, count }))
    .sort((a, b) => a.marks - b.marks)

  return {
    totalQuestions:    questions.length,
    uniqueTopics:      topicMap.size,
    yearsCovered:      yearMap.size,
    topicStats,
    examDistribution:  examDist,
    yearStats,
    marksDistribution,
    highYieldTopics:   topicStats.filter((t) => t.count >= 2),
  }
}
