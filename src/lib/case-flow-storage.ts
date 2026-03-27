const KEY_PREFIX = 'plandesign-case-flow'

export function getVisitedValidation(caseId: string): boolean {
  try {
    const raw = sessionStorage.getItem(`${KEY_PREFIX}:${caseId}`)
    if (!raw) return false
    const parsed = JSON.parse(raw) as { visitedValidation?: boolean }
    return Boolean(parsed.visitedValidation)
  } catch {
    return false
  }
}

export function markVisitedValidation(caseId: string) {
  try {
    sessionStorage.setItem(
      `${KEY_PREFIX}:${caseId}`,
      JSON.stringify({ visitedValidation: true }),
    )
  } catch {
    /* ignore quota */
  }
}
