export interface CursorState {
  /** Normalized viewport pointer [-1, 1] */
  x: number;
  y: number;
  /** Smoothed normalized pointer [-1, 1] */
  smoothX: number;
  smoothY: number;
  /** Instantaneous normalized velocity */
  vx: number;
  vy: number;
  /** Normalized speed magnitude */
  speed: number;
  /** True once pointer has entered the hero */
  active: boolean;
  /** True when pointer is currently moving */
  moving: boolean;
  /** Timestamp (ms) of last pointer movement */
  lastMoveTime: number;
  /** Portrait hover state */
  portraitHovered: boolean;
  /** Incrementing event counter for portrait hover-enter burst */
  portraitEnterNonce: number;
  /** Incrementing event counter for portrait click burst */
  portraitClickNonce: number;
  /** Last portrait click / touch normalized position */
  burstX: number;
  burstY: number;
  /** Incrementing event counter for generic touch burst */
  touchBurstNonce: number;
  /** Hero scroll exit progress [0, 1] driven by ScrollTrigger */
  scrollProgress: number;
}

export function createCursorState(): CursorState {
  return {
    x: 0,
    y: 0,
    smoothX: 0,
    smoothY: 0,
    vx: 0,
    vy: 0,
    speed: 0,
    active: false,
    moving: false,
    lastMoveTime: 0,
    portraitHovered: false,
    portraitEnterNonce: 0,
    portraitClickNonce: 0,
    burstX: 0.1,
    burstY: -0.05,
    touchBurstNonce: 0,
    scrollProgress: 0,
  };
}

/**
 * Updates pointer coordinates and velocity from a viewport-relative client position.
 */
export function updateCursorFromClient(
  state: CursorState,
  clientX: number,
  clientY: number,
  rect: DOMRect
) {
  const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
  const ny = -(((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);

  const dx = nx - state.x;
  const dy = ny - state.y;

  state.vx = dx;
  state.vy = dy;
  state.speed = Math.hypot(dx, dy);
  state.x = nx;
  state.y = ny;
  state.active = true;
  state.moving = state.speed > 0.0012;
  state.lastMoveTime = performance.now();
}

/**
 * Steps smoothed pointer values and decays movement flags inside an animation loop.
 */
export function stepCursorSmoothing(state: CursorState, dt: number) {
  const factor = Math.min(1, dt * 7.5);
  state.smoothX += (state.x - state.smoothX) * factor;
  state.smoothY += (state.y - state.smoothY) * factor;

  const idleMs = performance.now() - state.lastMoveTime;
  if (idleMs > 65) {
    state.moving = false;
    state.speed *= Math.pow(0.08, dt);
    state.vx *= Math.pow(0.08, dt);
    state.vy *= Math.pow(0.08, dt);
  }
}
