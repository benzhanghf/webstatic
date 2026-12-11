import Link from 'next/link'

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

const LISTINGS = [
  { address: '12 Example Street', suburb: 'Springfield QLD', price: 'Offers over $650,000' },
  { address: '8 Sample Avenue', suburb: 'Midtown QLD', price: 'Contact agent' },
  { address: '45 Pilot Lane', suburb: 'Riverside QLD', price: 'For lease $520/wk' },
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

      <section className="bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="text-2xl font-bold text-brand sm:text-3xl">Current listings</h2>
          <p className="mt-2 text-slate-600">
            {/* TODO: replace with the client's real listings (or a feed) before launch. */}A
            snapshot of what is on offer right now.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {LISTINGS.map((listing) => (
              <div
                key={listing.address}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div
                  className="h-36 bg-gradient-to-br from-brand-light to-brand"
                  aria-hidden="true"
                />
                <div className="p-5">
                  <h3 className="font-semibold text-slate-900">{listing.address}</h3>
                  <p className="text-sm text-slate-500">{listing.suburb}</p>
                  <p className="mt-2 text-sm font-semibold text-accent">{listing.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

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
