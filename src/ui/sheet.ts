// Hoja inferior con arrastre para cerrar (muelle + proyección de momento).
import { project, prefersReducedMotion, rubberband, SpringValue, VelocityTracker } from '../spring';
import { h } from './dom';
import { ICON } from './icons';

let openSheet: Sheet | null = null;

export class Sheet {
  readonly el: HTMLDivElement;
  readonly body: HTMLDivElement;
  private scrim: HTMLDivElement;
  private panel: HTMLDivElement;
  private y: SpringValue;
  private height = 0;
  private lastFocus: Element | null = null;
  private onCloseCb?: () => void;

  readonly extra: HTMLDivElement;

  constructor(title: string, opts: { onClose?: () => void; className?: string; icon?: string; accent?: string; subtitle?: string } = {}) {
    this.onCloseCb = opts.onClose;
    this.body = h('div', { class: 'sheet-body' });
    this.extra = h('div', { class: 'sheet-extra' });
    const closeBtn = h('button', { class: 'sheet-close', 'aria-label': 'Cerrar', html: ICON.close, onclick: () => this.close() });
    const handle = h('div', { class: 'sheet-head' },
      h('div', { class: 'grabber', 'aria-hidden': 'true' }),
      opts.icon ? h('span', { class: 'sheet-icon', style: `--accent:${opts.accent ?? '#FFD95A'}`, html: opts.icon, 'aria-hidden': 'true' }) : null,
      h('div', { class: 'sheet-titles' }, h('h2', {}, title), opts.subtitle ? h('p', { class: 'sheet-sub' }, opts.subtitle) : null),
      this.extra,
      closeBtn,
    );
    this.panel = h('div', { class: `sheet ${opts.className ?? ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, handle, this.body);
    this.scrim = h('div', { class: 'scrim', onclick: () => this.close() });
    this.el = h('div', { class: 'sheet-root' }, this.scrim, this.panel);
    this.y = new SpringValue(1, (v) => this.apply(v), 0.32, 1);
    this.bindDrag(handle);
    this.el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        this.close();
      }
    });
  }

  open() {
    openSheet?.close(true);
    openSheet = this;
    this.lastFocus = document.activeElement;
    document.body.appendChild(this.el);
    this.height = this.panel.getBoundingClientRect().height;
    this.y.set(1);
    this.y.to(0, { damping: 1, response: 0.34 });
    this.panel.tabIndex = -1;
    this.panel.focus({ preventScroll: true });
    return this;
  }

  close(immediate = false) {
    if (openSheet === this) openSheet = null;
    const done = () => {
      this.el.remove();
      (this.lastFocus as HTMLElement | null)?.focus?.({ preventScroll: true });
      this.onCloseCb?.();
    };
    if (immediate) return done();
    this.y.to(1, { onRest: done });
  }

  private apply(v: number) {
    const hgt = this.height || this.panel.getBoundingClientRect().height || 600;
    this.panel.style.transform = `translateY(${(v * hgt).toFixed(1)}px)`;
    this.scrim.style.opacity = String(Math.max(0, 1 - v) * (prefersReducedMotion() ? 1 : 1));
  }

  private bindDrag(handle: HTMLElement) {
    const vt = new VelocityTracker();
    let startY = 0;
    let dragging = false;
    handle.addEventListener('pointerdown', (e) => {
      if ((e.target as Element).closest('button')) return;
      dragging = true;
      startY = e.clientY - this.y.value * this.height;
      handle.setPointerCapture(e.pointerId);
      this.y.stop();
      vt.reset();
      vt.add(0, e.clientY);
    });
    handle.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      vt.add(0, e.clientY);
      let dy = e.clientY - startY;
      if (dy < 0) dy = rubberband(dy, this.height);
      this.y.set(dy / this.height);
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      const v = vt.velocity().y;
      const projected = this.y.value * this.height + project(v);
      if (projected > this.height * 0.45) this.y.to(1, { velocity: v / this.height, onRest: () => this.close(true) });
      else this.y.to(0, { velocity: v / this.height, damping: 0.85, response: 0.3 });
    };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }
}

export function toast(msg: string, kind: 'info' | 'warn' | 'ok' = 'info') {
  let host = document.querySelector('.toasts');
  if (!host) {
    host = h('div', { class: 'toasts', 'aria-live': 'polite', role: 'status' });
    document.body.appendChild(host);
  }
  const t = h('div', { class: `toast ${kind}` }, msg);
  host.appendChild(t);
  // Como mucho dos avisos a la vez: comprar varias cosas seguidas no llena la pantalla.
  while (host.children.length > 2) host.firstElementChild!.remove();
  window.setTimeout(() => t.classList.add('out'), 2200);
  window.setTimeout(() => t.remove(), 2600);
}

/** Pequeña sacudida de "no" con muelle poco amortiguado. */
export function shake(el: HTMLElement) {
  const s = new SpringValue(0, (v) => (el.style.transform = `translateX(${v.toFixed(1)}px)`), 0.25, 0.2);
  s.spring.velocity = 900;
  s.to(0, { damping: 0.2, response: 0.25, velocity: 900, onRest: () => (el.style.transform = '') });
}
