import {
  CheckCircledIcon,
  Cross2Icon,
  ExclamationTriangleIcon,
  QuestionMarkCircledIcon,
} from '@radix-ui/react-icons'
import { useMemo, useState } from 'react'

import {
  mockComparisonRows,
  validationNavItems,
  validationWorkspaceStats,
} from '@/data/mock'
import { cn } from '@/lib/utils'
import type { ComparisonRow, ValidationCategory } from '@/types/domain'

function RowIcon({ row }: { row: ComparisonRow }) {
  const common = 'size-5 shrink-0'
  switch (row.state) {
    case 'match':
      return <CheckCircledIcon className={cn(common, 'text-emerald-600')} aria-hidden />
    case 'mismatch':
      return <Cross2Icon className={cn(common, 'text-red-600')} aria-hidden />
    case 'low_confidence':
      return (
        <ExclamationTriangleIcon className={cn(common, 'text-amber-500')} aria-hidden />
      )
    case 'missing':
      return (
        <QuestionMarkCircledIcon className={cn(common, 'text-neutral-400')} aria-hidden />
      )
    default:
      return null
  }
}

function documentValueClass(row: ComparisonRow) {
  if (row.state === 'mismatch') return 'text-red-600'
  if (row.state === 'missing') return 'text-neutral-500'
  return 'text-neutral-900'
}

function soloValueClass(row: ComparisonRow) {
  if (row.state === 'mismatch') return 'text-red-600'
  if (row.state === 'low_confidence') return 'text-amber-700'
  if (row.state === 'missing') return 'text-neutral-800'
  return 'text-neutral-900'
}

function SnippetWithHighlight({
  text,
  highlight,
}: {
  text: string
  highlight?: string
}) {
  if (!text) {
    return <span className="text-neutral-400">No snippet available.</span>
  }
  if (!highlight || !text.includes(highlight)) {
    return <>{text}</>
  }
  const parts = text.split(highlight)
  return (
    <>
      {parts[0]}
      <mark className="rounded bg-amber-200/80 px-0.5 text-neutral-900">{highlight}</mark>
      {parts.slice(1).join(highlight)}
    </>
  )
}

export default function ValidationWorkspacePage() {
  const [activeCategory, setActiveCategory] =
    useState<ValidationCategory>('copays')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const rows = useMemo(
    () => mockComparisonRows.filter((r) => r.category === activeCategory),
    [activeCategory],
  )

  const selected = useMemo(
    () => rows.find((r) => r.id === selectedId) ?? null,
    [rows, selectedId],
  )

  return (
    <div className="flex min-h-full min-h-0 w-full flex-1 flex-col overflow-hidden bg-[#f4f4f5] lg:flex-row">
      {/* Category rail */}
      <aside className="flex w-full shrink-0 flex-col overflow-y-auto border-b border-neutral-200 bg-neutral-100 lg:w-56 lg:max-h-none lg:border-b-0 lg:border-r">
        <nav
          className="flex gap-1 overflow-x-auto px-3 py-4 lg:flex-col lg:gap-0 lg:px-2"
          aria-label="Validation categories"
        >
          {validationNavItems.map((item) => {
            const isActive = activeCategory === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveCategory(item.id)
                  setSelectedId(null)
                }}
                className={cn(
                  'flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-[11px] font-semibold tracking-wide transition-colors',
                  isActive
                    ? 'bg-white text-[#0047BB] shadow-sm ring-1 ring-neutral-200/80'
                    : 'text-neutral-600 hover:bg-white/60 hover:text-neutral-900',
                )}
              >
                <span className="whitespace-nowrap">{item.label}</span>
                {'badge' in item && item.badge !== undefined && (
                  <span
                    className={cn(
                      'inline-flex min-w-[1.25rem] justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                      item.badgeTone === 'green' &&
                        'bg-emerald-100 text-emerald-800',
                      item.badgeTone === 'red' && 'bg-red-100 text-red-700',
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </aside>

      {/* Main + inspector (inspector only after row select) */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex-row">
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <p className="text-sm text-neutral-500">
              {validationWorkspaceStats.planName} • Last run:{' '}
              {validationWorkspaceStats.lastRunAgo}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-neutral-200 bg-white px-4 py-3 shadow-sm">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                  Matches
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-2xl font-semibold tabular-nums text-emerald-600">
                    {validationWorkspaceStats.matches}
                  </span>
                  <span className="text-sm font-medium text-emerald-600">
                    {validationWorkspaceStats.matchPct}%
                  </span>
                </div>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-white px-4 py-3 shadow-sm">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                  Mismatches
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-2xl font-semibold tabular-nums text-red-600">
                    {validationWorkspaceStats.mismatches}
                  </span>
                  <span className="text-sm font-medium text-red-600">
                    {validationWorkspaceStats.mismatchPct}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
            {/* Extracted plan design — same row keys / field labels as Solo table */}
            <div className="min-w-0 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
              <div className="border-b border-neutral-100 bg-neutral-50/90 px-4 py-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                  Extracted plan design
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[240px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-neutral-100 bg-white">
                      <th
                        className="w-10 px-2 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500"
                        scope="col"
                      >
                        <span className="sr-only">Status</span>
                      </th>
                      <th
                        className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500"
                        scope="col"
                      >
                        Field
                      </th>
                      <th
                        className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500"
                        scope="col"
                      >
                        Value
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-4 py-8 text-center text-sm text-neutral-500"
                        >
                          No rows for this category.
                        </td>
                      </tr>
                    ) : (
                      rows.map((row) => {
                        const isSelected = selectedId === row.id
                        return (
                          <tr
                            key={`extracted-${row.id}`}
                            tabIndex={0}
                            role="button"
                            onClick={() => setSelectedId(row.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault()
                                setSelectedId(row.id)
                              }
                            }}
                            className={cn(
                              'cursor-pointer border-b border-neutral-100 transition-colors last:border-b-0',
                              'hover:bg-neutral-50/80',
                              isSelected &&
                                'bg-sky-50 ring-1 ring-inset ring-[#0047BB]/35',
                            )}
                          >
                            <td className="px-2 py-2.5 align-middle">
                              <RowIcon row={row} />
                            </td>
                            <td className="min-w-0 max-w-[min(40vw,12rem)] px-3 py-2.5 align-middle">
                              <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-600">
                                {row.fieldLabel}
                              </span>
                            </td>
                            <td
                              className={cn(
                                'min-w-0 px-3 py-2.5 align-middle text-xs font-semibold tabular-nums',
                                documentValueClass(row),
                              )}
                            >
                              {row.documentValue}
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Solo live — parallel rows; same field labels, Solo values */}
            <div className="min-w-0 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
              <div className="border-b border-neutral-100 bg-neutral-50/90 px-4 py-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                  Solo live configuration
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[240px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-neutral-100 bg-white">
                      <th
                        className="w-10 px-2 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500"
                        scope="col"
                      >
                        <span className="sr-only">Status</span>
                      </th>
                      <th
                        className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500"
                        scope="col"
                      >
                        Field
                      </th>
                      <th
                        className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500"
                        scope="col"
                      >
                        Value
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-4 py-8 text-center text-sm text-neutral-500"
                        >
                          No rows for this category.
                        </td>
                      </tr>
                    ) : (
                      rows.map((row) => {
                        const isSelected = selectedId === row.id
                        return (
                          <tr
                            key={`solo-${row.id}`}
                            tabIndex={0}
                            role="button"
                            onClick={() => setSelectedId(row.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault()
                                setSelectedId(row.id)
                              }
                            }}
                            className={cn(
                              'cursor-pointer border-b border-neutral-100 transition-colors last:border-b-0',
                              'hover:bg-neutral-50/80',
                              isSelected &&
                                'bg-sky-50 ring-1 ring-inset ring-[#0047BB]/35',
                            )}
                          >
                            <td className="px-2 py-2.5 align-middle">
                              <RowIcon row={row} />
                            </td>
                            <td className="min-w-0 max-w-[min(40vw,12rem)] px-3 py-2.5 align-middle">
                              <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-600">
                                {row.fieldLabel}
                              </span>
                            </td>
                            <td
                              className={cn(
                                'min-w-0 px-3 py-2.5 align-middle text-xs font-semibold tabular-nums',
                                soloValueClass(row),
                              )}
                            >
                              {row.soloValue}
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>

        {/* Diagnostic inspector — only when a row is selected */}
        {selected ? (
          <aside className="flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden border-t border-neutral-200 bg-white lg:w-[min(400px,38vw)] lg:flex-none lg:border-l lg:border-t-0">
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex shrink-0 items-start justify-between gap-2 border-b border-neutral-100 px-5 py-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                    Diagnostic inspector
                  </p>
                  <p className="mt-1 text-sm font-semibold uppercase tracking-wide text-neutral-900">
                    Field: {selected.fieldLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
                  aria-label="Close inspector"
                >
                  <Cross2Icon className="size-5" />
                </button>
              </div>

              <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`inspector-doc-${selected.id}`}
                      className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500"
                    >
                      Document value
                    </label>
                    <textarea
                      id={`inspector-doc-${selected.id}`}
                      key={`doc-${selected.id}`}
                      defaultValue={selected.documentValue}
                      rows={3}
                      className={cn(
                        'mt-2 w-full resize-y rounded-lg border-0 bg-neutral-100 px-3 py-2.5 text-sm font-semibold tabular-nums text-neutral-900 outline-none ring-1 ring-neutral-200/80 focus:ring-2 focus:ring-[#0047BB]/30',
                        selected.state === 'mismatch' && 'text-emerald-800',
                      )}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`inspector-solo-${selected.id}`}
                      className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500"
                    >
                      Solo value
                    </label>
                    <textarea
                      id={`inspector-solo-${selected.id}`}
                      key={`solo-${selected.id}`}
                      defaultValue={selected.soloValue}
                      rows={3}
                      className={cn(
                        'mt-2 w-full resize-y rounded-lg border-2 bg-white px-3 py-2.5 text-sm font-semibold tabular-nums outline-none focus:ring-2 focus:ring-[#0047BB]/30',
                        selected.state === 'mismatch'
                          ? 'border-red-300 text-red-700'
                          : 'border-neutral-200 text-neutral-900',
                      )}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                      Source snippet preview
                    </p>
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-600 ring-1 ring-neutral-200/80">
                      Page {selected.sourcePage}, Sect {selected.sourceSection}
                    </span>
                  </div>
                  <div className="rounded-lg bg-neutral-50 px-3 py-3 font-mono text-xs leading-relaxed text-neutral-700 ring-1 ring-neutral-200">
                    <SnippetWithHighlight
                      text={selected.snippet}
                      highlight={selected.snippetHighlight}
                    />
                  </div>
                </div>

                <div className="rounded-lg border border-sky-100 bg-sky-50/90 px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-800">
                    AI-generated causes
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-sky-950">
                    {selected.aiExplanation}
                  </p>
                </div>

                <div className="mt-auto shrink-0 border-t border-neutral-100 pt-4">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      className="rounded-lg border border-neutral-200 bg-white py-2.5 text-sm font-semibold text-neutral-800 shadow-sm hover:bg-neutral-50"
                    >
                      Create Issue
                    </button>
                    <button
                      type="button"
                      className="rounded-lg border border-neutral-200 bg-white py-2.5 text-sm font-semibold text-neutral-800 shadow-sm hover:bg-neutral-50"
                    >
                      Ignore
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  )
}
