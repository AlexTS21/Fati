import { Component } from '@angular/core';
const COLORS = ['#ff4d6d', '#ffd93b', '#4dd2ff', '#7dff6b', '#c77dff', '#ff9d00'];
const r = (a: number, b: number) => a + Math.random() * (b - a);
@Component({
  selector: 'app-party', standalone: true,
  template: `@for (c of bits; track $index) { <i class="c" [style]="c"></i> }@for (s of sparks; track $index) { <i class="s" [style]="s"></i> }`,
  styles: [`:host{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:60}
  .c{position:absolute;top:-5vh;width:.7em;height:.7em;animation:fall linear infinite}
  .s{position:absolute;width:.5em;height:.5em;animation:burst 1.8s ease-out infinite}
  @keyframes fall{to{transform:translateY(110vh) rotate(720deg)}}
  @keyframes burst{0%{transform:translate(0,0);opacity:1}100%{transform:translate(var(--dx),var(--dy));opacity:0}}`],
})
export class PartyComponent {
  bits = Array.from({ length: 70 }, () => `left:${r(0, 100)}%;background:${COLORS[Math.floor(r(0, 6))]};animation-duration:${r(2.5, 5)}s;animation-delay:${r(0, 3)}s`);
  sparks = Array.from({ length: 6 }, (_, b) => ({ x: r(15, 85), y: r(15, 50), col: COLORS[b % 6], d: r(0, 2) }))
    .flatMap(f => Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return `left:${f.x}%;top:${f.y}%;background:${f.col};animation-delay:${f.d}s;--dx:${Math.cos(a) * 90}px;--dy:${Math.sin(a) * 90}px`; }));
}
