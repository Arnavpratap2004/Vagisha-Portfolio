import { useEffect, useRef, useState } from 'react'

const icons = {
  arrow: [24, <path d="M3 12h17m-7-7 7 7-7 7" />],
  diag: [24, <path d="M5 19 19 5M5.5 5H19v13.5" />],
  download: [24, <path d="M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5" />],
  copy: [
    24,
    <>
      <rect x="8" y="8" width="13" height="13" rx="2" />
      <path d="M16 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1" />
    </>,
  ],
  pin: [
    24,
    <>
      <path d="M20 10c0 5.8-8 12-8 12s-8-6.2-8-12a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.6" />
    </>,
  ],
  asterisk: [
    40,
    <g stroke="currentColor" strokeWidth="4.8">
      <path d="M20 0v40M0 20h40M10 2.68l20 34.64M2.68 10l34.64 20M2.68 30l34.64-20M10 37.32l20-34.64" />
    </g>,
  ],
  plus: [24, <path d="M4 12h16M12 4v16" />],
  minus: [24, <path d="M4 12h16" />],
  menu: [26, <path d="M2 9h22M2 17h22" />],
  flag: [32, <path d="M5 28V5c8-7 14 7 22 0v14c-8 7-14-7-22 0" />],
  shelf: [
    32,
    <path d="M5 14v14h22V14M2 10l4-6h20l4 6c0 6-7 6-7 0 0 6-7 6-7 0 0 6-7 6-7 0 0 6-7 6-7 0ZM12 28V18h8v10" />,
  ],
  people: [
    32,
    <>
      <circle cx="12" cy="10" r="5" />
      <path d="M2 27c0-12 20-12 20 0M21 5c6 0 6 10 0 10m2 4c4 0 7 4 7 8" />
    </>,
  ],
  chart: [32, <path d="M5 4v23h23M10 20l6-7 4 3 8-10M21 6h7v7" />],
} as const

type IconName = keyof typeof icons

export function Symbols() {
  return (
    <svg className="symbols" xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true">
      <defs>
        {Object.entries(icons).map(([name, [size, shape]]) => (
          <symbol key={name} id={`icon-${name}`} viewBox={`0 0 ${size} ${size}`}>
            {shape}
          </symbol>
        ))}
      </defs>
    </svg>
  )
}

export function Icon({
  name,
  direction,
  className = 'icon',
}: {
  name: IconName
  direction?: 'up' | 'left' | 'down'
  className?: string
}) {
  return (
    <svg className={direction ? `${className} ${direction}` : className} aria-hidden="true" focusable="false">
      <use href={`#icon-${name}`} />
    </svg>
  )
}

export function Spark() {
  return <Icon name="asterisk" className="spark" />
}

export function MarketSeal() {
  return (
    <svg className="seal" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <path id="seal-path" d="M60 60m-42 0a42 42 0 1 1 84 0a42 42 0 1 1-84 0" />
      </defs>
      <circle cx="60" cy="60" r="57" fill="var(--gold)" />
      <circle cx="60" cy="60" r="53" stroke="currentColor" fill="none" />
      <text fontFamily="DM Mono" fontSize="10.8" letterSpacing="1.7" fill="currentColor">
        <textPath href="#seal-path" textLength="263">
          FIELD SALES • WEST DELHI • INDIA •{' '}
        </textPath>
      </text>
      <circle cx="60" cy="60" r="35.2" stroke="currentColor" fill="none" />
      <use href="#icon-asterisk" x="34" y="34" width="52" height="52" />
    </svg>
  )
}

export function DelhiNote() {
  return (
    <div className="scribble">
      Delhi, India
      <svg
        viewBox="0 0 120 70"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M7 6c0 31 44 42 56 22 10-22-33-15-16 9 12 16 41 20 65 13m-17-7 18 7-12 12" />
      </svg>
    </div>
  )
}

export function KitNote() {
  return (
    <div className="kitnote">
      Look closer.
      <svg
        viewBox="0 0 110 92"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        aria-hidden="true"
      >
        <path d="M99 85Q93 14 8 10m11 15L7 10 26 4" />
      </svg>
    </div>
  )
}

export function Rays() {
  return (
    <svg className="rays" viewBox="0 0 80 78" aria-hidden="true">
      <path
        d="M8 42Q14 21 22 5L27 7Q22 26 8 42ZM21 54Q39 31 58 20L63 26Q45 43 21 54ZM32 68Q50 60 76 59L76 66Q54 70 32 68Z"
        fill="currentColor"
      />
    </svg>
  )
}

const objects = {
  shop: 'Paper collage of a neighbourhood shop',
  truck: 'A yellow delivery truck in Delhi',
  tools: 'Calculator, pencil and a magnifying glass over a sales chart',
  books: 'A stack of textbooks with reading glasses',
}

// Each square has its final layout size before the shared image is requested.
export function Artwork({ kind }: { kind: keyof typeof objects }) {
  const ref = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) {
      setReady(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true)
          observer.disconnect()
        }
      },
      { rootMargin: '600px' },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} data-ready={ready} className={`object ${kind}`} role="img" aria-label={objects[kind]} />
  )
}
