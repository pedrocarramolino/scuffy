// Página de demo: las 12 expresiones y las animaciones de PetCharacter.
import './styles.css';
import { ANIMATIONS, ANIMATION_LABELS, MOODS, MOOD_LABELS, PetCharacter, type PetAnimation } from './pet/PetCharacter';
import { h } from './ui/dom';

document.body.style.display = 'block';
document.body.style.overflow = 'auto';
const root = h('div', { class: 'demo-root' });
const style = h('style', {}, `
  .demo-root { max-width: 1100px; margin: 0 auto; padding: 24px; }
  .demo-root h1 { font-size: 2rem; letter-spacing: -0.02em; margin: 0 0 4px; }
  .demo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 14px; margin: 14px 0 30px; }
  .demo-card { background: #fff; border: 3px solid #291D19; border-radius: 20px; padding: 10px; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .demo-card .pet-svg { width: 100%; }
  .demo-card b { font-size: 1rem; }
  .demo-card code { font-size: .75rem; color: #7A6A62; }
`);
root.append(style, h('h1', {}, 'Scuffy · PetCharacter'), h('p', { class: 'muted' }, 'Mismo personaje, proporciones y colores en todas las expresiones y animaciones.'));
root.append(h('h2', {}, '12 expresiones (mood)'));
const moods = h('div', { class: 'demo-grid' });
for (const m of MOODS) {
  const pet = new PetCharacter({ mood: m, animation: m === 'sleeping' ? 'sleep' : 'breathe' });
  moods.append(h('div', { class: 'demo-card', 'data-mood': m }, pet.el, h('b', {}, MOOD_LABELS[m]), h('code', {}, `mood="${m}"`)));
}
root.append(moods, h('h2', {}, `${ANIMATIONS.length} animaciones (animation)`+' · toca para repetir'));
const anims = h('div', { class: 'demo-grid' });
for (const a of ANIMATIONS) {
  const pet = new PetCharacter({ mood: a === 'sleep' ? 'sleeping' : a === 'sad' ? 'sad' : 'normal', animation: a });
  const card = h('button', { class: 'demo-card', onclick: () => (pet.animation = a as PetAnimation) }, pet.el, h('b', {}, ANIMATION_LABELS[a]), h('code', {}, `animation="${a}"`));
  if (!['none', 'breathe', 'idle', 'sleep', 'sad'].includes(a)) window.setInterval(() => (pet.animation = a), 2600);
  anims.append(card);
}
root.append(anims);
document.body.append(root);
