import Image from 'next/image'
import Link from 'next/link'
import {
  leaseAddressLine1,
  leaseAddressLine2,
  STATUS_BADGES,
  STATUS_LABELS,
  type ResidentialLease,
} from '../lease/listings'
import { FavouriteButton } from './favourite-button'
import { BathIcon, BedIcon, CarIcon } from './property-icons'

/** Portal-style listing card shared by the home-page slider and the lease grid. */
export function LeaseListingCard({ lease }: { lease: ResidentialLease }) {
  const href = `/lease/residential-for-lease/${lease.id}`
  const first = lease.images[0]
  const cover = lease.imageDir && first ? `${lease.imageDir}/${first}` : null

  return (
    <article
      className={`overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:shadow-md ${
        lease.status === 'leased' ? 'opacity-75' : ''
      }`}
    >
      <Link href={href} className="relative block">
        {cover ? (
          <Image
            src={cover}
            alt={`${leaseAddressLine1(lease)}, ${leaseAddressLine2(lease)}`}
            width={800}
            height={450}
            className="aspect-video w-full object-cover"
          />
        ) : (
          <div
            className="aspect-video w-full bg-gradient-to-br from-brand-light to-brand"
            aria-hidden="true"
          />
        )}
        {/* Available needs no badge — only flag the exceptions. */}
        {lease.status !== 'available' && (
          <span
            className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGES[lease.status]}`}
          >
            {STATUS_LABELS[lease.status]}
          </span>
        )}
      </Link>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={href} className="text-lg font-bold text-slate-900 hover:underline">
            ${lease.rentPerWeek.toLocaleString('en-AU')} per week
          </Link>
          <FavouriteButton id={lease.id} />
        </div>

        <Link href={href} className="mt-1 block text-slate-700 hover:underline">
          <p>{leaseAddressLine1(lease)},</p>
          <p>{leaseAddressLine2(lease)}</p>
        </Link>

        <div className="mt-3 flex items-center gap-4 text-sm text-slate-600">
          <span className="flex items-center gap-1.5">
            <BedIcon />
            {lease.bedrooms}
          </span>
          <span className="flex items-center gap-1.5">
            <BathIcon />
            {lease.bathrooms}
          </span>
          <span className="flex items-center gap-1.5">
            <CarIcon />
            {lease.carSpaces}
          </span>
        </div>
      </div>
    </article>
  )
}
