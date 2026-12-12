import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sales appraisal',
  description: 'Request a free, no-obligation sales appraisal for your property.',
}

const PROPERTY_TYPES = [
  'House',
  'Unit / apartment',
  'Townhouse',
  'Villa',
  'Duplex',
  'Land',
  'Acreage',
  'Other',
]

const STEPS = [
  {
    title: 'Tell us about your property',
    description: 'A couple of details in the form are all we need to get started.',
  },
  {
    title: 'We inspect and compare',
    description: 'We visit your property and review recent sales of similar homes nearby.',
  },
  {
    title: 'You get a straight answer',
    description: 'A clear written appraisal — what your property could sell for, and why.',
  },
]

export default function SalesAppraisalPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-bold text-brand sm:text-4xl">Request a sales appraisal</h1>
      <p className="mt-4 max-w-xl text-slate-600">
        Thinking of selling? Tell us about your property and we will arrange a free, no-obligation
        market appraisal.
      </p>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <div>
          <ol className="space-y-6">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                  {index + 1}
                </span>
                <div>
                  <h2 className="font-semibold text-brand">{step.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 rounded-xl bg-slate-50 p-5 text-sm leading-relaxed text-slate-600">
            Prefer to talk it through? Use the contact page and we will come back to you within one
            business day.
          </p>
        </div>

        {/* Static form markup only — a static export cannot handle submissions.
            Wire this up to a form service (Formspree, AWS API Gateway + SES, ...) before launch. */}
        <form className="space-y-4">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-slate-700">
              Full name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mobile" className="block text-sm font-medium text-slate-700">
                Mobile
              </label>
              <input
                id="mobile"
                name="mobile"
                type="tel"
                autoComplete="tel"
                required
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
            </div>
          </div>
          <div>
            <label htmlFor="propertyType" className="block text-sm font-medium text-slate-700">
              Property type
            </label>
            <select
              id="propertyType"
              name="propertyType"
              required
              defaultValue=""
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            >
              <option value="" disabled>
                Select a property type
              </option>
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="appraisalAddress" className="block text-sm font-medium text-slate-700">
              Appraisal address
            </label>
            <input
              id="appraisalAddress"
              name="appraisalAddress"
              type="text"
              autoComplete="street-address"
              placeholder="Street, suburb, postcode"
              required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <div>
            <label htmlFor="comments" className="block text-sm font-medium text-slate-700">
              Comments
            </label>
            <textarea
              id="comments"
              name="comments"
              rows={4}
              placeholder="Anything else we should know — renovations, timing, questions..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-light"
          >
            Request appraisal
          </button>
        </form>
      </div>
    </div>
  )
}
