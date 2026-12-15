import Link from 'next/link'

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-brand">
            Central<span className="text-accent">Point</span>
            <span className="ml-1 text-sm font-medium text-slate-500">Realty</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            An independent local agency for buying, selling and property management.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Explore</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/" className="text-slate-600 hover:text-brand">
                Home
              </Link>
            </li>
            <li>
              <Link href="/sell/residential-for-sale" className="text-slate-600 hover:text-brand">
                Residential for sale
              </Link>
            </li>
            <li>
              <Link href="/sell/sales-appraisal" className="text-slate-600 hover:text-brand">
                Sales appraisal
              </Link>
            </li>
            <li>
              <Link href="/lease/residential-for-lease" className="text-slate-600 hover:text-brand">
                Residential for lease
              </Link>
            </li>
            <li>
              <Link href="/about" className="text-slate-600 hover:text-brand">
                About
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-slate-600 hover:text-brand">
                Contact
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Contact</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>
              <a href="tel:0283845393" className="hover:text-brand">
                02 8384 5393
              </a>
            </li>
            <li>info@centralpointrealty.com.au</li>
            <li>
              405, 10 Help St
              <br />
              Chatswood NSW 2067
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Central Point Realty Services Pty Ltd. All rights reserved.
      </div>
    </footer>
  )
}
