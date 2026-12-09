import { Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { AudioService } from './core/audio.service';
import { ProgressService } from './core/progress.service';
@Component({
  selector: 'app-root', standalone: true, imports: [RouterOutlet],
  template: `<router-outlet /><button class="mute" (click)="audio.toggle()" aria-label="Toggle sound">{{ audio.muted() ? '🔇' : '🔊' }}</button>`,
})
export class AppComponent {
  audio = inject(AudioService);
  constructor() {
    const p = inject(ProgressService);
    inject(Router).events.subscribe(e => { if (e instanceof NavigationEnd) p.setCurrent(e.urlAfterRedirects); });
  }
}
