import { cleanup, fireEvent, render, screen, act } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SiteIntro } from '@/components/SiteIntro'

function mockMotionPreference(matches: boolean) {
  vi.stubGlobal('matchMedia', vi.fn(() => ({
    matches,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })))
}

beforeEach(() => {
  vi.useFakeTimers()
  mockMotionPreference(false)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('site intro', () => {
  it('shows the larger brand and dismisses after 2 seconds', () => {
    render(createElement(SiteIntro))
    expect(screen.getByText('Coastline')).toBeTruthy()
    const logo = screen.getByTestId('site-intro').querySelector('img')
    expect(logo?.getAttribute('src')).toContain('coastline-logo-black-trimmed.png')
    expect(logo?.getAttribute('width')).toBe('96')
    act(() => vi.advanceTimersByTime(1999))
    expect(screen.queryByTestId('site-intro')).not.toBeNull()
    act(() => vi.advanceTimersByTime(1))
    expect(screen.queryByTestId('site-intro')).toBeNull()
  })

  it('staggers each letter and follows Coastline with Realty, keeping accessible text intact', () => {
    render(createElement(SiteIntro))
    const name = screen.getByText('Coastline').parentElement?.querySelector('[aria-hidden="true"]')
    const subtitle = screen.getByText('Realty').parentElement?.querySelector('[aria-hidden="true"]')
    expect(name?.children).toHaveLength(9)
    expect(subtitle?.children).toHaveLength(6)
    expect(name?.textContent).toBe('Coastline')
    expect(subtitle?.textContent).toBe('Realty')
    expect(Array.from(name?.children || []).map((letter) => (letter as HTMLElement).style.getPropertyValue('--letter-delay')))
      .toEqual(['220ms', '272ms', '324ms', '376ms', '428ms', '480ms', '532ms', '584ms', '636ms'])
    expect((subtitle?.firstElementChild as HTMLElement).style.getPropertyValue('--letter-delay')).toBe('980ms')
  })

  it('can be skipped immediately', () => {
    render(createElement(SiteIntro))
    fireEvent.click(screen.getByRole('button', { name: /skip intro/i }))
    expect(screen.queryByTestId('site-intro')).toBeNull()
  })

  it('dismisses without a delay for reduced motion', () => {
    mockMotionPreference(true)
    render(createElement(SiteIntro))
    act(() => vi.advanceTimersByTime(0))
    expect(screen.queryByTestId('site-intro')).toBeNull()
  })

  it('does not replay when the layout rerenders', () => {
    const { rerender } = render(createElement(SiteIntro))
    act(() => vi.advanceTimersByTime(2000))
    rerender(createElement(SiteIntro))
    expect(screen.queryByTestId('site-intro')).toBeNull()
  })
})
