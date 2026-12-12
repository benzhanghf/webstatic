'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

interface LeaseMediaGalleryProps {
  /** Full photo srcs, in display order. */
  photos: string[]
  /** Full floor-plan src, when the listing has one. */
  floorPlan?: string
  /** Address, used for alt text. */
  alt: string
}

type LightboxState = { mode: 'photos' | 'floorplan'; index: number }

/**
 * Portal-style media block: main image with arrows and thumbnails, pill buttons that open
 * a full-screen lightbox over either the photo set or the floor plan. No lightbox library.
 */
export function LeaseMediaGallery({ photos, floorPlan, alt }: LeaseMediaGalleryProps) {
  const [index, setIndex] = useState(0)
  const [lightbox, setLightbox] = useState<LightboxState | null>(null)

  const items =
    lightbox === null ? [] : lightbox.mode === 'photos' ? photos : floorPlan ? [floorPlan] : []
  const current = lightbox !== null ? items[lightbox.index] : undefined

  const safeIndex = photos.length > 0 ? Math.min(index, photos.length - 1) : 0
  const main = photos[safeIndex]

  const stepMain = (delta: number): void =>
    setIndex((i) => (i + delta + photos.length) % photos.length)

  const stepLightbox = (delta: number): void =>
    setLightbox((lb) => {
      if (!lb) return lb
      const count = lb.mode === 'photos' ? photos.length : floorPlan ? 1 : 0
      if (count === 0) return lb
      return { ...lb, index: (lb.index + delta + count) % count }
    })

  // Touch swipe for the gallery and lightbox: a horizontal drag over the image steps
  // prev/next. The 48px threshold keeps plain taps from triggering it, and the containers
  // use touch-pan-y so vertical page scrolling still works.
  const swipeStartX = useRef<number | null>(null)

  const onSwipeStart = (clientX: number | undefined): void => {
    swipeStartX.current = clientX ?? null
  }

  const onSwipeEnd = (clientX: number | undefined, step: (delta: number) => void): void => {
    if (swipeStartX.current === null || clientX === undefined) return
    const delta = clientX - swipeStartX.current
    swipeStartX.current = null
    if (Math.abs(delta) >= 48) step(delta < 0 ? 1 : -1)
  }

  useEffect(() => {
    if (lightbox === null) return
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setLightbox(null)
      if (event.key === 'ArrowLeft') stepLightbox(-1)
      if (event.key === 'ArrowRight') stepLightbox(1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-bind per open/index so the handler sees fresh state
  }, [lightbox, photos.length, floorPlan])

  const pillClass =
    'flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-brand hover:text-brand'

  return (
    <div>
      {/* Main viewer */}
      <div
        className="relative touch-pan-y overflow-hidden rounded-xl bg-slate-100"
        onTouchStart={(event) => onSwipeStart(event.touches[0]?.clientX)}
        onTouchEnd={(event) => onSwipeEnd(event.changedTouches[0]?.clientX, stepMain)}
      >
        {main ? (
          <Image
            src={main}
            alt={`${alt} — photo ${safeIndex + 1} of ${photos.length}`}
            width={1600}
            height={1000}
            priority
            className="h-auto w-full max-h-[420px] object-cover"
          />
        ) : (
          <div
            className="aspect-[16/10] w-full bg-gradient-to-br from-brand-light to-brand"
            aria-hidden="true"
          />
        )}
        {main && photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => stepMain(-1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-700 shadow hover:bg-white"
            >
              <svg
                width="20"
                height="20"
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
            <button
              type="button"
              onClick={() => stepMain(1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-700 shadow hover:bg-white"
            >
              <svg
                width="20"
                height="20"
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
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
              {safeIndex + 1} / {photos.length}
            </span>
          </>
        )}
      </div>

      {/* Thumbnail strip */}
      {main && photos.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {photos.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === safeIndex}
              className={`shrink-0 overflow-hidden rounded-lg border-2 ${
                i === safeIndex
                  ? 'border-accent'
                  : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <Image src={src} alt="" width={160} height={100} className="h-16 w-24 object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Media buttons, portal-style */}
      <div className="mt-4 flex flex-wrap gap-3">
        {photos.length > 0 && (
          <button
            type="button"
            onClick={() => setLightbox({ mode: 'photos', index: safeIndex })}
            className={pillClass}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-4.35-4.35a1.5 1.5 0 0 0-2.12 0L5 20" />
            </svg>
            {photos.length} {photos.length === 1 ? 'Photo' : 'Photos'}
          </button>
        )}
        {floorPlan && (
          <button
            type="button"
            onClick={() => setLightbox({ mode: 'floorplan', index: 0 })}
            className={pillClass}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M3 9h18" />
              <path d="M9 21V9" />
            </svg>
            Floorplan
          </button>
        )}
      </div>

      {/* Full-screen lightbox */}
      {lightbox !== null && current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${lightbox.mode === 'photos' ? 'Photos' : 'Floor plan'} viewer`}
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/95"
        >
          <div className="flex items-center justify-between px-4 py-3 text-white sm:px-6">
            <p className="text-sm font-medium">
              {lightbox.index + 1} / {items.length}
              {lightbox.mode === 'floorplan' ? ' · Floor plan' : ''}
            </p>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              autoFocus
              aria-label="Close viewer"
              className="rounded-full p-2 hover:bg-white/10"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div
            className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center px-14 pb-6 sm:px-20"
            onClick={(event) => {
              if (event.target === event.currentTarget) setLightbox(null)
            }}
            onTouchStart={(event) => onSwipeStart(event.touches[0]?.clientX)}
            onTouchEnd={(event) => onSwipeEnd(event.changedTouches[0]?.clientX, stepLightbox)}
          >
            {/* Plain img: the lightbox needs natural sizing across mixed photo orientations. */}
            <img
              src={current}
              alt={`${alt} — ${lightbox.mode === 'photos' ? `photo ${lightbox.index + 1}` : 'floor plan'}`}
              className="max-h-full max-w-full object-contain"
            />
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  aria-label="Previous image"
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 sm:left-4"
                >
                  <svg
                    width="20"
                    height="20"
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
                <button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  aria-label="Next image"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 sm:right-4"
                >
                  <svg
                    width="20"
                    height="20"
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
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
