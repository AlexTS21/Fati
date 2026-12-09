import { Component, OnDestroy, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { RELEASE_DATE, isReleased } from '../config/release';
import { CakeComponent } from '../shared/cake.component';
import { RaccoonSleepComponent } from '../shared/racoonsleep.component';
@Component({
  selector: 'app-countdown', standalone: true, imports: [RaccoonSleepComponent, CakeComponent],
  template: `<div class="screen cd"><h1>Nada que ver aqui</h1><h2>el racoono esta mimido...</h2>
  <div class="row">@for (b of boxes(); track b.l) { <div class="panel box"><span class="n">{{ b.v }}</span><small>{{ b.l }}</small></div> }</div>
  <app-raccoonsleep
                style="--s: 2"
                
              />
`,
  styles: [`.cd{background:linear-gradient(#1d1230,#4b2a8a)}.row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
  .box{min-width:72px;display:flex;flex-direction:column}.n{font-size:2em}.t{color:#fff;margin:0}`],
})
export class CountdownComponent implements OnDestroy {
  private r = inject(Router); boxes = signal<{ v: string; l: string }[]>([]);
  private t = setInterval(() => this.tick(), 1000);
  constructor() { this.tick(); }
  private tick() {
    if (isReleased()) { this.r.navigateByUrl('/'); return; }
    const s = Math.max(0, Math.floor((RELEASE_DATE.getTime() - Date.now()) / 1000)), p = (n: number) => String(n).padStart(2, '0');
    this.boxes.set([{ v: p(Math.floor(s / 86400)), l: 'DAYS' }, { v: p(Math.floor(s / 3600) % 24), l: 'HOURS' }, { v: p(Math.floor(s / 60) % 60), l: 'MIN' }, { v: p(s % 60), l: 'SEC' }]);
  }
  ngOnDestroy() { clearInterval(this.t); }
}
