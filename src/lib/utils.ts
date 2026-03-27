import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Removes the last file extension (e.g. `.pdf`) for display as a case or document title. */
export function stripFileExtension(filename: string): string {
  const trimmed = filename.trim()
  const dot = trimmed.lastIndexOf('.')
  if (dot <= 0) return trimmed
  return trimmed.slice(0, dot) || trimmed
}
