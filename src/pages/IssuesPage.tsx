import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { useValidationState } from '@/state/validation-context'
import { cn } from '@/lib/utils'
import type { IssueSeverity, IssueStatus } from '@/types/domain'

const severities: IssueSeverity[] = ['Critical', 'High', 'Medium']
const statuses: IssueStatus[] = ['Open', 'In Progress', 'Resolved']

function severityClass(s: IssueSeverity) {
  switch (s) {
    case 'Critical':
      return 'bg-red-50 text-red-800 ring-1 ring-red-600/15'
    case 'High':
      return 'bg-blue-50 text-blue-800 ring-1 ring-blue-600/15'
    case 'Medium':
      return 'bg-amber-50 text-amber-900 ring-1 ring-amber-600/15'
    default:
      return 'bg-neutral-100 text-neutral-800'
  }
}

export default function IssuesPage() {
  const { caseId = 'demo' } = useParams()
  const { issues: issuesTable } = useValidationState()
  const [params] = useSearchParams()
  const highlight = params.get('highlight')
  const [severityFilter, setSeverityFilter] = useState<IssueSeverity | 'all'>(
    'all',
  )
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'all'>('all')

  const filtered = issuesTable.filter((row) => {
    if (severityFilter !== 'all' && row.severity !== severityFilter)
      return false
    if (statusFilter !== 'all' && row.status !== statusFilter) return false
    return true
  })

  const [selectedId, setSelectedId] = useState<string | null>(
    highlight ?? issuesTable[0]?.id ?? null,
  )
  const selected = filtered.find((r) => r.id === selectedId) ?? null

  return (
    <div className="mx-auto min-h-full min-h-0 w-full max-w-[1400px] flex-1 px-6 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
            Issues & resolution
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-neutral-900">
            Issues
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-neutral-600">
            For each mismatch: fix in Solo, mark as intentional, or create and
            assign an issue. Then record a plan decision when ready.
          </p>
          <p className="mt-2 text-xs text-neutral-500">
            <Link
              to={`/case/${caseId}/validation`}
              className="font-medium text-[#0047BB] hover:underline"
            >
              Validation workspace
            </Link>
            {' · '}
            <Link
              to={`/case/${caseId}/outcome`}
              className="font-medium text-[#0047BB] hover:underline"
            >
              Plan decision
            </Link>
          </p>
        </div>
        <Link
          to="/"
          className="text-sm font-medium text-neutral-600 hover:text-neutral-900"
        >
          ← Dashboard
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-neutral-600">
          Severity
          <select
            value={severityFilter}
            onChange={(e) =>
              setSeverityFilter(e.target.value as IssueSeverity | 'all')
            }
            className="rounded-md border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-900"
          >
            <option value="all">All</option>
            {severities.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-neutral-600">
          Status
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as IssueStatus | 'all')
            }
            className="rounded-md border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-900"
          >
            <option value="all">All</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <div className="ms-auto flex gap-2">
          <Button size="sm" variant="link" className="h-auto p-0 text-[#2563eb]" type="button">
            Assign
          </Button>
          <Button size="sm" variant="link" className="h-auto p-0 text-[#2563eb]" type="button">
            Resolve
          </Button>
          <Button size="sm" variant="link" className="h-auto p-0 text-[#2563eb]" type="button">
            Mark intentional
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <Card className="overflow-hidden">
            <CardHeader title="All issues" />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/80">
                    <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                      Issue
                    </th>
                    <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                      Plan
                    </th>
                    <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                      Severity
                    </th>
                    <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                      Status
                    </th>
                    <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                      Assignee
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => (
                    <tr
                      key={row.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedId(row.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedId(row.id)
                        }
                      }}
                      className={cn(
                        'cursor-pointer border-b border-neutral-100 transition-colors last:border-b-0 hover:bg-neutral-50',
                        selectedId === row.id && 'bg-neutral-50 ring-2 ring-inset ring-[#2563eb]/30',
                        highlight === row.id && 'bg-amber-50/80',
                      )}
                    >
                      <td className="px-4 py-3 font-medium text-neutral-900">
                        {row.name}
                      </td>
                      <td className="px-4 py-3 text-neutral-600">
                        {row.planName}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex rounded-full px-2 py-0.5 text-xs font-medium',
                            severityClass(row.severity),
                          )}
                        >
                          {row.severity}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-neutral-700">
                        {row.status}
                      </td>
                      <td className="px-4 py-3 text-neutral-600">
                        {row.assignee}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="xl:col-span-4">
          <Card className="sticky top-24 h-fit min-h-[280px]">
            <CardHeader title="Issue detail" />
            <CardContent className="space-y-4">
              {selected ? (
                <>
                  <div>
                    <h3 className="font-semibold text-neutral-900">
                      {selected.name}
                    </h3>
                    <p className="mt-1 text-sm text-neutral-600">
                      {selected.planName}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-xs font-medium',
                        severityClass(selected.severity),
                      )}
                    >
                      {selected.severity}
                    </span>
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-800">
                      {selected.status}
                    </span>
                  </div>
                  <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-sm">
                    <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                      AI summary
                    </p>
                    <p className="mt-2 text-neutral-700">
                      Document and Solo differ on Tier 2 retail copay. Confirm
                      whether a formulary update was applied in Solo.
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                      Comments
                    </p>
                    <p className="mt-2 text-sm text-neutral-600">
                      No comments yet — wire to your collaboration API.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 border-t border-neutral-100 pt-4">
                    <Button
                      size="sm"
                      className="w-full bg-[#0047BB] hover:opacity-95"
                      type="button"
                      asChild
                    >
                      <Link to={`/case/${caseId}/validation`}>
                        Open validation
                      </Link>
                    </Button>
                    <Button size="sm" variant="link" className="h-auto p-0 text-[#2563eb]" type="button">
                      Resolve
                    </Button>
                  </div>
                </>
              ) : (
                <p className="text-sm text-neutral-600">
                  Select an issue to view details and actions.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
