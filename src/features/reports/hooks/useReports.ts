'use client'

import { useState } from 'react'

export type ReportPeriod = 'week' | 'month' | 'quarter' | 'year'

export function useReports() {
  const [period, setPeriod] = useState<ReportPeriod>('month')

  return {
    period,
    setPeriod,
  }
}

