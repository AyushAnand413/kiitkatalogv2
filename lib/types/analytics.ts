// ── Analytics types ───────────────────────────────────────────────────────────
// Types for analytics computation and statistics derived from question data.
// Used by analytics pages and components to display topic, year, and marks statistics.

import type { ExamType } from './subjects'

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