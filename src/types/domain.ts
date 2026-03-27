export type RunStatus = 'Passed' | 'Failed' | 'Warning'

/** Workflow position for a plan case — not the same as validation Pass/Fail */
export type PlanCaseStatus =
  | 'not_started'
  | 'in_review'
  | 'testing'
  | 'ready_for_signoff'
  | 'signed_off'
  | 'blocked'

export type IssueSeverity = 'Critical' | 'High' | 'Medium'

export type IssueStatus = 'Open' | 'In Progress' | 'Resolved'

export interface PlanRun {
  id: string
  planName: string
  account: string
  status: RunStatus
  mismatches: number
  lastUpdated: string
  caseStatus: PlanCaseStatus
}

export type ValidationActivityKind = 'success' | 'error' | 'warning'

export interface ValidationActivityItem {
  id: string
  planLabel: string
  kind: ValidationActivityKind
  detail: string
  time: string
}

export interface AssignedIssue {
  id: string
  title: string
  severity: IssueSeverity
  assignedAgo: string
}

export type ActivityEntry =
  | {
      id: string
      kind: 'upload'
      actor: string
      fileName: string
      fileSize: string
      time: string
    }
  | {
      id: string
      kind: 'comment'
      actor: string
      planName: string
      quote: string
      time: string
    }
  | {
      id: string
      kind: 'system'
      planName: string
      time: string
    }

export interface IssueRow {
  id: string
  name: string
  planName: string
  severity: IssueSeverity
  status: IssueStatus
  assignee: string
}

/** Extracted plan document field — extraction review only (no validation status here) */
export type ExtractionSectionKey =
  | 'pharmacy_networks'
  | 'copays'
  | 'deductibles'
  | 'additional'

export interface ExtractionReviewField {
  id: string
  sectionKey: ExtractionSectionKey
  label: string
  value: string
  page: number
}

export type ValidationCategory =
  | 'copays'
  | 'pharmacy_networks'
  | 'formularies'
  | 'deductibles'
  | 'accumulators'
  | 'overrides'
  | 'fee_schedules'
  | 'eligibility_rules'

export interface ComparisonRow {
  id: string
  category: ValidationCategory
  /** Short label shown in uppercase in the grid (e.g. BRAND COPAY TIER 2) */
  fieldLabel: string
  documentValue: string
  soloValue: string
  state: 'match' | 'mismatch' | 'missing' | 'low_confidence'
  /** Extraction confidence for inspector (0–1) */
  confidence: number
  /** Raw text shown in source snippet card */
  snippet: string
  /** Substring to emphasize inside snippet (optional) */
  snippetHighlight?: string
  sourcePage: number
  /** Section label e.g. "4.2" */
  sourceSection: string
  aiExplanation: string
}
