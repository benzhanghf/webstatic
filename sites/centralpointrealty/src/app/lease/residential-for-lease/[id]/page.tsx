import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LeaseMediaGallery } from '../../../components/lease-media-gallery'
import { BathIcon, BedIcon, CarIcon } from '../../../components/property-icons'
import {
  PROPERTY_TYPE_LABELS,
  RESIDENTIAL_LEASES,
  STATUS_BADGES,
  STATUS_LABELS,
  formatAvailableFrom,
  leaseAddressLine1,
  leaseAddressLine2,
  leaseFullAddress,
  type ResidentialLease,
} from '../../listings'

export function generateStaticParams(): { id: string }[] {
  // output:export fails the whole build when a dynamic route generates zero params
  // (i.e. before the first listing is added in listings.ts), so emit a placeholder then —
  // its page isn't in RESIDENTIAL_LEASES and renders the 404 below instead.
  if (RESIDENTIAL_LEASES.length === 0) return [{ id: 'placeholder' }]
  return RESIDENTIAL_LEASES.map((lease) => ({ id: lease.id }))
}

// Static export: only ids present in listings.ts get a page; everything else 404s.
export const dynamicParams = false

function getLease(id: string): ResidentialLease | undefined {
  return RESIDENTIAL_LEASES.find((lease) => lease.id === id)
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const lease = getLease(id)
  if (!lease) return { title: 'Listing not found' }
  return {
    title: `${leaseAddressLine1(lease)}, ${leaseAddressLine2(lease)}`,
    description: lease.description.replace(/\n+/g, ' ').slice(0, 160),
  }
}

export default async function LeaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const lease = getLease(id)
  if (!lease) notFound()

  const address = `${leaseAddressLine1(lease)}, ${leaseAddressLine2(lease)}`
  const dir = lease.imageDir
  const gallery = dir && lease.images.length > 0 ? lease.images.map((name) => `${dir}/${name}`) : []
  const floorPlanSrc = dir && lease.floorPlan ? `${dir}/${lease.floorPlan}` : null
  const mapQuery = encodeURIComponent(leaseFullAddress(lease))

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link
        href="/lease/residential-for-lease"
        className="text-sm font-medium text-slate-500 hover:text-brand"
      >
        ← Residential for lease
      </Link>

      {/* Status chip above the address, portal-style — 'available' needs no badge. */}
      {lease.status !== 'available' && (
        <p className="mt-4">
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGES[lease.status]}`}
          >
            {STATUS_LABELS[lease.status]}
          </span>
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-start justify-between gap-x-8 gap-y-2">
        <h1 className="text-2xl font-bold text-brand sm:text-3xl">
          {leaseAddressLine1(lease)}, {leaseAddressLine2(lease)}
        </h1>
        <p className="text-2xl font-bold text-slate-900">
          ${lease.rentPerWeek.toLocaleString('en-AU')}
          <span className="ml-1.5 text-base font-semibold text-slate-500">per week</span>
        </p>
      </div>

      {gallery.length > 0 || floorPlanSrc ? (
        <div className="mt-6">
          <LeaseMediaGallery photos={gallery} floorPlan={floorPlanSrc ?? undefined} alt={address} />
        </div>
      ) : (
        <div
          className="mt-6 aspect-[16/10] w-full rounded-xl bg-gradient-to-br from-brand-light to-brand"
          aria-hidden="true"
        />
      )}

      {/* Fact strip, portal-style */}
      <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 border-y border-slate-200 py-4 text-slate-700">
        <span className="flex items-center gap-2">
          <BedIcon />
          <strong>{lease.bedrooms}</strong> bed
        </span>
        <span className="flex items-center gap-2">
          <BathIcon />
          <strong>{lease.bathrooms}</strong> bath
        </span>
        <span className="flex items-center gap-2">
          <CarIcon />
          <strong>{lease.carSpaces}</strong> car
        </span>
        <span className="text-sm text-slate-500">{PROPERTY_TYPE_LABELS[lease.propertyType]}</span>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-semibold text-brand">About this property</h2>
          {lease.description.split('\n\n').map((paragraph) => (
            <p key={paragraph.slice(0, 32)} className="mt-4 leading-relaxed text-slate-600">
              {paragraph}
            </p>
          ))}

          {lease.features.length > 0 && (
            <>
              <h2 className="mt-10 text-xl font-semibold text-brand">Property features</h2>
              <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {lease.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-slate-700">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="shrink-0 text-accent"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside>
          <div className="rounded-xl border border-slate-200 p-6">
            <h2 className="font-semibold text-brand">Lease details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Rent</dt>
                <dd className="font-semibold text-slate-900">
                  ${lease.rentPerWeek.toLocaleString('en-AU')} / week
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Bond</dt>
                <dd className="font-semibold text-slate-900">{lease.bondWeeks} weeks</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Available from</dt>
                <dd className="font-semibold text-slate-900">{formatAvailableFrom(lease)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Minimum lease</dt>
                <dd className="font-semibold text-slate-900">{lease.minTermMonths} months</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Furnishing</dt>
                {/* Omitting the field means the listing never stated it — don't claim
                    'unfurnished' on the site when we don't know. */}
                <dd className="font-semibold capitalize text-slate-900">
                  {lease.furnishing ?? 'not stated'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Pets</dt>
                <dd className="font-semibold text-slate-900">
                  {lease.petsAllowed ? 'Considered' : 'Not allowed'}
                </dd>
              </div>
            </dl>
            <Link
              href="/contact"
              className="mt-6 block rounded-lg bg-brand px-4 py-3 text-center font-semibold text-white hover:bg-brand-light"
            >
              Register your interest
            </Link>
          </div>
        </aside>
      </div>

      <section className="mt-14">
        <h2 className="text-xl font-semibold text-brand">Location</h2>
        <p className="mt-1 text-sm text-slate-500">{address}</p>
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
          <iframe
            title={`Map of ${address}`}
            src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[400px] w-full border-0"
          />
        </div>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block text-sm font-semibold text-brand hover:underline"
        >
          View on Google Maps →
        </a>
      </section>
    </div>
  )
}
