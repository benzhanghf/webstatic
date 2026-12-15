'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

interface NavChild {
  href: string
  label: string
}

interface NavItem {
  label: string
  /** Where the parent link itself goes (usually the first child's page). */
  href?: string
  children?: NavChild[]
}

const NAV: NavItem[] = [
  {
    label: 'Sell',
    href: '/sell/residential-for-sale',
    children: [
      { label: 'Residential for sale', href: '/sell/residential-for-sale' },
      { label: 'Sales appraisal', href: '/sell/sales-appraisal' },
    ],
  },
  {
    label: 'Lease',
    href: '/lease/residential-for-lease',
    children: [{ label: 'Residential for lease', href: '/lease/residential-for-lease' }],
  },
  { label: 'Contact us', href: '/contact' },
  { label: 'About us', href: '/about' },
]

function isActive(item: NavItem, pathname: string): boolean {
  return item.href === pathname || (item.children?.some((c) => c.href === pathname) ?? false)
}

function Chevron({ className }: { className?: string }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

export function Header() {
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const pathname = usePathname()

  const closeMobileMenu = () => {
    setOpen(false)
    setExpanded(null)
  }

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Central Point Realty home">
          <Image src="/logo.jpg" alt="" width={566} height={566} priority className="h-11 w-11" />
          <span className="text-lg font-bold text-brand">
            Central<span className="text-accent">Point</span>
            <span className="ml-1 text-sm font-medium text-slate-500">Realty</span>
          </span>
        </Link>

        {/* Desktop nav — dropdowns open on hover and keyboard focus (focus-within) */}
        <nav className="hidden items-center gap-7 sm:flex" aria-label="Main">
          {NAV.map((item) =>
            item.children ? (
              <div key={item.label} className="group relative">
                <Link
                  href={item.href ?? '#'}
                  aria-haspopup="true"
                  className={`flex items-center gap-1 py-2 ${
                    isActive(item, pathname)
                      ? 'font-semibold text-brand'
                      : 'font-medium text-slate-600 hover:text-brand'
                  }`}
                >
                  {item.label}
                  <Chevron className="transition-transform duration-150 group-hover:rotate-180" />
                </Link>
                {/* pt-1 bridges the gap to the panel so hover isn't lost crossing it */}
                <div className="invisible absolute left-0 top-full pt-1 opacity-0 transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <ul className="min-w-52 rounded-xl border border-slate-200 bg-white py-2 shadow-lg">
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          className={`block px-4 py-2 text-sm ${
                            pathname === child.href
                              ? 'bg-slate-50 font-semibold text-brand'
                              : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-brand'
                          }`}
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <Link
                key={item.label}
                href={item.href ?? '#'}
                className={
                  isActive(item, pathname)
                    ? 'font-semibold text-brand'
                    : 'font-medium text-slate-600 hover:text-brand'
                }
              >
                {item.label}
              </Link>
            ),
          )}
          <Link
            href="/contact"
            className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-light"
          >
            Get in touch
          </Link>
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 sm:hidden"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {open ? (
              <path d="M6 6 L18 18 M18 6 L6 18" />
            ) : (
              <path d="M4 7 H20 M4 12 H20 M4 17 H20" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile nav — parent items expand inline instead of hover */}
      {open && (
        <nav className="border-t border-slate-200 px-4 py-3 sm:hidden" aria-label="Main mobile">
          {NAV.map((item) =>
            item.children ? (
              <div key={item.label}>
                <button
                  type="button"
                  aria-expanded={expanded === item.label}
                  onClick={() =>
                    setExpanded((current) => (current === item.label ? null : item.label))
                  }
                  className={`flex w-full items-center justify-between py-2 ${
                    isActive(item, pathname)
                      ? 'font-semibold text-brand'
                      : 'font-medium text-slate-600'
                  }`}
                >
                  {item.label}
                  <Chevron
                    className={`transition-transform duration-150 ${
                      expanded === item.label ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {expanded === item.label && (
                  <ul className="ml-3 border-l border-slate-200 pl-3">
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          onClick={closeMobileMenu}
                          className={`block py-2 ${
                            pathname === child.href
                              ? 'font-semibold text-brand'
                              : 'font-medium text-slate-600 hover:text-brand'
                          }`}
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <Link
                key={item.label}
                href={item.href ?? '#'}
                onClick={closeMobileMenu}
                className={`block py-2 ${
                  isActive(item, pathname)
                    ? 'font-semibold text-brand'
                    : 'font-medium text-slate-600 hover:text-brand'
                }`}
              >
                {item.label}
              </Link>
            ),
          )}
          <Link
            href="/contact"
            onClick={closeMobileMenu}
            className="mb-1 mt-2 block rounded-lg bg-brand px-4 py-2 text-center text-sm font-semibold text-white"
          >
            Get in touch
          </Link>
        </nav>
      )}
    </header>
  )
}
