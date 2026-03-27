import { MagnifyingGlassIcon } from '@radix-ui/react-icons'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { Card } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/status-badge'
import { PLAN_CASE_STATUS_LABEL } from '@/lib/plan-case'
import { useValidationState } from '@/state/validation-context'
import { cn } from '@/lib/utils'
import type { PlanCaseStatus, RunStatus } from '@/types/domain'

function KpiTile({
  label,
  value,
  valueClassName,
  onClick,
  selected,
}: {
  label: string
  value: string | number
  valueClassName?: string
  onClick: () => void
  selected: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full rounded-xl border border-neutral-200 bg-white p-5 text-left shadow-sm transition',
        'hover:border-[#0047BB]/35 hover:shadow-md',
        selected && 'ring-2 ring-[#0047BB] ring-offset-2 ring-offset-[#f4f4f5]',
      )}
    >
      <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
        {label}
      </p>
      <p
        className={cn(
          'mt-2 text-3xl font-semibold tabular-nums tracking-tight text-neutral-900',
          valueClassName,
        )}
      >
        {value}
      </p>
    </button>
  )
}

const RUN_STATUSES: RunStatus[] = ['Passed', 'Failed', 'Warning']
const CASE_STATUSES: PlanCaseStatus[] = [
  'not_started',
  'in_review',
  'testing',
  'ready_for_signoff',
  'signed_off',
  'blocked',
]

type KpiSelection = 'total' | 'critical' | 'ready' | null

export default function DashboardPage() {
  const { plans } = useValidationState()
  const [search, setSearch] = useState('')
  const [runStatusFilter, setRunStatusFilter] = useState<RunStatus | 'all'>(
    'all',
  )
  const [caseStatusFilter, setCaseStatusFilter] = useState<
    PlanCaseStatus | 'all'
  >('all')
  const [kpiSelected, setKpiSelected] = useState<KpiSelection>(null)

  const failedCount = useMemo(
    () => plans.filter((p) => p.status === 'Failed').length,
    [plans],
  )
  const readySignoffCount = useMemo(
    () => plans.filter((p) => p.caseStatus === 'ready_for_signoff').length,
    [plans],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return plans.filter((p) => {
      if (runStatusFilter !== 'all' && p.status !== runStatusFilter)
        return false
      if (caseStatusFilter !== 'all' && p.caseStatus !== caseStatusFilter)
        return false
      if (!q) return true
      return (
        p.planName.toLowerCase().includes(q) ||
        p.account.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      )
    })
  }, [plans, search, runStatusFilter, caseStatusFilter])

  function clearKpi() {
    setKpiSelected(null)
  }

  function selectTotalPlans() {
    setRunStatusFilter('all')
    setCaseStatusFilter('all')
    setKpiSelected('total')
  }

  function selectCriticalFailed() {
    setRunStatusFilter('Failed')
    setCaseStatusFilter('all')
    setKpiSelected('critical')
  }

  function selectReadySignoff() {
    setRunStatusFilter('all')
    setCaseStatusFilter('ready_for_signoff')
    setKpiSelected('ready')
  }

  return (
    <div className="mx-auto min-h-full min-h-0 w-full max-w-[1400px] flex-1 px-6 py-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
          Overview
        </h1>
        <Link
          to="/case/new"
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#0047BB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
        >
          Create plan case
        </Link>
      </div>

      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <KpiTile
            label="Total Active Plans"
            value={plans.length}
            selected={kpiSelected === 'total'}
            onClick={selectTotalPlans}
          />
          <KpiTile
            label="Critical Mismatches"
            value={failedCount}
            valueClassName="!text-red-600"
            selected={kpiSelected === 'critical'}
            onClick={selectCriticalFailed}
          />
          <KpiTile
            label="Ready for Sign-off"
            value={readySignoffCount}
            valueClassName="!text-emerald-600"
            selected={kpiSelected === 'ready'}
            onClick={selectReadySignoff}
          />
        </div>

        <Card className="overflow-hidden">
          <div className="border-b border-neutral-100 px-5 py-4">
            <h2 className="text-[15px] font-semibold tracking-tight text-neutral-900">
              Plans
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              {plans.length} total · {filtered.length} shown
            </p>
            <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end">
              <div className="relative min-w-0 flex-1 lg:min-w-[240px]">
                <MagnifyingGlassIcon
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
                  aria-hidden
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    clearKpi()
                  }}
                  placeholder="Search plan name, account, or case ID…"
                  className="w-full rounded-lg border border-neutral-200 bg-white py-2 pl-9 pr-3 text-sm text-neutral-900 outline-none ring-0 placeholder:text-neutral-400 focus:border-[#0047BB] focus:ring-1 focus:ring-[#0047BB]"
                  aria-label="Search plans"
                />
              </div>
              <label className="flex min-w-[160px] flex-col gap-1 text-xs font-medium text-neutral-600">
                Validation status
                <select
                  value={runStatusFilter}
                  onChange={(e) => {
                    setRunStatusFilter(e.target.value as RunStatus | 'all')
                    clearKpi()
                  }}
                  className="rounded-lg border border-neutral-200 bg-white px-2 py-2 text-sm text-neutral-900"
                >
                  <option value="all">All</option>
                  {RUN_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex min-w-[180px] flex-col gap-1 text-xs font-medium text-neutral-600">
                Case status
                <select
                  value={caseStatusFilter}
                  onChange={(e) => {
                    setCaseStatusFilter(
                      e.target.value as PlanCaseStatus | 'all',
                    )
                    clearKpi()
                  }}
                  className="rounded-lg border border-neutral-200 bg-white px-2 py-2 text-sm text-neutral-900"
                >
                  <option value="all">All</option>
                  {CASE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {PLAN_CASE_STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/80">
                  <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    Plan name
                  </th>
                  <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    Account
                  </th>
                  <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    Validation status
                  </th>
                  <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    Mismatches
                  </th>
                  <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    Case status
                  </th>
                  <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    Last updated
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-sm text-neutral-500"
                    >
                      No plans match your search or filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-neutral-100 last:border-0"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          to={`/case/${row.id}/validation`}
                          className="font-medium text-neutral-900 hover:text-[#2563eb]"
                        >
                          {row.planName}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-neutral-600">
                        {row.account}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={row.status} />
                      </td>
                      <td
                        className={cn(
                          'px-5 py-3.5 tabular-nums',
                          row.status === 'Failed' && row.mismatches > 0
                            ? 'font-medium text-red-600'
                            : 'text-neutral-700',
                        )}
                      >
                        {row.mismatches}
                      </td>
                      <td className="px-5 py-3.5 text-neutral-600">
                        {PLAN_CASE_STATUS_LABEL[row.caseStatus]}
                      </td>
                      <td className="px-5 py-3.5 text-neutral-500">
                        {row.lastUpdated}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
