// Muelles (springs) con los dos parámetros de diseño: "response" (segundos) y
// "dampingRatio" (1 = sin rebote, <1 = rebota). Siempre parten del valor actual,
// así que se pueden interrumpir y redirigir en cualquier momento.

export class Spring {
  value: number;
  velocity = 0;
  target: number;
  private k = 0;
  private c = 0;

  constructor(value: number, response = 0.35, dampingRatio = 1) {
    this.value = value;
    this.target = value;
    this.configure(response, dampingRatio);
  }

  configure(response: number, dampingRatio: number) {
    const w = (2 * Math.PI) / response;
    this.k = w * w;
    this.c = 2 * dampingRatio * w;
  }

  step(dt: number) {
    const n = Math.max(1, Math.ceil(dt / (1 / 240)));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      const a = -this.k * (this.value - this.target) - this.c * this.velocity;
      this.velocity += a * h;
      this.value += this.velocity * h;
    }
  }

  get settled() {
    return Math.abs(this.value - this.target) < 0.01 && Math.abs(this.velocity) < 0.01;
  }

  snap(v: number) {
    this.value = v;
    this.target = v;
    this.velocity = 0;
  }
}

/** Anima un número con un muelle y llama a onUpdate en cada frame. Interrumpible. */
export class SpringValue {
  readonly spring: Spring;
  private raf = 0;
  private last = 0;
  private onRest?: () => void;

  constructor(value: number, private onUpdate: (v: number) => void, response = 0.35, damping = 1) {
    this.spring = new Spring(value, response, damping);
  }

  get value() {
    return this.spring.value;
  }

  to(target: number, opts: { velocity?: number; response?: number; damping?: number; onRest?: () => void } = {}) {
    const s = this.spring;
    if (opts.response !== undefined || opts.damping !== undefined) s.configure(opts.response ?? 0.35, opts.damping ?? 1);
    if (opts.velocity !== undefined) s.velocity = opts.velocity;
    s.target = target;
    this.onRest = opts.onRest;
    if (prefersReducedMotion()) {
      s.snap(target);
      this.onUpdate(target);
      this.onRest?.();
      return;
    }
    if (!this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  set(v: number) {
    this.spring.snap(v);
    this.onUpdate(v);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private tick = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.spring.step(dt);
    if (this.spring.settled) {
      this.spring.snap(this.spring.target);
      this.onUpdate(this.spring.value);
      this.raf = 0;
      const cb = this.onRest;
      this.onRest = undefined;
      cb?.();
      return;
    }
    this.onUpdate(this.spring.value);
    this.raf = requestAnimationFrame(this.tick);
  };
}

/** Proyección de momento (deceleración exponencial, como el scroll). */
export function project(velocity: number, decelerationRate = 0.998) {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/** Resistencia progresiva al pasar un límite. */
export function rubberband(overshoot: number, dimension: number, constant = 0.55) {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

export function prefersReducedMotion() {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Historial corto de posiciones para calcular la velocidad al soltar. */
export class VelocityTracker {
  private pts: { x: number; y: number; t: number }[] = [];
  add(x: number, y: number, t = performance.now()) {
    this.pts.push({ x, y, t });
    while (this.pts.length > 2 && t - this.pts[0].t > 100) this.pts.shift();
  }
  reset() {
    this.pts = [];
  }
  /** px/s */
  velocity() {
    if (this.pts.length < 2) return { x: 0, y: 0 };
    const a = this.pts[0];
    const b = this.pts[this.pts.length - 1];
    const dt = (b.t - a.t) / 1000 || 1 / 60;
    return { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt };
  }
}
