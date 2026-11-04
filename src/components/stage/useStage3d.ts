import { animate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useEffect, useState, type PointerEvent } from 'react'

function useMedia(query: string) {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const f = () => setOn(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [query])
  return on
}

/** Game-board 3D: phones rest turned toward each other; fine pointers add a small parallax tilt. */
export function useStage3d(opts: { takeover: boolean; replayWon: boolean }) {
  const reduce = !!useReducedMotion()
  const wide = useMedia('(min-width: 768px)')
  const fine = useMedia('(hover: hover) and (pointer: fine)')
  const on3d = wide && !reduce
  const tilt = on3d && fine

  const px = useSpring(0, { stiffness: 120, damping: 20, mass: 0.6 })
  const py = useSpring(0, { stiffness: 120, damping: 20, mass: 0.6 })
  const youBase = useMotionValue(7)
  const scamBase = useMotionValue(-7)

  const youRotY = useTransform([youBase, px], ([b, p]: number[]) => b + p * 4)
  const scamRotY = useTransform([scamBase, px], ([b, p]: number[]) => b + p * 4)
  const rotX = useTransform(py, (v) => -v * 4)

  const { takeover, replayWon } = opts
  useEffect(() => {
    if (!on3d) return
    const c = animate(scamBase, takeover ? 0 : -7, { type: 'tween', ease: [0.2, 0, 0, 1], duration: 0.4 })
    return () => c.stop()
  }, [takeover, on3d, scamBase])
  useEffect(() => {
    if (!on3d || !replayWon) return
    const c = animate(scamBase, [-10, -7], { type: 'tween', ease: 'easeOut', duration: 0.45 })
    return () => c.stop()
  }, [replayWon, on3d, scamBase])

  return {
    on3d,
    takeScale: on3d && takeover ? 1.03 : 1,
    youStyle: on3d ? { rotateY: youRotY, rotateX: rotX } : undefined,
    scamStyle: on3d ? { rotateY: scamRotY, rotateX: rotX } : undefined,
    handlers: tilt
      ? {
          onPointerMove: (e: PointerEvent<HTMLElement>) => {
            const r = e.currentTarget.getBoundingClientRect()
            px.set(((e.clientX - r.left) / r.width - 0.5) * 2)
            py.set(((e.clientY - r.top) / r.height - 0.5) * 2)
          },
          onPointerLeave: () => {
            px.set(0)
            py.set(0)
          },
        }
      : {},
  }
}
