// Tutorial de bienvenida: resalta una zona de la pantalla y explica qué hacer.
import { h } from './dom';
import { sfx } from '../audio';

export interface CoachStep {
  target: Element;
  text: string;
  before?: () => void;
}

export function runTutorial(steps: CoachStep[], onDone: () => void) {
  if (document.querySelector('.coach')) return;
  let i = 0;
  const ring = h('div', { class: 'coach-ring', 'aria-hidden': 'true' });
  const text = h('p', { class: 'coach-text', 'aria-live': 'polite' });
  const dots = h('div', { class: 'coach-dots', 'aria-hidden': 'true' });
  const next = h('button', { class: 'btn primary' });
  const skip = h('button', { class: 'btn ghost' }, 'Saltar');
  const card = h('div', { class: 'coach-card', role: 'dialog', 'aria-label': 'Tutorial' }, text, h('div', { class: 'coach-actions' }, dots, skip, next));
  const root = h('div', { class: 'coach' }, ring, card);
  document.body.appendChild(root);

  const place = () => {
    if (!steps[i]) return;
    const r = steps[i].target.getBoundingClientRect();
    const pad = 8;
    Object.assign(ring.style, {
      left: `${r.left - pad}px`,
      top: `${r.top - pad}px`,
      width: `${r.width + pad * 2}px`,
      height: `${r.height + pad * 2}px`,
    });
    // la tarjeta va donde haya más sitio
    const below = window.innerHeight - r.bottom;
    card.classList.toggle('top', below < r.top);
  };

  function show() {
    steps[i].before?.();
    text.textContent = steps[i].text;
    next.textContent = i === steps.length - 1 ? '¡A jugar!' : 'Siguiente';
    dots.replaceChildren(...steps.map((_, k) => h('i', { class: k === i ? 'on' : '' })));
    requestAnimationFrame(place);
    window.setTimeout(place, 450);
  }

  const close = () => {
    window.removeEventListener('resize', place);
    root.remove();
    onDone();
  };
  next.addEventListener('click', () => {
    sfx.tap();
    if (++i >= steps.length) close();
    else show();
  });
  skip.addEventListener('click', close);
  window.addEventListener('resize', place);
  show();
  next.focus();
}
