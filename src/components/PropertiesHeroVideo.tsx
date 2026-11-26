'use client'

import { useEffect, useState } from 'react'

export function PropertiesHeroVideo() {
  const [motionAllowed, setMotionAllowed] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setMotionAllowed(!preference.matches)
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: 'url(/media/aerial-video-poster.jpg)' }}
      >
        {motionAllowed && !failed ? (
          <video
            autoPlay
            className="h-full w-full object-cover object-center"
            loop
            muted
            playsInline
            poster="/media/aerial-video-poster.jpg"
            preload="metadata"
            onError={() => setFailed(true)}
          >
            <source src="/media/aerial-video.webm" type="video/webm" />
          </video>
        ) : null}
      </div>
    </>
  )
}
