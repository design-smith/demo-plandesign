import { Link, Outlet, useLocation, useMatch } from 'react-router-dom'

import { cn } from '@/lib/utils'

import { CaseFlowStepper } from '@/components/case/CaseFlowStepper'
import { useAppBanner } from '@/state/app-banner-context'

const BRAND = '#0047BB'

/**
 * One global banner on every route: product title, optional flow steps, optional trailing actions.
 */
export function AppShell() {
  const location = useLocation()
  const { trailing } = useAppBanner()

  const showCaseFlow =
    location.pathname === '/case/new' ||
    /^\/case\/[^/]+\/extraction\/?$/.test(location.pathname) ||
    /^\/case\/[^/]+\/validation\/?$/.test(location.pathname)

  const matchValidation = useMatch('/case/:caseId/validation')
  const validationCaseId = matchValidation?.params.caseId
  const matchOutcome = useMatch('/case/:caseId/outcome')

  return (
    <div
      className={cn(
        'flex h-dvh min-h-0 flex-col overflow-hidden',
        matchOutcome ? 'bg-white' : 'bg-[#f4f4f5]',
      )}
    >
      <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-neutral-200 bg-white px-4 py-3 sm:gap-x-4 sm:px-6">
        <Link
          to="/"
          className="shrink-0 text-[15px] font-semibold tracking-tight text-neutral-900 hover:text-neutral-700"
        >
          AI Plan Design
        </Link>

        <div
          className={cn(
            'flex min-w-0 flex-1 justify-center',
            showCaseFlow ? 'px-0 sm:px-1' : 'px-1 sm:px-2',
          )}
        >
          {showCaseFlow ? (
            <CaseFlowStepper />
          ) : (
            <div className="h-10 w-full max-w-lg" aria-hidden />
          )}
        </div>

        <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-2">
          {validationCaseId ? (
            <>
              <Link
                to={`/case/${validationCaseId}/outcome`}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 sm:px-4"
                style={{ backgroundColor: BRAND }}
              >
                Save
              </Link>
              <button
                type="button"
                className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-semibold text-neutral-800 shadow-sm transition hover:bg-neutral-50 sm:px-4"
              >
                Revalidate
              </button>
            </>
          ) : (
            trailing
          )}
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <Outlet />
      </div>
    </div>
  )
}
