import { applyElapsed, load, save, type GameState } from './state';

type Listener = (s: GameState) => void;

class Store {
  state: GameState = load();
  private listeners = new Set<Listener>();

  update(fn: (s: GameState) => void) {
    fn(this.state);
    this.emit();
  }

  emit() {
    for (const l of this.listeners) l(this.state);
  }

  on(l: Listener) {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }

  persist() {
    save(this.state);
  }

  tick(now = Date.now()) {
    const ms = now - this.state.lastTick;
    this.state.lastTick = now;
    applyElapsed(this.state, ms, now);
    this.emit();
  }

  reset(fresh: GameState) {
    this.state = fresh;
    this.persist();
    this.emit();
  }
}

export const store = new Store();
