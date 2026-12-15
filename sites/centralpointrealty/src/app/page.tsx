import Link from 'next/link'
import { LeaseCardSlider } from './components/lease-card-slider'
import { SaleCardSlider } from './components/sale-card-slider'
import { RESIDENTIAL_LEASES } from './lease/listings'
import { RESIDENTIAL_SALES } from './sell/listings'

const SERVICES = [
  {
    title: 'Buying',
    description:
      'From first inspections to final settlement, we help you find the right property at the right price.',
  },
  {
    title: 'Selling',
    description:
      'Accurate appraisals, sharp marketing and skilled negotiation to get the best result for your property.',
  },
  {
    title: 'Property management',
    description:
      'Reliable tenancy management, routine inspections and honest reporting — your investment, looked after.',
  },
]

export default function HomePage() {
  return (
    <>
      <section className="bg-brand text-white">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:py-28">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">
            Central Point Realty
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
            The central point for all your property needs
          </h1>
          <p className="mt-6 max-w-xl text-lg text-slate-200">
            Buying, selling or renting — our local team guides you through every step with honest
            advice and real market insight.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="rounded-lg bg-accent px-6 py-3 text-center font-semibold text-brand hover:brightness-110"
            >
              Book an appraisal
            </Link>
            <Link
              href="/about"
              className="rounded-lg border border-white/30 px-6 py-3 text-center font-semibold hover:bg-white/10"
            >
              About us
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16">
        <h2 className="text-2xl font-bold text-brand sm:text-3xl">What we do</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {SERVICES.map((service) => (
            <div
              key={service.title}
              className="rounded-xl border border-slate-200 p-6 shadow-sm transition hover:shadow-md"
            >
              <h3 className="text-lg font-semibold text-brand">{service.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{service.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured sale listings — hidden entirely until the first listing is added. */}
      {RESIDENTIAL_SALES.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 py-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-brand sm:text-3xl">Latest homes for sale</h2>
              <p className="mt-2 text-slate-600">
                Swipe through our newest listings, or view the full list.
              </p>
            </div>
            <Link
              href="/sell/residential-for-sale"
              className="hidden shrink-0 rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-slate-50 sm:block"
            >
              View all
            </Link>
          </div>
          <div className="mt-8">
            <SaleCardSlider sales={RESIDENTIAL_SALES.slice(0, 3)} />
          </div>
          <Link
            href="/sell/residential-for-sale"
            className="mt-4 inline-block text-sm font-semibold text-brand hover:underline sm:hidden"
          >
            View all homes →
          </Link>
        </section>
      )}

      {/* Featured lease listings — hidden entirely until the first listing is added. */}
      {RESIDENTIAL_LEASES.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 py-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-brand sm:text-3xl">Latest homes for lease</h2>
              <p className="mt-2 text-slate-600">
                Swipe through our newest residential listings, or view the full list.
              </p>
            </div>
            <Link
              href="/lease/residential-for-lease"
              className="hidden shrink-0 rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-slate-50 sm:block"
            >
              View all
            </Link>
          </div>
          <div className="mt-8">
            <LeaseCardSlider leases={RESIDENTIAL_LEASES.slice(0, 5)} />
          </div>
          <Link
            href="/lease/residential-for-lease"
            className="mt-4 inline-block text-sm font-semibold text-brand hover:underline sm:hidden"
          >
            View all homes →
          </Link>
        </section>
      )}

      <section className="mx-auto max-w-5xl px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-brand sm:text-3xl">
          Thinking about your next move?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-600">
          Talk to a team that knows the local market. We will give you a straight answer — no
          pressure, no jargon.
        </p>
        <Link
          href="/contact"
          className="mt-6 inline-block rounded-lg bg-brand px-8 py-3 font-semibold text-white hover:bg-brand-light"
        >
          Get in touch
        </Link>
      </section>
    </>
  )
}
