import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with Central Point Realty.',
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-bold text-brand sm:text-4xl">Contact us</h1>
      <p className="mt-4 max-w-xl text-slate-600">
        Ask a question, book an appraisal or request a rental review — we will get back to you
        within one business day.
      </p>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <div>
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="font-semibold text-brand">Phone</dt>
              <dd className="mt-1 text-slate-600">
                <a href="tel:0283845393" className="hover:text-brand">
                  02 8384 5393
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-brand">Email</dt>
              <dd className="mt-1 text-slate-600">info@centralpointrealty.com.au</dd>
            </div>
            <div>
              <dt className="font-semibold text-brand">Office</dt>
              <dd className="mt-1 text-slate-600">
                405, 10 Help St
                <br />
                Chatswood NSW 2067
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-brand">Opening hours</dt>
              <dd className="mt-1 text-slate-600">
                Monday to Friday, 9am – 5pm
                <br />
                Saturday by appointment
              </dd>
            </div>
          </dl>
        </div>

        {/* Static form markup only — a static export cannot handle submissions.
            Wire this up to a form service (Formspree, AWS API Gateway + SES, ...) before launch. */}
        <form className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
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
              required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <div>
            <label htmlFor="message" className="block text-sm font-medium text-slate-700">
              Message
            </label>
            <textarea
              id="message"
              name="message"
              rows={5}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-light"
          >
            Send message
          </button>
        </form>
      </div>
    </div>
  )
}
