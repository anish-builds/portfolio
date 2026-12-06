export const PARALLAX_INTENSITY = {
  background: { x: 0.015, y: 0.012 },
  orbit: { x: 0.035, y: 0.025 },
  cobaltSphere: { x: 0.065, y: 0.05 },
  star: { x: 0.14, y: 0.11 },
  torus: { x: 0.22, y: 0.16 },
  spheres: { x: 0.12, y: 0.09 },
  blurredForms: { x: 0.16, y: 0.12 },
  portraitPx: { x: 7, y: 5 },
} as const;

export function dampLerp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}
