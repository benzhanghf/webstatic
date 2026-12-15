import Image from 'next/image'
import Link from 'next/link'
import {
  saleAddressLine1,
  saleAddressLine2,
  salePriceLabel,
  STATUS_BADGES,
  STATUS_LABELS,
  type SaleListing,
} from '../sell/listings'
import { FavouriteButton } from './favourite-button'
import { BathIcon, BedIcon, CarIcon } from './property-icons'

/** Portal-style listing card shared by the home-page slider and the sale grid. */
export function SaleListingCard({ sale }: { sale: SaleListing }) {
  const href = `/sell/residential-for-sale/${sale.id}`
  const first = sale.images[0]
  const cover = sale.imageDir && first ? `${sale.imageDir}/${first}` : null

  return (
    <article
      className={`overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:shadow-md ${
        sale.status === 'sold' ? 'opacity-75' : ''
      }`}
    >
      <Link href={href} className="relative block">
        {cover ? (
          <Image
            src={cover}
            alt={`${saleAddressLine1(sale)}, ${saleAddressLine2(sale)}`}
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
        {sale.status !== 'available' && (
          <span
            className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGES[sale.status]}`}
          >
            {STATUS_LABELS[sale.status]}
          </span>
        )}
      </Link>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={href} className="text-lg font-bold text-slate-900 hover:underline">
            {salePriceLabel(sale.price)}
          </Link>
          <FavouriteButton id={sale.id} />
        </div>

        <Link href={href} className="mt-1 block text-slate-700 hover:underline">
          <p>{saleAddressLine1(sale)},</p>
          <p>{saleAddressLine2(sale)}</p>
        </Link>

        <div className="mt-3 flex items-center gap-4 text-sm text-slate-600">
          {sale.bedrooms != null && (
            <span className="flex items-center gap-1.5">
              <BedIcon />
              {sale.bedrooms}
            </span>
          )}
          {sale.bathrooms != null && (
            <span className="flex items-center gap-1.5">
              <BathIcon />
              {sale.bathrooms}
            </span>
          )}
          {sale.carSpaces != null && (
            <span className="flex items-center gap-1.5">
              <CarIcon />
              {sale.carSpaces}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
