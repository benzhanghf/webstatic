import type { Metadata } from 'next'
import Link from 'next/link'
import { LeaseListingGrid } from '../../components/lease-listing-grid'
import { RESIDENTIAL_LEASES } from '../listings'

export const metadata: Metadata = {
  title: 'Residential for lease',
  description: 'Homes available to lease through Central Point Realty.',
}

export default function ResidentialForLeasePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-bold text-brand sm:text-4xl">Residential for lease</h1>
      <p className="mt-4 max-w-xl text-slate-600">
        A curated list of homes available to lease through Central Point Realty.
      </p>

      {RESIDENTIAL_LEASES.length === 0 ? (
        <div className="mt-10 rounded-xl bg-slate-50 p-10 text-center">
          <p className="font-semibold text-brand">No listings right now</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
            New properties are added regularly. Check back soon, or get in touch and tell us what
            you are looking for — we will let you know the moment something suitable comes up.
          </p>
        </div>
      ) : (
        <div className="mt-10">
          <LeaseListingGrid leases={RESIDENTIAL_LEASES} />
        </div>
      )}

      <div className="mt-14 rounded-2xl bg-brand px-6 py-10 text-center sm:px-12">
        <h2 className="text-2xl font-bold text-white">Looking for a place to call home?</h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-200">
          Tell us what you need and we will match you with the right property as soon as it hits the
          list.
        </p>
        <Link
          href="/contact"
          className="mt-6 inline-block rounded-lg bg-accent px-8 py-3 font-semibold text-brand hover:brightness-110"
        >
          Register your interest
        </Link>
      </div>
    </div>
  )
}
