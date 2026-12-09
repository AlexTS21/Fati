import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { ProgressService } from './core/progress.service';
import { isReleased } from './config/release';
import { CountdownComponent } from './screens/countdown.component';
import { WelcomeComponent } from './screens/welcome.component';
import { MapComponent } from './screens/map.component';
import { MemoryComponent } from './screens/memory.component';
import { PianoComponent } from './screens/piano.component';
import { TriviaComponent } from './screens/trivia.component';
import { KitchenComponent } from './screens/kitchen.component';
import { CandlesComponent } from './screens/candles.component';
import { CongratsComponent } from './screens/congrats.component';
const gate = (ok: (p: ProgressService) => boolean): CanActivateFn => () => ok(inject(ProgressService)) || inject(Router).createUrlTree(['/map']);
const dateGate: CanActivateFn = () => isReleased() || inject(Router).createUrlTree(['/countdown']);
const game: Routes = [
  { path: '', component: WelcomeComponent },
  { path: 'map', component: MapComponent },
  { path: 'level1', component: MemoryComponent, canActivate: [gate(p => p.unlocked(1))] },
  { path: 'level2', component: PianoComponent, canActivate: [gate(p => p.unlocked(2))] },
  { path: 'level3', component: TriviaComponent, canActivate: [gate(p => p.unlocked(3))] },
  { path: 'kitchen', component: KitchenComponent, canActivate: [gate(p => p.isDone(3))] },
  { path: 'candles', component: CandlesComponent, canActivate: [gate(p => p.cake())] },
  { path: 'congrats', component: CongratsComponent, canActivate: [gate(p => p.finished())] },
];
export const routes: Routes = [
  { path: 'countdown', component: CountdownComponent },
  { path: '', canActivate: [dateGate], canActivateChild: [dateGate], children: game },
  { path: '**', redirectTo: '' },
];
