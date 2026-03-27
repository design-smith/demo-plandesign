import confetti from 'canvas-confetti'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'

import { CheckGifOnce } from '@/components/CheckGifOnce'

function fireCelebration() {
  const defaults = { origin: { y: 0.65 } }

  function fire(particleRatio: number, opts: Parameters<typeof confetti>[0]) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(200 * particleRatio),
    })
  }

  fire(0.25, { spread: 26, startVelocity: 55 })
  fire(0.2, { spread: 60 })
  fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 })
  fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 })
  fire(0.1, { spread: 120, startVelocity: 45 })

  let extraBursts = 0
  const interval = window.setInterval(() => {
    fire(0.25, { spread: 26, startVelocity: 55 })
    extraBursts += 1
    if (extraBursts >= 3) window.clearInterval(interval)
  }, 250)
  return () => window.clearInterval(interval)
}

export default function CaseOutcomePage() {
  useEffect(() => {
    return fireCelebration()
  }, [])

  return (
    <div className="mx-auto flex min-h-full min-h-0 w-full max-w-lg flex-1 flex-col items-center justify-center bg-white px-6 py-12 text-center">
      <CheckGifOnce src="/check.gif" displaySize={120} className="shrink-0" />

      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-neutral-900">
        CASE VALIDATED
      </h1>

      <Link
        to="/"
        className="mt-10 text-sm font-semibold text-[#0047BB] hover:underline"
      >
        ← Back to dashboard
      </Link>
    </div>
  )
}
