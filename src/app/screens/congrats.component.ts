
import {
  Component,
  OnDestroy,
  OnInit,
  inject
} from '@angular/core';
import { Router } from '@angular/router';
import { FINAL_MESSAGE } from '../config/questions';
import { ProgressService } from '../core/progress.service';
import { CakeComponent } from '../shared/cake.component';
import { HeroComponent } from '../shared/hero.component';
import { PartyComponent } from '../shared/party.component';

@Component({
  selector: 'app-congrats',
  standalone: true,
  imports: [CakeComponent, HeroComponent, PartyComponent],

  template: `
    <div class="screen end">

      <app-party />

      <div class="balloons">🎈🎈🎈🎈🎈</div>


      <h1>Feliz cumple amorcina bananina!</h1>
    

      <div class="row">
        <app-cake style="--s:.8" />
        <app-hero style="--s:1.2" [cheer]="true" />
      </div>

      <div class="panel msg">
        {{ text }}
      </div>

     
      <div class="music-bars">
        @for (bar of bars; track bar) {
          <span></span>
        }
      </div>

      <button class="btn" (click)="again()">
        JUGAR DE NUEVO?
      </button>

    </div>
  `,

  styles: [`
    .end {
      min-height: 100vh;
      box-sizing: border-box;
      overflow: hidden;

      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;

      padding: 30px 12px;

      color: #fff2d0;
      font-family: monospace;

      background:
        radial-gradient(
          ellipse at 50% 15%,
          #493875 0%,
          #30245d 50%,
          #171633 100%
        );
    }

    .chapter {
      color: #f5d78c;
      font-size: 10px;
      letter-spacing: 3px;
    }

    h1 {
      color: #f5d78c;
      font-size: clamp(24px, 5vw, 36px);
      text-align: center;
      text-shadow: 3px 3px #080d20;
      margin: 0;
    }

    h2 {
      color: #fff2d0;
      font-size: clamp(15px, 3vw, 20px);
      text-align: center;
      margin: 0;
    }

    .row {
      display: flex;
      gap: 14px;
      align-items: flex-end;
      flex-wrap: wrap;
      justify-content: center;
    }

    .balloons {
      font-size: 34px;
      animation: float 3s ease-in-out infinite;
    }

    .msg {
      width: min(92vw, 560px);
      box-sizing: border-box;
      white-space: pre-line;
      text-align: left;
      padding: 18px;

      color: #fff2d0;
      background: #171e3d;
      border: 2px solid #d9ae61;
      box-shadow: 4px 4px #080d20;

      line-height: 1.8;
      font-size: 12px;
    }

    .music-status {
      display: flex;
      align-items: center;
      gap: 10px;

      color: #f5d78c;
      font-size: 10px;
      letter-spacing: 2px;
    }

    .music-icon {
      font-size: 18px;
      animation: pulse 1s infinite alternate;
    }

    .music-bars {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      height: 25px;
    }

    .music-bars span {
      display: block;
      width: 4px;
      height: 8px;
      background: #d9ae61;
      animation: equalizer .6s ease-in-out infinite alternate;
    }

    .music-bars span:nth-child(2n) {
      animation-delay: .2s;
    }

    .music-bars span:nth-child(3n) {
      animation-delay: .4s;
    }

    .music-bars span:nth-child(4n) {
      animation-delay: .1s;
    }

    @keyframes float {
      50% {
        transform: translateY(-14px);
      }
    }

    @keyframes pulse {
      to {
        transform: scale(1.3);
      }
    }

    @keyframes equalizer {
      from { height: 5px; }
      to { height: 24px; }
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation-duration: .01ms !important;
        animation-iteration-count: 1 !important;
      }
    }
  `]
})
export class CongratsComponent implements OnInit, OnDestroy {

  private p = inject(ProgressService);
  private r = inject(Router);

  text = FINAL_MESSAGE;

  bars = Array.from({ length: 15 }, (_, i) => i);

  private music?: HTMLAudioElement;

  ngOnInit() {
    this.music = new Audio('assets/audio.mp3');
    this.music.volume = 0.7;
    this.music.loop = false;

    this.music.play().catch(error => {
      console.warn('Could not autoplay birthday music:', error);
    });
  }

  again() {
    this.stopMusic();
    this.p.reset();
    this.r.navigateByUrl('/');
  }

  private stopMusic() {
    if (this.music) {
      this.music.pause();
      this.music.currentTime = 0;
      this.music = undefined;
    }
  }

  ngOnDestroy() {
    this.stopMusic();
  }
}
