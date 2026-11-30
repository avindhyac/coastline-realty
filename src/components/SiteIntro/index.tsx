'use client'

import Image from 'next/image'
import { type CSSProperties, useEffect, useState } from 'react'

import styles from './styles.module.css'

const INTRO_DURATION = 2000

function AnimatedWord({ text, className, delay, stagger }: {
  text: string
  className: string
  delay: number
  stagger: number
}) {
  return (
    <p className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={styles.word}>
        {Array.from(text).map((letter, index) => (
          <span
            className={styles.letter}
            key={`${letter}-${index}`}
            style={{ '--letter-delay': `${delay + index * stagger}ms` } as CSSProperties}
          >
            {letter}
          </span>
        ))}
      </span>
    </p>
  )
}

export function SiteIntro() {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (!visible) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const timeout = window.setTimeout(() => setVisible(false), reducedMotion.matches ? 0 : INTRO_DURATION)
    const dismiss = () => setVisible(false)
    reducedMotion.addEventListener('change', dismiss)

    return () => {
      window.clearTimeout(timeout)
      reducedMotion.removeEventListener('change', dismiss)
    }
  }, [visible])

  if (!visible) return null

  return (
    <div className={styles.intro} data-testid="site-intro">
      <div className={styles.brand}>
        <Image
          alt=""
          className={styles.logo}
          height={150}
          width={96}
          src="/media/coastline-logo-black-trimmed.png"
          priority
        />
        <AnimatedWord text="Coastline" className={styles.name} delay={220} stagger={52} />
        <AnimatedWord text="Realty" className={styles.subtitle} delay={980} stagger={60} />
        <div aria-hidden="true" className={styles.track}>
          <span className={styles.fill} />
        </div>
      </div>
      <button className={styles.skip} onClick={() => setVisible(false)} type="button">
        Skip intro <span aria-hidden="true">↗</span>
      </button>
    </div>
  )
}
