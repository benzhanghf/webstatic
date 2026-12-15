import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LeaseMediaGallery } from '../../../components/lease-media-gallery'
import { BathIcon, BedIcon, CarIcon } from '../../../components/property-icons'
import {
  PROPERTY_TYPE_LABELS,
  RESIDENTIAL_SALES,
  saleAddressLine1,
  saleAddressLine2,
  saleFullAddress,
  salePriceLabel,
  salePriceRangeLabel,
  STATUS_BADGES,
  STATUS_LABELS,
  type SaleListing,
} from '../../listings'

export function generateStaticParams(): { id: string }[] {
  // output:export fails the whole build when a dynamic route generates zero params
  // (i.e. before the first listing is added in listings.ts), so emit a placeholder then —
  // its page isn't in RESIDENTIAL_SALES and renders the 404 below instead.
  if (RESIDENTIAL_SALES.length === 0) return [{ id: 'placeholder' }]
  return RESIDENTIAL_SALES.map((sale) => ({ id: sale.id }))
}

// Static export: only ids present in listings.ts get a page; everything else 404s.
export const dynamicParams = false

function getSale(id: string): SaleListing | undefined {
  return RESIDENTIAL_SALES.find((sale) => sale.id === id)
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const sale = getSale(id)
  if (!sale) return { title: 'Listing not found' }
  return {
    title: `${saleAddressLine1(sale)}, ${saleAddressLine2(sale)}`,
    description: sale.description.replace(/\n+/g, ' ').slice(0, 160),
  }
}

export default async function SaleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sale = getSale(id)
  if (!sale) notFound()

  const address = `${saleAddressLine1(sale)}, ${saleAddressLine2(sale)}`
  const dir = sale.imageDir
  const gallery = dir && sale.images.length > 0 ? sale.images.map((name) => `${dir}/${name}`) : []
  const floorPlanSrc = dir && sale.floorPlan ? `${dir}/${sale.floorPlan}` : null
  const mapQuery = encodeURIComponent(saleFullAddress(sale))

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link
        href="/sell/residential-for-sale"
        className="text-sm font-medium text-slate-500 hover:text-brand"
      >
        ← Residential for sale
      </Link>

      {/* Status chip above the address, portal-style — 'available' needs no badge. */}
      {sale.status !== 'available' && (
        <p className="mt-4">
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGES[sale.status]}`}
          >
            {STATUS_LABELS[sale.status]}
          </span>
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-start justify-between gap-x-8 gap-y-2">
        <h1 className="text-2xl font-bold text-brand sm:text-3xl">
          {saleAddressLine1(sale)}, {saleAddressLine2(sale)}
        </h1>
        <p className="text-2xl font-bold text-slate-900">{salePriceLabel(sale.price)}</p>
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
        {sale.bedrooms != null && (
          <span className="flex items-center gap-2">
            <BedIcon />
            <strong>{sale.bedrooms}</strong> bed
          </span>
        )}
        {sale.bathrooms != null && (
          <span className="flex items-center gap-2">
            <BathIcon />
            <strong>{sale.bathrooms}</strong> bath
          </span>
        )}
        {sale.carSpaces != null && (
          <span className="flex items-center gap-2">
            <CarIcon />
            <strong>{sale.carSpaces}</strong> car
          </span>
        )}
        {sale.internalAreaSqm != null && (
          <span className="text-sm text-slate-500">{sale.internalAreaSqm} m²</span>
        )}
        <span className="text-sm text-slate-500">{PROPERTY_TYPE_LABELS[sale.propertyType]}</span>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {sale.options && sale.options.length > 0 && (
            <section className="mb-10">
              <h2 className="text-xl font-semibold text-brand">Price options</h2>
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Option
                      </th>
                      <th scope="col" className="px-4 py-3 text-right font-semibold">
                        Price
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sale.options.map((option) => (
                      <tr key={option.label} className="border-t border-slate-100">
                        <td className="px-4 py-3 font-medium text-slate-700">{option.label}</td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-900">
                          {option.min != null && option.max != null
                            ? salePriceRangeLabel(option.min, option.max)
                            : (option.note ?? '—')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <h2 className="text-xl font-semibold text-brand">About this property</h2>
          {sale.description.split('\n\n').map((paragraph) => (
            <p key={paragraph.slice(0, 32)} className="mt-4 leading-relaxed text-slate-600">
              {paragraph}
            </p>
          ))}

          {sale.features.length > 0 && (
            <>
              <h2 className="mt-10 text-xl font-semibold text-brand">Property features</h2>
              <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {sale.features.map((feature) => (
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
            <h2 className="font-semibold text-brand">Sale details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Price</dt>
                <dd className="font-semibold text-slate-900">{salePriceLabel(sale.price)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Property type</dt>
                <dd className="font-semibold text-slate-900">
                  {PROPERTY_TYPE_LABELS[sale.propertyType]}
                </dd>
              </div>
              {sale.internalAreaSqm != null && (
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Internal area</dt>
                  <dd className="font-semibold text-slate-900">{sale.internalAreaSqm} m²</dd>
                </div>
              )}
              {sale.yearBuilt != null && (
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Year built</dt>
                  <dd className="font-semibold text-slate-900">{sale.yearBuilt}</dd>
                </div>
              )}
            </dl>
            {sale.externalUrl && (
              <a
                href={sale.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex items-center justify-center gap-1.5 rounded-lg border border-brand px-4 py-3 text-center text-sm font-semibold text-brand hover:bg-slate-50"
              >
                View listing on Domain
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7 17 17 7M9 7h8v8" />
                </svg>
              </a>
            )}
            <Link
              href="/contact"
              className="mt-3 block rounded-lg bg-brand px-4 py-3 text-center font-semibold text-white hover:bg-brand-light"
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
