import { cleanup, fireEvent, render, screen, act } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SiteIntro } from '@/components/SiteIntro'

const { mockPathname } = vi.hoisted(() => ({ mockPathname: vi.fn(() => '/') }))
vi.mock('next/navigation', () => ({ usePathname: mockPathname }))

function mockMotionPreference(matches: boolean) {
  vi.stubGlobal('matchMedia', vi.fn(() => ({
    matches,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })))
}

beforeEach(() => {
  window.sessionStorage.clear()
  mockPathname.mockReturnValue('/')
  vi.useFakeTimers()
  mockMotionPreference(false)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('site intro', () => {
  it('does not replay after a full remount in the same session', () => {
    const { unmount } = render(createElement(SiteIntro))
    expect(screen.queryByTestId('site-intro')).not.toBeNull()
    unmount()
    render(createElement(SiteIntro))
    expect(screen.queryByTestId('site-intro')).toBeNull()
  })

  it('plays again in a new session', () => {
    const { unmount } = render(createElement(SiteIntro))
    unmount()
    window.sessionStorage.clear()
    render(createElement(SiteIntro))
    expect(screen.queryByTestId('site-intro')).not.toBeNull()
  })

  it('does not replay when returning home before the intro finishes', () => {
    const { rerender } = render(createElement(SiteIntro))
    mockPathname.mockReturnValue('/properties/beach-villa')
    rerender(createElement(SiteIntro))
    mockPathname.mockReturnValue('/')
    rerender(createElement(SiteIntro))
    expect(screen.queryByTestId('site-intro')).toBeNull()
  })

  it.each(['/properties', '/properties/beach-villa', '/contact'])('does not play on %s', (pathname) => {
    mockPathname.mockReturnValue(pathname)
    render(createElement(SiteIntro))
    expect(screen.queryByTestId('site-intro')).toBeNull()
    expect(vi.getTimerCount()).toBe(0)
  })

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
