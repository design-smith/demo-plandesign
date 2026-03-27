import { createContext, useContext } from 'react'

import type { IssueRow, PlanCaseStatus, PlanRun } from '@/types/domain'

export interface ValidationStateValue {
  plans: PlanRun[]
  issues: IssueRow[]
  updateIssueStatus: (id: string, status: IssueRow['status']) => void
  updateCaseStatus: (caseId: string, status: PlanCaseStatus) => void
}

export const ValidationStateContext =
  createContext<ValidationStateValue | null>(null)

export function useValidationState() {
  const ctx = useContext(ValidationStateContext)
  if (!ctx) {
    throw new Error(
      'useValidationState must be used within ValidationStateProvider',
    )
  }
  return ctx
}
