'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import type { Swiper as SwiperType } from 'swiper'

import 'swiper/css'

interface LeaseMediaGalleryProps {
  /** Full photo srcs, in display order. */
  photos: string[]
  /** Full floor-plan src, when the listing has one. */
  floorPlan?: string
  /** Address, used for alt text. */
  alt: string
}

type LightboxState = { mode: 'photos' | 'floorplan'; start: number }

/**
 * Portal-style media block built on Swiper: the main viewer and the full-screen lightbox
 * are both Swiper carousels (native touch dragging with drag-follow, mouse drag on
 * desktop), with pill buttons that open the lightbox over the photos or the floor plan.
 */
export function LeaseMediaGallery({ photos, floorPlan, alt }: LeaseMediaGalleryProps) {
  const [index, setIndex] = useState(0)
  const [lightbox, setLightbox] = useState<LightboxState | null>(null)
  const [lbIndex, setLbIndex] = useState(0)
  const mainSwiper = useRef<SwiperType | null>(null)
  const lightboxSwiper = useRef<SwiperType | null>(null)

  const items =
    lightbox === null ? [] : lightbox.mode === 'photos' ? photos : floorPlan ? [floorPlan] : []
  const current = lightbox !== null ? items[lbIndex] : undefined
  // Callbacks below can't read the narrowed `lightbox`, so capture what they need.
  const lightboxStart = lightbox?.start ?? 0

  const safeIndex = photos.length > 0 ? Math.min(index, photos.length - 1) : 0
  const main = photos[safeIndex]

  useEffect(() => {
    if (lightbox === null) return
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setLightbox(null)
      if (event.key === 'ArrowLeft') lightboxSwiper.current?.slidePrev()
      if (event.key === 'ArrowRight') lightboxSwiper.current?.slideNext()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [lightbox])

  const pillClass =
    'flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-brand hover:text-brand'

  const arrowClass =
    'absolute top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-700 shadow hover:bg-white'

  return (
    <div>
      {/* Main viewer */}
      <div className="relative overflow-hidden rounded-xl bg-slate-100">
        {main ? (
          <Swiper
            onSwiper={(swiper) => {
              mainSwiper.current = swiper
            }}
            onSlideChange={(swiper) => setIndex(swiper.activeIndex)}
            slidesPerView={1}
            spaceBetween={0}
          >
            {photos.map((src, i) => (
              <SwiperSlide key={src}>
                <Image
                  src={src}
                  alt={`${alt} — photo ${i + 1} of ${photos.length}`}
                  width={1600}
                  height={1000}
                  priority={i === 0}
                  className="h-auto w-full max-h-[420px] object-cover"
                />
              </SwiperSlide>
            ))}
          </Swiper>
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
              onClick={() => mainSwiper.current?.slidePrev()}
              aria-label="Previous photo"
              className={`${arrowClass} left-3`}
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
              onClick={() => mainSwiper.current?.slideNext()}
              aria-label="Next photo"
              className={`${arrowClass} right-3`}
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
            <span className="absolute bottom-3 right-3 z-10 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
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
              onClick={() => {
                mainSwiper.current?.slideTo(i)
                setIndex(i)
              }}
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
            onClick={() => {
              setLightbox({ mode: 'photos', start: safeIndex })
              setLbIndex(safeIndex)
            }}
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
            onClick={() => {
              setLightbox({ mode: 'floorplan', start: 0 })
              setLbIndex(0)
            }}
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
              {lbIndex + 1} / {items.length}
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
          <div className="relative min-h-0 flex-1 px-14 pb-6 sm:px-20">
            <Swiper
              onSwiper={(swiper) => {
                lightboxSwiper.current = swiper
                setLbIndex(lightboxStart)
              }}
              onSlideChange={(swiper) => setLbIndex(swiper.activeIndex)}
              initialSlide={lightbox.start}
              slidesPerView={1}
              spaceBetween={0}
              className="h-full"
            >
              {items.map((src, i) => (
                <SwiperSlide key={src} className="flex items-center justify-center">
                  {/* Plain img: the lightbox needs natural sizing across mixed photo orientations. */}
                  <img
                    src={src}
                    alt={`${alt} — ${lightbox.mode === 'photos' ? `photo ${i + 1}` : 'floor plan'}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </SwiperSlide>
              ))}
            </Swiper>
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => lightboxSwiper.current?.slidePrev()}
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
                  onClick={() => lightboxSwiper.current?.slideNext()}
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
