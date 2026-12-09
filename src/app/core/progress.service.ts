import { Injectable, computed, signal } from '@angular/core';
import { LEVELS } from '../config/levels';
interface Saved { done: number[]; cake: boolean; finished: boolean; current: string }
const KEY = 'alejandro-birthday-quest';
const EMPTY: Saved = { done: [], cake: false, finished: false, current: '/' };
@Injectable({ providedIn: 'root' })
export class ProgressService {
  private s = signal<Saved>(this.load());
  done = computed(() => this.s().done);
  cake = computed(() => this.s().cake);
  finished = computed(() => this.s().finished);
  current = computed(() => this.s().current);
  found = computed(() => LEVELS.filter(l => this.s().done.includes(l.id)).flatMap(l => l.items.map(i => i.name)));
  isDone(id: number) { return this.s().done.includes(id); }
  unlocked(id: number) { return id === 1 || this.s().done.includes(Math.min(id - 1, 3)); }
  complete(id: number) { if (!this.isDone(id)) this.set({ done: [...this.s().done, id] }); }
  bakeCake() { this.set({ cake: true }); }
  finish() { this.set({ finished: true }); }
  setCurrent(url: string) { if (url !== this.s().current) this.set({ current: url }); }
  hasProgress() { return this.s().done.length > 0 || this.s().cake; }
  reset() { this.set({ ...EMPTY }); }
  private set(p: Partial<Saved>) {
    const n = { ...this.s(), ...p }; this.s.set(n);
    try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* storage unavailable */ }
  }
  private load(): Saved {
    try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...EMPTY }; }
  }
}
