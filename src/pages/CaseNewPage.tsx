import { UploadIcon } from '@radix-ui/react-icons'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const BRAND = '#0047BB'

const ACCEPT =
  '.pdf,.xlsx,.xls,.csv,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv'

function dedupeFiles(existing: File[], incoming: File[]): File[] {
  const key = (f: File) => `${f.name}-${f.size}-${f.lastModified}`
  const seen = new Set(existing.map(key))
  const out = [...existing]
  for (const f of incoming) {
    const k = key(f)
    if (!seen.has(k)) {
      seen.add(k)
      out.push(f)
    }
  }
  return out
}

export default function CaseNewPage() {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])

  function startCase() {
    if (files.length === 0) return
    const caseId = `case-${Date.now()}`
    navigate(`/case/${caseId}/extraction`, {
      state: { files },
    })
  }

  return (
    <div className="flex min-h-full min-h-0 flex-1 flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-2xl">
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              inputRef.current?.click()
            }
          }}
          onDragOver={(e) => {
            e.preventDefault()
            e.dataTransfer.dropEffect = 'copy'
          }}
          onDrop={(e) => {
            e.preventDefault()
            const incoming = Array.from(e.dataTransfer.files)
            if (incoming.length) setFiles((prev) => dedupeFiles(prev, incoming))
          }}
          className="cursor-pointer rounded-xl border-2 border-dashed border-neutral-200 bg-white p-10 text-center shadow-sm transition hover:border-[#0047BB]/40 hover:bg-neutral-50/80"
          aria-label="Upload plan documents — click or drop files"
        >
          <UploadIcon className="mx-auto size-10 text-neutral-300" aria-hidden />
          <p className="mt-3 text-sm font-medium text-neutral-700">
            Drop files here or click to upload
          </p>
          {files.length > 0 && (
            <ul className="mt-4 max-h-40 space-y-1 overflow-y-auto text-left text-sm text-neutral-600">
              {files.map((f) => (
                <li key={`${f.name}-${f.size}-${f.lastModified}`} className="truncate" title={f.name}>
                  {f.name}
                </li>
              ))}
            </ul>
          )}
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            multiple
            className="hidden"
            onChange={(e) => {
              const next = Array.from(e.target.files ?? [])
              if (next.length) setFiles(next)
              e.target.value = ''
            }}
          />
        </div>

        {files.length > 0 && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={startCase}
              className="rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
              style={{ backgroundColor: BRAND }}
            >
              Continue to extraction
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
