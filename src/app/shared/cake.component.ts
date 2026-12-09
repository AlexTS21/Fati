import { Component, input } from '@angular/core';
@Component({
  selector: 'app-cake', standalone: true,
  template: `<div class="cake"><div class="candles">@for (l of lit(); track $index) { <div class="candle"><i class="flame" [class.off]="!l"></i></div> }</div>
  <div class="t t3"></div><div class="t t2"></div><div class="t t1"></div><div class="plate"></div></div>`,
  styles: [`:host{display:block;font-size:calc(var(--s,1)*16px)}
  .cake{position:relative;width:14em;height:13em;margin:0 auto}.t{position:absolute;background:#c68642;border:.25em solid #5a2a3a;border-top:.9em solid #fff}
  .t1{bottom:.6em;left:0;width:14em;height:3.6em;background:#f4a6c0}.t2{bottom:4.2em;left:2em;width:10em;height:3em}.t3{bottom:7.2em;left:4em;width:6em;height:2.4em;background:#f4a6c0}
  .plate{position:absolute;bottom:0;left:-1em;width:16em;height:.8em;background:#ddd;border:.2em solid #888}
  .candles{position:absolute;bottom:9.6em;left:4.2em;width:5.6em;display:flex;justify-content:space-between}
  .candle{width:.5em;height:1.6em;background:repeating-linear-gradient(#4fc3f7 0 .4em,#fff .4em .8em);position:relative}
  .flame{position:absolute;left:-.15em;top:-1em;width:.8em;height:.9em;background:#ff9d00;border-radius:50% 50% 50% 50%/70% 70% 30% 30%;box-shadow:0 0 1em #ffd54f;animation:fl .3s steps(2) infinite}
  .flame.off{opacity:0;animation:none}@keyframes fl{50%{transform:scale(1.2,.9)}}`],
})
export class CakeComponent { lit = input<boolean[]>([true, true, true, true, true]); }
