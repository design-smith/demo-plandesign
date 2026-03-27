import type {
  ComparisonRow,
  ExtractionReviewField,
  IssueRow,
  PlanRun,
} from '@/types/domain'

/** Full plan list for dashboard (not a “recent” subset). */
export const allPlans: PlanRun[] = [
  {
    id: 'run-1',
    planName: 'Apple Inc.',
    account: 'ACMECorp',
    status: 'Passed',
    mismatches: 0,
    lastUpdated: '2h ago',
    caseStatus: 'ready_for_signoff',
  },
  {
    id: 'run-2',
    planName: 'PPO Premium Select',
    account: 'Globex Inc',
    status: 'Failed',
    mismatches: 12,
    lastUpdated: '4h ago',
    caseStatus: 'in_review',
  },
  {
    id: 'run-3',
    planName: 'Empire High Deductible',
    account: 'Stark Ent',
    status: 'Warning',
    mismatches: 3,
    lastUpdated: '6h ago',
    caseStatus: 'testing',
  },
  {
    id: 'run-4',
    planName: 'BCBS-N HMO Standard',
    account: 'BCBS Regional',
    status: 'Passed',
    mismatches: 0,
    lastUpdated: '1d ago',
    caseStatus: 'signed_off',
  },
  {
    id: 'run-5',
    planName: 'National PPO Plus',
    account: 'Horizon Health',
    status: 'Warning',
    mismatches: 2,
    lastUpdated: '3h ago',
    caseStatus: 'not_started',
  },
  {
    id: 'run-6',
    planName: 'HDHP Silver',
    account: 'Summit PBM',
    status: 'Failed',
    mismatches: 7,
    lastUpdated: '5h ago',
    caseStatus: 'blocked',
  },
  {
    id: 'run-7',
    planName: 'EPO Core',
    account: 'Lakeside Co',
    status: 'Passed',
    mismatches: 0,
    lastUpdated: '8h ago',
    caseStatus: 'testing',
  },
  {
    id: 'run-8',
    planName: 'Medicare Supplement Rx',
    account: 'Golden Years',
    status: 'Warning',
    mismatches: 1,
    lastUpdated: '12h ago',
    caseStatus: 'in_review',
  },
]

export const issuesTable: IssueRow[] = [
  {
    id: 'iss-1',
    name: 'Deductible calculation mismatch in BCBS-N',
    planName: 'BCBS-N PPO',
    severity: 'Critical',
    status: 'Open',
    assignee: 'You',
  },
  {
    id: 'iss-2',
    name: 'Verify co-pay caps for Tier 3 drugs',
    planName: 'PPO Premium Select',
    severity: 'High',
    status: 'In Progress',
    assignee: 'You',
  },
  {
    id: 'iss-3',
    name: 'Accumulator carryover not aligned',
    planName: 'Empire High Deductible',
    severity: 'Medium',
    status: 'Open',
    assignee: 'Sarah Miller',
  },
]

export const extractionDocumentMeta = {
  fileName: 'ACME_HMO_500_Plan_Doc.pdf',
  uploadedLabel: 'Oct 12, 2024',
  currentPage: 14,
  totalPages: 82,
  zoomPct: 100,
} as const

export const extractionReviewFields: ExtractionReviewField[] = [
  {
    id: 'ex-ph',
    sectionKey: 'pharmacy_networks',
    label: 'Pharmacy Network',
    value: 'National Preferred',
    page: 2,
  },
  {
    id: 'ex-c1',
    sectionKey: 'copays',
    label: 'Retail Tier 1 Copay',
    value: '$25.00',
    page: 14,
  },
  {
    id: 'ex-c2',
    sectionKey: 'copays',
    label: 'Mail Order Tier 2 Copay',
    value: '$50.00',
    page: 16,
  },
  {
    id: 'ex-d1',
    sectionKey: 'deductibles',
    label: 'Individual Deductible',
    value: '$1,500',
    page: 45,
  },
]

/** Validation workspace — category rail (badges match design) */
export const validationNavItems = [
  { id: 'copays' as const, label: 'COPAYS', badge: 4, badgeTone: 'red' as const },
  {
    id: 'pharmacy_networks' as const,
    label: 'PHARMACY NETWORKS',
    badge: 0,
    badgeTone: 'green' as const,
  },
  {
    id: 'formularies' as const,
    label: 'FORMULARIES',
    badge: 2,
    badgeTone: 'red' as const,
  },
  {
    id: 'deductibles' as const,
    label: 'DEDUCTIBLES',
    badge: 3,
    badgeTone: 'red' as const,
  },
  { id: 'accumulators' as const, label: 'ACCUMULATORS' },
  { id: 'overrides' as const, label: 'OVERRIDES' },
  { id: 'fee_schedules' as const, label: 'FEE SCHEDULES' },
  { id: 'eligibility_rules' as const, label: 'ELIGIBILITY RULES' },
] as const

export const validationWorkspaceStats = {
  planName: 'Apple Inc.',
  lastRunAgo: '14 mins ago',
  matches: 26,
  matchPct: 65,
  mismatches: 14,
  mismatchPct: 35,
} as const

export const mockComparisonRows: ComparisonRow[] = [
  {
    id: 'cr-pharmacy',
    category: 'pharmacy_networks',
    fieldLabel: 'PHARMACY NETWORK',
    documentValue: 'National Preferred PPO',
    soloValue: 'National Preferred PPO',
    state: 'match',
    confidence: 0.99,
    snippet:
      'Network: National Preferred PPO applies to all in-network retail and mail-order claims.',
    sourcePage: 3,
    sourceSection: '2.1',
    aiExplanation: 'Network identifiers align between document and Solo.',
  },
  {
    id: 'cr-copay-tier2',
    category: 'copays',
    fieldLabel: 'BRAND COPAY TIER 2',
    documentValue: '$35.00',
    soloValue: '$50.00',
    state: 'mismatch',
    confidence: 0.942,
    snippet:
      '… Tier 2 brand-name drugs — member copayment $35.00 per prescription at preferred retail …',
    snippetHighlight: '$35.00',
    sourcePage: 14,
    sourceSection: '4.2',
    aiExplanation:
      "Found 1 likely cause: 'Incorrect tier mapping in Solo'. The plan ID 500 expects $35.00 but current Solo setup defaults to $50.00 for all HMO variants.",
  },
  {
    id: 'cr-deductible',
    category: 'deductibles',
    fieldLabel: 'DEDUCTIBLE',
    documentValue: '$1,500 Single / $3,000 Family',
    soloValue: '$2,000 Single / $4,000 Family',
    state: 'mismatch',
    confidence: 0.91,
    snippet:
      'Annual deductible: $1,500 individual / $3,000 family (in-network PPO).',
    sourcePage: 4,
    sourceSection: '3.1',
    aiExplanation:
      'Solo reflects updated deductible bands; document may reference prior plan year SPD.',
  },
  {
    id: 'cr-accumulator',
    category: 'accumulators',
    fieldLabel: 'ACCUMULATOR TYPE',
    documentValue: 'True Out of Pocket (TrOOP)',
    soloValue: 'True Out of Pocket (TrOOP)',
    state: 'match',
    confidence: 0.98,
    snippet: 'Out-of-pocket accumulation follows CMS TrOOP methodology.',
    sourcePage: 5,
    sourceSection: '3.4',
    aiExplanation: 'Accumulator type matches.',
  },
  {
    id: 'cr-formulary',
    category: 'formularies',
    fieldLabel: 'FORMULARY ID',
    documentValue: 'BCBS_STD_2024_01',
    soloValue: 'BCBS_STD_2024_01',
    state: 'low_confidence',
    confidence: 0.62,
    snippet: 'Formulary reference: BCBS_STD_2024_01 (subject to quarterly updates).',
    sourcePage: 7,
    sourceSection: '5.0',
    aiExplanation:
      'Formulary ID extracted with low confidence — confirm against Solo formulary table effective date.',
  },
  {
    id: 'cr-reject',
    category: 'overrides',
    fieldLabel: 'REJECT CODE LOGIC',
    documentValue: 'Not specified in source document',
    soloValue: 'R_CODE_75_ST_ONLY',
    state: 'missing',
    confidence: 0.35,
    snippet: '',
    sourcePage: 12,
    sourceSection: '6.3',
    aiExplanation:
      'Reject code handling not found in uploaded SPD; Solo defines R_CODE_75_ST_ONLY for specialty tier edits.',
  },
]
