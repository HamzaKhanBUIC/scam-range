import { RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { href } from '@/lib/route'
import { Rise } from './parts'

/**
 * The real game, running its own demo in a frame. It loads only when the section comes
 * near the screen, loops on its own, and is skipped by keyboard and screen readers
 * (the same flow is described in the text beside it).
 */
export function DemoReel() {
  const box = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [run, setRun] = useState(0)
  const [size, setSize] = useState({ w: 1280, h: 760, scale: 0.5 })

  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true)
      },
      { rootMargin: '400px 0px' },
    )
    io.observe(el)
    const ro = new ResizeObserver(([e]) => {
      const width = e.contentRect.width
      // Phones get the game's own phone layout; wider screens get the two-phone stage.
      const w = width < 640 ? 390 : 1280
      const h = width < 640 ? 760 : 780
      setSize({ w, h, scale: width / w })
    })
    ro.observe(el)
    return () => {
      io.disconnect()
      ro.disconnect()
    }
  }, [])

  const src = `${window.location.pathname}?demo=loop&embed=1&r=${run}#/play`

  return (
    <section
      id="demo"
      aria-labelledby="demo-h"
      className="bg-night py-[clamp(72px,12vw,180px)] text-night-ink"
    >
      <div className="gutter grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4 lg:flex lg:flex-col lg:justify-between">
          <div>
            <Rise
              as="h2"
              className="font-display text-[clamp(30px,4.4vw,72px)] leading-[0.98] font-bold tracking-[-0.03em]"
            >
              <span id="demo-h">It plays itself.</span>
            </Rise>
            <Rise
              as="p"
              i={1}
              className="mt-6 max-w-[42ch] text-[clamp(17px,1.3vw,20px)] leading-[1.55]"
            >
              No video, no mock-up. This frame runs the real game&apos;s own 90-second demo. Ayesha
              answers &ldquo;AU Examination&rdquo;, reads out the code and loses her student
              account. Then she finds the tricks, switches on 2-step PIN, calls AU back, and replays
              the same call to a wall.
            </Rise>
          </div>
          <Rise i={2} className="mt-8 flex flex-wrap gap-3">
            <a href={href({ name: 'play' })} className="btn bg-paper text-ink hover:bg-caution">
              Play it yourself
            </a>
            <button
              type="button"
              className="btn border-2 border-night-ink/60 text-night-ink hover:border-night-ink hover:bg-night-ink/10"
              onClick={() => {
                setNear(true)
                setRun((r) => r + 1)
              }}
            >
              <RotateCcw className="size-5" strokeWidth={2.25} aria-hidden /> Restart the demo
            </button>
          </Rise>
        </div>

        <Rise i={1} className="lg:col-span-8">
          <div
            ref={box}
            data-ui
            className="relative w-full overflow-hidden rounded-[18px] bg-stage"
            style={{ height: size.h * size.scale }}
          >
            {near ? (
              <iframe
                key={run}
                src={src}
                title="Scam Range demo, playing automatically"
                tabIndex={-1}
                aria-hidden
                loading="lazy"
                className="pointer-events-none absolute top-0 left-0 origin-top-left border-0"
                style={{ width: size.w, height: size.h, transform: `scale(${size.scale})` }}
              />
            ) : (
              <p className="grid h-full place-items-center text-[17px] text-ink-2">
                Loading the game…
              </p>
            )}
          </div>
        </Rise>
      </div>
    </section>
  )
}
