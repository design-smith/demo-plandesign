/* eslint-disable react-refresh/only-export-components -- context + hook pair */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

type AppBannerContextValue = {
  setBannerTrailing: (node: ReactNode | null) => void
  trailing: ReactNode | null
}

const AppBannerContext = createContext<AppBannerContextValue | null>(null)

export function AppBannerProvider({ children }: { children: ReactNode }) {
  const [trailing, setTrailing] = useState<ReactNode | null>(null)

  const setBannerTrailing = useCallback((node: ReactNode | null) => {
    setTrailing(node)
  }, [])

  const value = useMemo(
    () => ({ setBannerTrailing, trailing }),
    [setBannerTrailing, trailing],
  )

  return (
    <AppBannerContext.Provider value={value}>{children}</AppBannerContext.Provider>
  )
}

export function useAppBanner() {
  const ctx = useContext(AppBannerContext)
  if (!ctx) {
    throw new Error('useAppBanner must be used within AppBannerProvider')
  }
  return ctx
}
