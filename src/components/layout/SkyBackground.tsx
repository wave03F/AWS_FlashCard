/** Decorative sky behind every page: a soft sun and slow-drifting clouds. */
const CLOUDS = [
  { top: '5%', scale: 1, delay: '-10s', duration: '90s' },
  { top: '13%', scale: 0.7, delay: '-48s', duration: '120s' },
  { top: '24%', scale: 1.1, delay: '-70s', duration: '150s' },
] as const

export function SkyBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden">
      <div
        className="absolute -right-24 -top-24 h-80 w-80 rounded-full"
        style={{
          background:
            'radial-gradient(circle, #fffbe0 0%, rgba(255, 244, 190, 0.9) 28%, rgba(255, 255, 255, 0.35) 50%, rgba(255, 255, 255, 0) 70%)',
        }}
      />
      {CLOUDS.map((cloud) => (
        <div
          key={cloud.top}
          className="cloud animate-cloud-drift"
          style={{
            top: cloud.top,
            left: 0,
            scale: String(cloud.scale),
            animationDelay: cloud.delay,
            animationDuration: cloud.duration,
          }}
        />
      ))}
    </div>
  )
}
