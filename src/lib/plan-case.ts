import type { PlanCaseStatus, PlanRun } from '@/types/domain'

export const PLAN_CASE_STATUS_LABEL: Record<PlanCaseStatus, string> = {
  not_started: 'Not Started',
  in_review: 'In Review',
  testing: 'Testing',
  ready_for_signoff: 'Ready for Sign-off',
  signed_off: 'Signed Off',
  blocked: 'Blocked',
}

/** Resolve dashboard plan row for a route case id (`demo` → first plan). */
export function resolvePlanForCase(
  caseId: string | undefined,
  plans: PlanRun[],
): PlanRun | undefined {
  if (!caseId || plans.length === 0) return undefined
  if (caseId === 'demo') return plans[0]
  return plans.find((p) => p.id === caseId)
}
