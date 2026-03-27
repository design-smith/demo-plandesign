import {
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import { allPlans, issuesTable } from '@/data/mock'
import type { IssueRow, PlanCaseStatus, PlanRun } from '@/types/domain'

import { ValidationStateContext } from './validation-context'

export function ValidationStateProvider({ children }: { children: ReactNode }) {
  const [plans, setPlans] = useState<PlanRun[]>(() =>
    allPlans.map((p) => ({ ...p })),
  )
  const [issues, setIssues] = useState<IssueRow[]>(issuesTable)

  const updateIssueStatus = useCallback(
    (id: string, status: IssueRow['status']) => {
      setIssues((prev) =>
        prev.map((row) => (row.id === id ? { ...row, status } : row)),
      )
    },
    [],
  )

  const updateCaseStatus = useCallback(
    (caseId: string, status: PlanCaseStatus) => {
      setPlans((prev) => {
        const i = prev.findIndex((p) => p.id === caseId)
        if (i >= 0) {
          const next = [...prev]
          next[i] = { ...next[i], caseStatus: status }
          return next
        }
        return [
          ...prev,
          {
            id: caseId,
            planName: 'New plan case',
            account: '—',
            status: 'Warning' as const,
            mismatches: 0,
            lastUpdated: 'just now',
            caseStatus: status,
          },
        ]
      })
    },
    [],
  )

  const value = useMemo(
    () => ({ plans, issues, updateIssueStatus, updateCaseStatus }),
    [plans, issues, updateIssueStatus, updateCaseStatus],
  )

  return (
    <ValidationStateContext.Provider value={value}>
      {children}
    </ValidationStateContext.Provider>
  )
}
