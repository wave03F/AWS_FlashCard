import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../exam-prepper/feedback'

const COLORS = ['#ff922b', '#ffd43b', '#51cf66', '#339af0', '#cc5de8', '#ff6b9d']

interface Piece {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  angle: number
  spin: number
  shape: 'rect' | 'circle'
}

/**
 * One full-screen confetti burst (two side cannons plus a top shower), drawn on a
 * canvas and removed when done. Renders nothing for users who prefer reduced motion.
 * Change `burstKey` to fire again.
 */
export function Confetti({ burstKey = 0, duration = 3200 }: { burstKey?: number; duration?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (canvas === null || prefersReducedMotion()) return
    const context = canvas.getContext('2d')
    if (context === null) return

    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const width = window.innerWidth
    const height = window.innerHeight
    canvas.width = width * ratio
    canvas.height = height * ratio
    context.scale(ratio, ratio)

    const random = (min: number, max: number) => min + Math.random() * (max - min)
    const piece = (x: number, y: number, vx: number, vy: number): Piece => ({
      x,
      y,
      vx,
      vy,
      size: random(6, 11),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      angle: random(0, Math.PI * 2),
      spin: random(-0.25, 0.25),
      shape: Math.random() < 0.7 ? 'rect' : 'circle',
    })
    const pieces: Piece[] = []
    for (let i = 0; i < 90; i++) pieces.push(piece(0, height * 0.75, random(6, 15), random(-19, -9)))
    for (let i = 0; i < 90; i++) pieces.push(piece(width, height * 0.75, random(-15, -6), random(-19, -9)))
    for (let i = 0; i < 70; i++) pieces.push(piece(random(0, width), random(-height * 0.4, -10), random(-2, 2), random(1, 4)))

    let frame = 0
    const started = performance.now()
    const draw = (now: number) => {
      const elapsed = now - started
      context.clearRect(0, 0, width, height)
      context.globalAlpha = elapsed > duration - 600 ? Math.max((duration - elapsed) / 600, 0) : 1
      for (const p of pieces) {
        p.vy += 0.38
        p.vx *= 0.985
        p.vy *= 0.985
        p.x += p.vx
        p.y += p.vy
        p.angle += p.spin
        context.save()
        context.translate(p.x, p.y)
        context.rotate(p.angle)
        context.fillStyle = p.color
        if (p.shape === 'rect') context.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
        else {
          context.beginPath()
          context.arc(0, 0, p.size / 3, 0, Math.PI * 2)
          context.fill()
        }
        context.restore()
      }
      if (elapsed < duration) frame = requestAnimationFrame(draw)
      else context.clearRect(0, 0, width, height)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [burstKey, duration])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 h-full w-full print:hidden" />
}
