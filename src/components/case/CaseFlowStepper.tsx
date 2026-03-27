import { useLayoutEffect, useMemo } from 'react'
import { useLocation, useMatch, useNavigate } from 'react-router-dom'

import { getVisitedValidation, markVisitedValidation } from '@/lib/case-flow-storage'
import { cn } from '@/lib/utils'

const BRAND = '#0047BB'

/**
 * Extraction → Validation steps (centered, card-style controls).
 * Lives inside the global app banner.
 */
export function CaseFlowStepper() {
  const location = useLocation()
  const navigate = useNavigate()
  const matchNew = useMatch('/case/new')
  const matchExtraction = useMatch('/case/:caseId/extraction')
  const matchValidation = useMatch('/case/:caseId/validation')

  const isNew = Boolean(matchNew)
  const isExtraction = Boolean(matchExtraction)
  const isValidation = Boolean(matchValidation)
  const caseId = matchExtraction?.params.caseId ?? matchValidation?.params.caseId

  const hasVisitedValidation = caseId ? getVisitedValidation(caseId) : false

  useLayoutEffect(() => {
    if (isValidation && caseId) markVisitedValidation(caseId)
  }, [isValidation, caseId])

  const extractionNavigable = Boolean(caseId && isValidation)
  const validationNavigable = Boolean(
    caseId && hasVisitedValidation && !isValidation,
  )

  const extractionState = useMemo(() => {
    if (isValidation) return 'complete'
    if (isNew || isExtraction) return 'current'
    return 'upcoming'
  }, [isExtraction, isNew, isValidation])

  const validationState = useMemo(() => {
    if (isValidation) return 'current'
    if (hasVisitedValidation) return 'complete'
    return 'upcoming'
  }, [isValidation, hasVisitedValidation])

  const connectorFull = isValidation || hasVisitedValidation
  const connectorInProgress = (isNew || isExtraction) && !connectorFull

  function goExtraction() {
    if (!extractionNavigable || !caseId) return
    navigate(`/case/${caseId}/extraction`, { state: location.state })
  }

  function goValidation() {
    if (!validationNavigable || !caseId) return
    navigate(`/case/${caseId}/validation`, { state: location.state })
  }

  return (
    <div className="mx-auto flex w-full max-w-lg items-center justify-center gap-1 sm:gap-2">
      <button
        type="button"
        onClick={goExtraction}
        aria-disabled={!extractionNavigable}
        className={cn(
          'flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-left transition sm:gap-2',
          extractionNavigable ? 'cursor-pointer hover:bg-neutral-50' : 'cursor-default',
        )}
        aria-current={isNew || isExtraction ? 'step' : undefined}
      >
        <span
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums text-white transition',
            extractionState === 'current' && 'ring-2 ring-[#0047BB]/30',
            extractionState === 'upcoming' && 'bg-neutral-200 text-neutral-600 ring-0',
          )}
          style={
            extractionState === 'upcoming'
              ? undefined
              : { backgroundColor: BRAND }
          }
        >
          1
        </span>
        <span
          className={cn(
            'min-w-0 text-sm font-semibold',
            extractionState === 'current' && 'text-neutral-900',
            extractionState === 'complete' && 'text-neutral-800',
            extractionState === 'upcoming' && 'text-neutral-500',
          )}
        >
          Extraction
        </span>
      </button>

      <div
        className="h-0.5 w-10 shrink-0 rounded-full sm:w-16"
        style={
          connectorFull
            ? { backgroundColor: BRAND }
            : connectorInProgress
              ? {
                  background:
                    'linear-gradient(90deg, #0047BB 0%, #0047BB 35%, #e5e5e5 65%, #e5e5e5 100%)',
                }
              : { backgroundColor: '#e5e5e5' }
        }
        aria-hidden
      />

      <button
        type="button"
        onClick={goValidation}
        aria-disabled={!validationNavigable}
        className={cn(
          'flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-left transition sm:gap-2',
          validationNavigable ? 'cursor-pointer hover:bg-neutral-50' : 'cursor-default',
        )}
        aria-current={isValidation ? 'step' : undefined}
      >
        <span
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums transition',
            validationState === 'current' && 'text-white ring-2 ring-[#0047BB]/30',
            validationState === 'complete' && 'text-white',
            validationState === 'upcoming' && 'bg-neutral-200 text-neutral-600',
          )}
          style={
            validationState === 'upcoming'
              ? undefined
              : { backgroundColor: BRAND }
          }
        >
          2
        </span>
        <span
          className={cn(
            'min-w-0 text-sm font-semibold',
            validationState === 'current' && 'text-neutral-900',
            validationState === 'complete' && 'text-neutral-800',
            validationState === 'upcoming' && 'text-neutral-500',
          )}
        >
          Validation
        </span>
      </button>
    </div>
  )
}
