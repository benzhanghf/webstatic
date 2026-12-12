import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'About us',
  description:
    'Central Point Realty Services — streamlining business for real estate agencies across Sydney since 2014.',
}

// Quick facts for the sidebar, all drawn from the company profile copy.
const HIGHLIGHTS = [
  {
    title: 'Established 2014',
    description: 'More than a decade helping agencies streamline business and raise their profile.',
  },
  {
    title: 'Real estate, legal & audit',
    description: 'A team whose cross-discipline expertise is second to none.',
  },
  {
    title: 'Across Sydney',
    description: 'Cost centre solutions for agents throughout the Sydney area.',
  },
]

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent">About us</p>
      <h1 className="mt-3 text-3xl font-bold text-brand sm:text-4xl">
        Streamlining the business of real estate since 2014
      </h1>

      {/* Opening statement — set larger as the page's lead. */}
      <p className="mt-6 max-w-3xl text-lg leading-relaxed text-slate-600">
        Central Point Realty Services was established in 2014 to streamline business and raise the
        profile for real estate agencies. Our team consists of professionals from real estate, legal
        and audit backgrounds and our expertise is second to none.
      </p>

      <div className="mt-12 grid gap-10 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <p className="leading-relaxed text-slate-600">
            We know the real estate business can be tedious. We have been providing real estate
            agents across Sydney with solutions for cost centre tasks such as property management,
            compliance inspections, and audits, allowing our clients to focus on generating revenue.
          </p>
          <p className="leading-relaxed text-slate-600">
            Central Point Realty Services is founded and run by people from diverse cultural
            backgrounds; we understand and respect the differences in how people live and do
            business. Therefore, we always prioritise our clients’ needs and offer tailored
            solutions to satisfy their needs, and help them achieve outstanding results.
          </p>
        </div>

        <dl className="space-y-4">
          {HIGHLIGHTS.map((highlight) => (
            <div key={highlight.title} className="rounded-xl bg-slate-50 p-5">
              <dt className="font-semibold text-brand">{highlight.title}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-slate-600">
                {highlight.description}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* The partnership invitation doubles as the page's call to action. */}
      <div className="mt-14 rounded-2xl bg-brand px-6 py-10 text-center sm:px-12">
        <h2 className="mx-auto max-w-2xl text-2xl font-bold text-white">
          Working together, the industry works better
        </h2>
        <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-slate-200">
          We look forward to working with real estate agents who are also client-oriented,
          tech-savvy and committed to continuous learning. Together we endeavour to bring greater
          efficiency, accessibility, sustainability and education to the Australian real estate
          industry.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/sell/sales-appraisal"
            className="rounded-lg bg-accent px-6 py-3 font-semibold text-brand hover:brightness-110"
          >
            Book a sales appraisal
          </Link>
          <Link
            href="/contact"
            className="rounded-lg border border-white/30 px-6 py-3 font-semibold text-white hover:bg-white/10"
          >
            Contact us
          </Link>
        </div>
      </div>
    </div>
  )
}
