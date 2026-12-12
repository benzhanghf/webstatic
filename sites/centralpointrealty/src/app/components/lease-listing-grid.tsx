'use client'

import { useState } from 'react'
import type { ResidentialLease } from '../lease/listings'
import { LeaseListingCard } from './lease-listing-card'

// Catalogues stay small (well under 50 properties), so the grid shows the first row
// batch and one "Show more" reveals everything — no pagination.
const INITIAL_COUNT = 9

export function LeaseListingGrid({ leases }: { leases: ResidentialLease[] }) {
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? leases : leases.slice(0, INITIAL_COUNT)

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((lease) => (
          <LeaseListingCard key={lease.id} lease={lease} />
        ))}
      </div>

      {!showAll && leases.length > INITIAL_COUNT && (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="rounded-lg border border-brand px-8 py-3 font-semibold text-brand hover:bg-slate-50"
          >
            Show more ({leases.length - INITIAL_COUNT} more)
          </button>
        </div>
      )}
    </>
  )
}
