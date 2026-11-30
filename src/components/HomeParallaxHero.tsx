'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import Link from 'next/link'

import { siteImages } from '@/constants/siteImages'

type HomeParallaxHeroProps = {
  description?: string
  eyebrow?: string
  imageUrl?: string
  videoUrl?: string
  primaryHref?: string
  primaryLabel?: string
  secondaryHref?: string
  secondaryLabel?: string
  title?: string
  compactOnMobile?: boolean
}

export function HomeParallaxHero({
  description = 'Buy, rent, or lease distinctive homes, villas, and land with local guidance and private advisory.',
  eyebrow = 'Coastline Realty · Sri Lanka',
  imageUrl = siteImages.beach,
  videoUrl,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
  title = 'Sri Lankan property, clearly curated.',
  compactOnMobile = false,
}: HomeParallaxHeroProps) {
  const [offset, setOffset] = useState(0)
  const [motionAllowed, setMotionAllowed] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setMotionAllowed(!preference.matches)
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!motionAllowed) return

    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setOffset(window.scrollY * 0.22))
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [motionAllowed])

  const togglePlayback = async () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      try {
        await video.play()
      } catch {
        setIsPlaying(false)
      }
    } else {
      video.pause()
    }
  }

  return (
    <section
      className={`relative overflow-hidden bg-[#073f4d] text-white ${compactOnMobile ? 'min-h-[30rem] md:min-h-[calc(100vh-12rem)]' : 'min-h-[calc((100svh-4.75rem)*0.75)] md:min-h-[calc(100vh-12rem)]'}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -top-16 h-[calc(100%+8rem)] bg-cover bg-center will-change-transform md:-top-24 md:h-[calc(100%+12rem)]"
        style={{
          backgroundImage: `url(${imageUrl})`,
          transform: `translate3d(0, ${motionAllowed ? offset : 0}px, 0) scale(1.06)`,
        }}
      >
        {videoUrl && motionAllowed && !videoFailed ? (
          <video
            ref={videoRef}
            aria-hidden="true"
            autoPlay
            className="h-full w-full object-cover object-center"
            loop
            muted
            playsInline
            poster={imageUrl}
            preload="metadata"
            onError={() => {
              setVideoFailed(true)
              setIsPlaying(false)
            }}
            onPause={() => setIsPlaying(false)}
            onPlaying={() => setIsPlaying(true)}
          >
            <source src={videoUrl} type="video/webm" />
          </video>
        ) : null}
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,63,77,0.08)_0%,rgba(7,63,77,0.32)_38%,rgba(7,63,77,0.92)_100%)] md:bg-[linear-gradient(90deg,rgba(7,63,77,0.2),rgba(7,63,77,0.42)),linear-gradient(0deg,rgba(7,63,77,0.86),rgba(7,63,77,0.05)_52%,rgba(7,63,77,0.18))]" />
      <div
        className={`container relative flex items-center justify-start ${compactOnMobile ? 'min-h-[30rem] pb-16 pt-28 md:min-h-[calc(100vh-12rem)] md:justify-end md:py-16' : 'min-h-[calc((100svh-4.75rem)*0.75)] items-end pb-8 pt-8 md:min-h-[calc(100vh-12rem)] md:items-center md:justify-end md:py-16'}`}
      >
        <div className="max-w-[34rem] text-left text-white md:max-w-3xl md:bg-[#fbfaf7]/92 md:p-10 md:text-[#073f4d] md:shadow-[0_24px_90px_rgba(0,0,0,0.22)] md:backdrop-blur">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-white/78 md:text-base md:font-semibold md:normal-case md:tracking-normal md:text-[#123f4b]/80">
            {eyebrow}
          </p>
          <h1 className="font-serif text-[clamp(2.75rem,10vw,3.4rem)] leading-[0.98] tracking-[-0.055em] text-balance drop-shadow-[0_3px_18px_rgba(0,0,0,0.28)] md:text-7xl md:leading-[0.98] md:tracking-[-0.055em] md:drop-shadow-none">
            {title}
          </h1>
          <h2 className="mt-5 max-w-[31rem] font-sans text-base leading-7 text-white/86 md:mt-6 md:max-w-2xl md:text-2xl md:leading-8 md:text-[#26383d]/86">
            {description}
          </h2>
          {primaryHref && primaryLabel ? (
            <div className="mt-7 flex flex-col gap-3 sm:flex-row md:mt-8">
              <Link
                className="inline-flex items-center justify-center rounded-sm bg-white px-7 py-4 text-center text-sm font-extrabold uppercase tracking-[0.16em] text-[#073f4d] shadow-[0_16px_34px_rgba(0,0,0,0.24)] transition duration-300 md:hover:-translate-y-0.5 md:bg-gradient-to-r md:from-[#073f4d] md:to-[#0b5264] md:text-white md:shadow-[0_14px_30px_rgba(7,63,77,0.28)] md:ring-1 md:ring-white/20 md:hover:shadow-[0_18px_42px_rgba(7,63,77,0.36)]"
                href={primaryHref}
              >
                {primaryLabel}
              </Link>
            </div>
          ) : null}
          {secondaryHref && secondaryLabel ? (
            <p className="mt-5 text-sm font-semibold text-white/86 md:text-[#26383d]/75">
              Need guidance?{' '}
              <Link
                className="font-extrabold text-white underline decoration-white/35 underline-offset-4 transition md:hover:decoration-white md:text-[#073f4d] md:decoration-[#073f4d]/25 md:hover:decoration-[#073f4d]"
                href={secondaryHref}
              >
                {secondaryLabel} <span aria-hidden="true">→</span>
              </Link>
            </p>
          ) : null}
        </div>
      </div>
      {videoUrl && motionAllowed && !videoFailed ? (
        <button
          aria-label={isPlaying ? 'Pause background video' : 'Play background video'}
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-[#073f4d]/80 text-white transition hover:bg-[#073f4d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:left-8 md:right-auto md:top-8"
          onClick={togglePlayback}
          type="button"
        >
          {isPlaying ? <Pause aria-hidden="true" size={18} /> : <Play aria-hidden="true" size={18} />}
        </button>
      ) : null}
    </section>
  )
}
