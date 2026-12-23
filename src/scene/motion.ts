export interface Spring {
  x: number
  v: number
}

export function springTo(spring: Spring, target: number, stiffness: number, dt: number): number {
  const steps = Math.max(1, Math.ceil(dt / 0.012))
  const d = dt / steps
  for (let i = 0; i < steps; i++) {
    spring.v += (stiffness * stiffness * (target - spring.x) - 2 * stiffness * spring.v) * d
    spring.x += spring.v * d
  }
  return spring.x
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
