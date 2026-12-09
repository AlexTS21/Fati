
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { INTRO } from '../config/questions';
import { AudioService } from '../core/audio.service';
import { ProgressService } from '../core/progress.service';
import { DialogComponent } from '../shared/dialog.component';
import { RaccoonComponent } from '../shared/racoon.component';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [DialogComponent, RaccoonComponent],
  template: `
    <div class="screen sky">

      <div class="stars"></div>
      <div class="moon"></div>

      <div class="content">
        <h1>Racoon Quest</h1>

        <h2 class="sub">
          Ayuda al racoon para que pueda hacerle un pastel a su racoona!
        </h2>

        <app-raccoon
          style="--s: 1.5"
          [cheer]="intro()"
        />

        <div class="buttons">
         

          @if (p.hasProgress()) {
            <button class="btn small" (click)="go()">
              CONTINUAR ▶
            </button>
          }@else{
 <button class="btn" (click)="start()">
            COMENZAR
          </button>
          }
        </div>
      </div>

      <div class="ground"></div>

      @if (intro()) {
        <app-dialog
          [text]="text"
          label="VAMO!"
          (closed)="go()"
        />
      }

    </div>
  `,

  styles: [`
    .sky {
      min-height: 100vh;
      width: 100%;
      position: relative;
      overflow: hidden;
      display: flex;
      justify-content: center;
      align-items: center;

      background: linear-gradient(
        180deg,
        #080d24 0%,
        #151b3d 35%,
        #30244d 65%,
        #263b43 100%
      );
    }

    .content {
      position: relative;
      z-index: 3;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 20px;
      padding: 24px;
      margin-bottom: 100px;
    }

    h1 {
      color: #ffe58a;
      font-size: clamp(2rem, 7vw, 4rem);
      text-shadow:
        4px 4px 0 #704c42,
        6px 6px 0 #090b1b;
      letter-spacing: 3px;
    }

    .sub {
      color: #d5d6f4;
      font-size: clamp(0.9rem, 3vw, 1.2rem);
      text-shadow: 2px 2px #080d24;
    }

    .buttons {
      display: flex;
      flex-direction: column;
      gap: 12px;
      width: min(280px, 80vw);
    }

    .btn {
      background: #e5a642;
      color: #29203b;
      border: 3px solid #fff0b0;
      padding: 15px 22px;
      font-weight: bold;
      font-size: 14px;
      cursor: pointer;
      box-shadow: 0 5px 0 #80512e;
      transition: transform 0.15s;
    }

    .btn:hover {
      transform: translateY(-3px);
      background: #ffcf69;
    }

    .btn:active {
      transform: translateY(3px);
      box-shadow: 0 2px 0 #80512e;
    }

    .small {
      background: #8396ce;
      border-color: #c5d3ff;
      box-shadow: 0 5px 0 #3c426e;
    }

    .ground {
      position: absolute;
      bottom: 0;
      height: 24%;
      width: 100%;
      z-index: 1;
      background: linear-gradient(
        180deg,
        #31554a,
        #172e36
      );
      border-top: 6px solid #66875a;
      box-shadow: 0 -12px 30px #101b35;
    }

    .moon {
      position: absolute;
      top: 10%;
      right: 15%;
      width: 65px;
      height: 65px;
      border-radius: 50%;
      background: #fff0c0;
      box-shadow: 0 0 25px #ffe9a066,
                  0 0 70px #ffe9a033;
      z-index: 1;
    }

    .stars {
      position: absolute;
      inset: 0;
      z-index: 1;
      background-image:
        radial-gradient(2px 2px at 10% 20%, #fff 99%, transparent),
        radial-gradient(2px 2px at 30% 40%, #fff 99%, transparent),
        radial-gradient(3px 3px at 50% 15%, #fff 99%, transparent),
        radial-gradient(2px 2px at 70% 30%, #fff 99%, transparent),
        radial-gradient(2px 2px at 85% 50%, #fff 99%, transparent),
        radial-gradient(2px 2px at 20% 65%, #fff 99%, transparent),
        radial-gradient(3px 3px at 60% 60%, #fff 99%, transparent),
        radial-gradient(2px 2px at 90% 12%, #fff 99%, transparent);

      animation: twinkle 3s infinite alternate;
    }

    @keyframes twinkle {
      from { opacity: 0.4; }
      to { opacity: 1; }
    }

    @media (max-width: 600px) {
      .content {
        margin-bottom: 70px;
      }

      .moon {
        width: 45px;
        height: 45px;
      }
    }
  `]
})
export class WelcomeComponent {
  p = inject(ProgressService);
  private r = inject(Router);
  private a = inject(AudioService);

  text = INTRO;
  intro = signal(false);

  start() {
    this.a.sfx('good');
    this.intro.set(true);
  }

  go() {
    this.r.navigateByUrl('/map');
  }
}
