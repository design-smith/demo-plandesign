import { FileTextIcon, MagnifyingGlassIcon, ReloadIcon } from '@radix-ui/react-icons'
import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

import { extractionDocumentMeta, extractionReviewFields } from '@/data/mock'
import { stripFileExtension } from '@/lib/utils'
import { useAppBanner } from '@/state/app-banner-context'
import type { ExtractionReviewField, ExtractionSectionKey } from '@/types/domain'

const BRAND = '#0047BB'

/** Preset fields users can add (same labels as typical plan doc extraction) */
const EXPECTED_FIELD_PRESETS: { sectionKey: ExtractionSectionKey; label: string }[] = [
  { sectionKey: 'pharmacy_networks', label: 'Pharmacy Network' },
  { sectionKey: 'copays', label: 'Retail Tier 1 Copay' },
  { sectionKey: 'copays', label: 'Mail Order Tier 2 Copay' },
  { sectionKey: 'copays', label: 'Brand Copay Tier 2' },
  { sectionKey: 'copays', label: 'Retail Tier 3 Copay' },
  { sectionKey: 'deductibles', label: 'Individual Deductible' },
  { sectionKey: 'deductibles', label: 'Family Deductible' },
  { sectionKey: 'deductibles', label: 'Out-of-pocket maximum' },
]

const SECTION_ORDER = [
  { key: 'pharmacy_networks' as const },
  { key: 'copays' as const },
  { key: 'deductibles' as const },
  { key: 'additional' as const },
] as const

type ExtractionLocationState = { files?: File[] }

function previewKind(file: File): 'pdf' | 'image' | 'other' {
  const n = file.name.toLowerCase()
  if (file.type === 'application/pdf' || n.endsWith('.pdf')) return 'pdf'
  if (file.type.startsWith('image/')) return 'image'
  return 'other'
}

function FieldRow({ field }: { field: ExtractionReviewField }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
        {field.label}
      </p>
      <input
        readOnly
        className="mt-2 w-full rounded-lg bg-white/90 px-3 py-2 text-sm font-medium text-neutral-900 outline-none transition"
        value={field.value}
      />
      <p className="mt-3 text-right text-[11px] tabular-nums text-neutral-400">
        Page {field.page}
      </p>
    </div>
  )
}

export default function DocumentExtractionPage() {
  const { caseId = 'demo' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { setBannerTrailing } = useAppBanner()
  const uploadedFiles = (location.state as ExtractionLocationState | null)?.files
  const hasUploads = Boolean(uploadedFiles?.length)

  const [caseName, setCaseName] = useState(() =>
    stripFileExtension(uploadedFiles?.[0]?.name ?? extractionDocumentMeta.fileName),
  )
  const [docIndex, setDocIndex] = useState(0)
  const [zoom, setZoom] = useState<number>(extractionDocumentMeta.zoomPct)
  const [extraFields, setExtraFields] = useState<ExtractionReviewField[]>([])
  const [addOpen, setAddOpen] = useState(false)
  const [presetChoice, setPresetChoice] = useState<string>('0')
  const [otherLabel, setOtherLabel] = useState('')
  const [newValue, setNewValue] = useState('')
  const [newPage, setNewPage] = useState('1')

  const totalDocs = hasUploads ? uploadedFiles!.length : 1
  const safeDocIndex = Math.min(Math.max(0, docIndex), Math.max(0, totalDocs - 1))

  const objectUrls = useMemo(() => {
    if (!uploadedFiles?.length) return []
    return uploadedFiles.map((f) => URL.createObjectURL(f))
  }, [uploadedFiles])

  useEffect(() => {
    return () => {
      for (const u of objectUrls) URL.revokeObjectURL(u)
    }
  }, [objectUrls])

  const currentFile = hasUploads ? uploadedFiles![safeDocIndex] : null
  const currentObjectUrl = hasUploads ? objectUrls[safeDocIndex] : null
  const displayFileName = currentFile?.name ?? extractionDocumentMeta.fileName

  const allFields = useMemo(
    () => [...extractionReviewFields, ...extraFields],
    [extraFields],
  )

  const fieldsBySection = useMemo(() => {
    const map = new Map<string, ExtractionReviewField[]>()
    for (const s of SECTION_ORDER) {
      map.set(s.key, allFields.filter((f) => f.sectionKey === s.key))
    }
    return map
  }, [allFields])

  function submitNewField(e: FormEvent) {
    e.preventDefault()
    const pageNum = Math.max(1, Math.floor(Number.parseInt(newPage, 10) || 1))
    const value = newValue.trim()
    if (!value) return

    let sectionKey: ExtractionSectionKey
    let label: string

    if (presetChoice === 'other') {
      label = otherLabel.trim()
      if (!label) return
      sectionKey = 'additional'
    } else {
      const idx = Number.parseInt(presetChoice, 10)
      const preset = EXPECTED_FIELD_PRESETS[idx]
      if (!preset) return
      sectionKey = preset.sectionKey
      label = preset.label
    }

    setExtraFields((prev) => [
      ...prev,
      {
        id: `added-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        sectionKey,
        label,
        value,
        page: pageNum,
      },
    ])
    setNewValue('')
    setNewPage('1')
    setOtherLabel('')
    setPresetChoice('0')
    setAddOpen(false)
  }

  const saveAndContinue = useCallback(() => {
    navigate(`/case/${caseId}/validation`, {
      state: { ...(location.state as object | undefined), caseName },
    })
  }, [caseId, navigate, location.state, caseName])

  useEffect(() => {
    setBannerTrailing(
      <>
        <input
          type="text"
          value={caseName}
          onChange={(e) => setCaseName(e.target.value)}
          className="min-w-[8rem] max-w-[min(100vw-12rem,22rem)] border-0 bg-transparent p-0 text-right text-sm font-semibold text-neutral-900 outline-none placeholder:text-neutral-400 sm:text-base"
          aria-label="Case name"
          placeholder="Case name"
        />
        <button
          type="button"
          onClick={saveAndContinue}
          className="rounded-lg px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 sm:px-4"
          style={{ backgroundColor: BRAND }}
        >
          Save and continue
        </button>
      </>,
    )
    return () => setBannerTrailing(null)
  }, [caseName, saveAndContinue, setBannerTrailing])

  return (
    <div className="flex min-h-full min-h-0 flex-1 flex-col bg-[#f4f4f5]">
      <div className="grid min-h-0 flex-1 grid-cols-1 divide-y divide-neutral-200 overflow-hidden lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        <section className="flex min-h-0 flex-1 flex-col bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50 px-3 py-2">
            <div className="flex flex-wrap items-center gap-1 text-xs font-medium text-neutral-600">
              <button
                type="button"
                className="rounded px-2 py-1 hover:bg-neutral-200/80 disabled:opacity-40"
                disabled={safeDocIndex <= 0}
                onClick={() => setDocIndex((i) => Math.max(0, i - 1))}
                aria-label="Previous document"
              >
                ‹
              </button>
              <span className="tabular-nums">
                DOCUMENT {safeDocIndex + 1} / {totalDocs}
              </span>
              <button
                type="button"
                className="rounded px-2 py-1 hover:bg-neutral-200/80 disabled:opacity-40"
                disabled={safeDocIndex >= totalDocs - 1}
                onClick={() => setDocIndex((i) => Math.min(totalDocs - 1, i + 1))}
                aria-label="Next document"
              >
                ›
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-1 text-xs">
                <button
                  type="button"
                  className="px-2 py-1 hover:bg-neutral-100"
                  onClick={() => setZoom((z) => Math.max(50, z - 10))}
                >
                  −
                </button>
                <span className="min-w-[3rem] text-center tabular-nums text-neutral-700">
                  {zoom}%
                </span>
                <button
                  type="button"
                  className="px-2 py-1 hover:bg-neutral-100"
                  onClick={() => setZoom((z) => Math.min(200, z + 10))}
                >
                  +
                </button>
              </div>
              <button
                type="button"
                className="rounded p-1.5 text-neutral-500 hover:bg-neutral-200/80"
                aria-label="Search in document"
              >
                <MagnifyingGlassIcon className="size-4" />
              </button>
              <button
                type="button"
                className="rounded px-2 py-1 text-xs font-semibold text-neutral-600 hover:bg-neutral-200/80"
                aria-label="Print document"
              >
                Print
              </button>
            </div>
          </div>
          <div className="flex flex-1 flex-col overflow-auto bg-[#f9fafb] p-4 sm:p-6">
            <div className="mb-4 flex flex-col items-center gap-1.5">
              <p className="text-center text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                {hasUploads ? displayFileName : 'Commercial HMO 500 Plan Document'}
              </p>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-neutral-400 transition hover:bg-neutral-200/50 hover:text-neutral-600"
                aria-label="Rerun extraction"
              >
                <ReloadIcon className="size-3.5 shrink-0 opacity-70" aria-hidden />
                Rerun extraction
              </button>
            </div>
            <div
              className="mx-auto w-full max-w-3xl origin-top"
              style={{
                transform: `scale(${zoom / 100})`,
                transformOrigin: 'top center',
              }}
            >
              {hasUploads && currentFile && currentObjectUrl ? (
                <div className="rounded border border-neutral-200 bg-white shadow-sm">
                  {previewKind(currentFile) === 'pdf' && (
                    <iframe
                      title={currentFile.name}
                      src={currentObjectUrl}
                      className="h-[min(70vh,800px)] w-full rounded border-0"
                    />
                  )}
                  {previewKind(currentFile) === 'image' && (
                    <img
                      src={currentObjectUrl}
                      alt={currentFile.name}
                      className="max-h-[min(70vh,800px)] w-full object-contain"
                    />
                  )}
                  {previewKind(currentFile) === 'other' && (
                    <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 p-8 text-center">
                      <FileTextIcon className="size-12 text-neutral-300" aria-hidden />
                      <p className="text-sm font-medium text-neutral-800">{currentFile.name}</p>
                      <p className="max-w-sm text-xs text-neutral-500">
                        Inline preview is not available for this file type. The file is attached to
                        this plan case for extraction and review.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mx-auto max-w-lg rounded border border-neutral-200 bg-white p-6 shadow-sm">
                  <div
                    className="font-serif leading-relaxed text-neutral-800"
                    style={{
                      fontFamily: 'Georgia, "Times New Roman", serif',
                      fontSize: `${0.875 * (zoom / 100)}rem`,
                    }}
                  >
                    <p className="mb-3 text-neutral-600">
                      Member cost-sharing for in-network benefits under the{' '}
                      <mark className="rounded-sm bg-sky-200/90 px-0.5 text-neutral-900">
                        National Preferred
                      </mark>{' '}
                      pharmacy network. Retail Tier 1 generic copayment is{' '}
                      <mark className="rounded-sm bg-sky-200/90 px-0.5 text-neutral-900">
                        $25.00
                      </mark>{' '}
                      per prescription; preferred brand Tier 2 is{' '}
                      <mark className="rounded-sm bg-sky-200/90 px-0.5 text-neutral-900">
                        $100.00
                      </mark>{' '}
                      where applicable.
                    </p>
                    <p className="mb-3 text-neutral-600">
                      Annual medical deductible (in-network):{' '}
                      <mark className="rounded-sm bg-sky-200/90 px-0.5 text-neutral-900">
                        $1,500
                      </mark>{' '}
                      individual; family deductible applies as described in Section
                      9.1.
                    </p>
                    <p className="text-xs text-neutral-400">
                      — Excerpt for preview; upload documents from New plan case to see your files
                      here.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#f9fafb]">
          <div className="border-b border-neutral-200 bg-white px-4 py-4 sm:px-5">
            <h2 className="text-[15px] font-semibold tracking-tight text-neutral-900">
              Extracted data
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Values pulled from the plan document. Add any fields that were missed.
            </p>
          </div>

          <div
            className="min-h-0 flex-1 overflow-y-auto bg-neutral-50 px-4 py-4 sm:px-5"
            style={{
              backgroundImage:
                'radial-gradient(circle at center, rgba(212, 212, 216, 0.25) 1px, transparent 1px)',
              backgroundSize: '12px 12px',
            }}
          >
            <div className="flex flex-col gap-6">
              {SECTION_ORDER.map((section) => {
                const rows = fieldsBySection.get(section.key) ?? []
                if (rows.length === 0) return null
                return (
                  <div key={section.key} className="flex flex-col gap-4">
                    {rows.map((field) => (
                      <FieldRow key={field.id} field={field} />
                    ))}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="shrink-0 border-t border-neutral-200 bg-white px-4 py-3 sm:px-5">
            {addOpen ? (
              <form
                onSubmit={submitNewField}
                className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50/80 p-3"
              >
                <div>
                  <label htmlFor="field-preset" className="text-[11px] font-semibold text-neutral-500">
                    Field
                  </label>
                  <select
                    id="field-preset"
                    value={presetChoice}
                    onChange={(e) => setPresetChoice(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-[#0047BB]/50"
                  >
                    {EXPECTED_FIELD_PRESETS.map((p, i) => (
                      <option key={`${p.label}-${i}`} value={String(i)}>
                        {p.label}
                      </option>
                    ))}
                    <option value="other">Other…</option>
                  </select>
                </div>
                {presetChoice === 'other' && (
                  <div>
                    <label htmlFor="field-other-label" className="text-[11px] font-semibold text-neutral-500">
                      Label
                    </label>
                    <input
                      id="field-other-label"
                      value={otherLabel}
                      onChange={(e) => setOtherLabel(e.target.value)}
                      placeholder="e.g. Specialty drug tier copay"
                      className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-[#0047BB]/50"
                    />
                  </div>
                )}
                <div>
                  <label htmlFor="field-value" className="text-[11px] font-semibold text-neutral-500">
                    Value
                  </label>
                  <input
                    id="field-value"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder="Extracted text"
                    className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-[#0047BB]/50"
                  />
                </div>
                <div>
                  <label htmlFor="field-page" className="text-[11px] font-semibold text-neutral-500">
                    Page
                  </label>
                  <input
                    id="field-page"
                    type="number"
                    min={1}
                    value={newPage}
                    onChange={(e) => setNewPage(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm tabular-nums text-neutral-900 outline-none focus:border-[#0047BB]/50"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAddOpen(false)
                      setOtherLabel('')
                      setNewValue('')
                      setNewPage('1')
                      setPresetChoice('0')
                    }}
                    className="flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-lg px-3 py-2 text-sm font-semibold text-white transition hover:opacity-95"
                    style={{ backgroundColor: BRAND }}
                  >
                    Add
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="w-full rounded-lg border-2 border-dashed border-[#0047BB]/35 bg-white px-4 py-3.5 text-sm font-semibold text-[#0047BB] transition hover:border-[#0047BB]/55 hover:bg-sky-50/50"
              >
                Add field
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
