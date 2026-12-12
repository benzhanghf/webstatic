'use client'

import { useEffect, useState } from 'react'

const STORAGE_KEY = 'cpr-saved-leases'

function parseSavedIds(raw: string | null): string[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === 'string')
      : []
  } catch {
    return []
  }
}

/** Portal-style save/star toggle. Persists to localStorage only — no backend. */
export function FavouriteButton({ id }: { id: string }) {
  const [saved, setSaved] = useState(false)

  // Read after mount so the server HTML and first client render agree (no hydration mismatch).
  useEffect(() => {
    setSaved(parseSavedIds(window.localStorage.getItem(STORAGE_KEY)).includes(id))
  }, [id])

  const toggle = () => {
    const current = parseSavedIds(window.localStorage.getItem(STORAGE_KEY))
    const next = current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setSaved(next.includes(id))
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? 'Remove property from saved list' : 'Save property'}
      className={saved ? 'p-1 text-accent' : 'p-1 text-slate-300 hover:text-accent'}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill={saved ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="12 2.5 15 8.6 21.7 9.6 16.8 14.3 18 21 12 17.8 6 21 7.2 14.3 2.3 9.6 9 8.6" />
      </svg>
    </button>
  )
}
