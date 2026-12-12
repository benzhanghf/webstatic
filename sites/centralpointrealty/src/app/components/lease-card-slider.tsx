'use client'

import { useRef, useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import type { Swiper as SwiperType } from 'swiper'
import type { ResidentialLease } from '../lease/listings'
import { LeaseListingCard } from './lease-listing-card'

import 'swiper/css'

/**
 * Portal-style card slider built on Swiper: real touch sliding on phones/tablets plus
 * mouse dragging on desktop (grabCursor). The gutter arrows are a desktop convenience —
 * they only render when there is a slide to move towards.
 */
export function LeaseCardSlider({ leases }: { leases: ResidentialLease[] }) {
  const swiperRef = useRef<SwiperType | null>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const updateEnds = (swiper: SwiperType): void => {
    setAtStart(swiper.isBeginning)
    setAtEnd(swiper.isEnd)
  }

  const arrowClass =
    'absolute top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-white p-2.5 text-slate-700 shadow-md ring-1 ring-slate-200 hover:bg-slate-50 lg:block'

  return (
    // The gutters are reserved by the wrapper padding, so the arrows sit beside the cards.
    <div className="relative lg:px-12">
      <Swiper
        onSwiper={(swiper) => {
          swiperRef.current = swiper
          updateEnds(swiper)
        }}
        onSlideChange={updateEnds}
        onResize={updateEnds}
        slidesPerView={1.15}
        spaceBetween={20}
        grabCursor
        breakpoints={{
          640: { slidesPerView: 2 },
          1024: { slidesPerView: 3 },
        }}
      >
        {leases.map((lease) => (
          <SwiperSlide key={lease.id}>
            <LeaseListingCard lease={lease} />
          </SwiperSlide>
        ))}
      </Swiper>

      {atStart ? null : (
        <button
          type="button"
          onClick={() => swiperRef.current?.slidePrev()}
          aria-label="Previous properties"
          className={`${arrowClass} left-0`}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      )}
      {atEnd ? null : (
        <button
          type="button"
          onClick={() => swiperRef.current?.slideNext()}
          aria-label="More properties"
          className={`${arrowClass} right-0`}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      )}
    </div>
  )
}
