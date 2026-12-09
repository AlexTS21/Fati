
import { Component, OnDestroy, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { AudioService } from '../core/audio.service';
import { ProgressService } from '../core/progress.service';
import { DialogComponent } from '../shared/dialog.component';
import { HeroComponent } from '../shared/hero.component';
import { RaccoonComponent } from '../shared/racoon.component';
const STEPS = [
  '',
  'Los ingredientes estan en la mesa!',
  'Racoono revuleve todo...',
  'Racoono lo vacia en el molde...',
  'Racoono lo mete al horno...',
  'Racoono lo saca del horno!'
];

const TITLES = [
  '',
  'Tomando los ingredientes',
  'Agreagndo la mantequilla',
  'Preparando el molde',
  'Horneando el pastel',
  'Pastel completo!'
];

const ICONS = [
  '',
  '🌾🥛🧈',
  '🥣',
  '🍮',
  '🔥',
  '🎂'
];

@Component({
  selector: 'app-kitchen',
  standalone: true,
  imports: [DialogComponent, HeroComponent, RaccoonComponent],
  template: `
    <div class="screen kitchen-screen">

      <div class="stars"></div>
      <div class="moon"></div>

      <header class="header">
        <span class="chapter">PREPARACION FINAL</span>
        <h1>COCINA DE RACOONO</h1>
        <p class="subtitle"></p>
      </header>

  

      <section class="progress-section">
        <div class="progress-info">
          <span>Progreso del pastel</span>
          <span>{{ progress() }}%</span>
        </div>

        <div class="progress-track">
          <div
            class="progress-fill"
            [style.width.%]="progress()"
          ></div>
        </div>
      </section>

      <main class="kitchen-scene">

        <div class="scene-label">
         
        </div>

        <div class="kitchen-window">
          <div class="window-stars">✦ &nbsp; ✧ &nbsp; ✦</div>
          <div class="window-moon">☾</div>
          <div class="window-hill"></div>
        </div>

        

        <div class="counter">

          <div class="chef-area">
            
              <app-raccoon
                style="--s: 1"
                
              />
    

            <div class="chef-caption">
              racoono
            </div>
          </div>

          <div class="work-area">

            @if (step() === 0) {
              <div class="waiting-items">
                <span>🥚</span>
                <span>🥛</span>
                <span>🌾</span>
              </div>
            } @else if (step() === 1) {
              <div class="ingredients">
                <span>🌾</span>
                <span>🥛</span>
                <span>🧈</span>
              </div>
            } @else {
              <div
                class="stuff"
                [class.mix]="step() === 2"
                [class.fire]="step() === 4"
                [class.finished]="step() === 5"
              >
                {{ icons[step()] }}
              </div>
            }

            <div class="work-caption">
              @if (step() === 0) {
                Esperando para comenzar
              } @else {
                {{ titles[step()] }}
              }
            </div>

          </div>

          <div class="helper-area">
            <app-hero
              class="hero"
              style="--s:.65"
              [cheer]="step() === 5"
            />
            <div class="helper-caption">Papoi</div>
          </div>

        </div>

        <div class="counter-front">
          <span>✦</span>
          <span>✦</span>
          <span>✦</span>
        </div>

      </main>

      <section class="step-panel">
        @if (phase() === 'intro') {

          <h2>Hagamos el pastel</h2>
          <p>Todo esta listo, cocinemos!</p>

          <button class="btn start-btn" (click)="bake()">
            🍰 Empezar a cocinar! ▶
          </button>
        } @else if (phase() === 'bake') {
          <span class="step-number">
            STEP {{ step() }} / 5
          </span>
          <h2>{{ titles[step()] }}</h2>
          <p>{{ steps[step()] }}</p>

          <div class="cooking-indicator">
            <span class="cooking-dot"></span>
            <span>Cocinando en proceso...</span>
          </div>
        } @else {
          <h2>El pastel esta listo!</h2>
        }
      </section>

      <button class="map-btn" (click)="back()">
        ◀ Regresar al mapa
      </button>

    </div>

    @if (phase() === 'done') {
      <app-dialog
        [cheer]="true"
        text="El pastel esta listo!

Pero aun falta algo..."
        label="Un ultimo paso mas ▶"
        (closed)="go()"
      />
    }
  `,

  styles: [`
    :host {
      display: block;
      min-height: 100vh;
    }

    .kitchen-screen {
      min-height: 100vh;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 28px 12px 35px;
      box-sizing: border-box;
      color: #fff2d0;
      font-family: monospace;
      background:
        radial-gradient(ellipse at 50% 15%, #30345f 0%, #1c2345 55%, #10172f 100%);
    }

    .stars {
      position: absolute;
      inset: 0;
      pointer-events: none;
      opacity: .3;
      background-image:
        radial-gradient(2px 2px at 20px 30px, #fff, transparent),
        radial-gradient(2px 2px at 80px 90px, #fff, transparent),
        radial-gradient(1px 1px at 150px 50px, #fff, transparent),
        radial-gradient(2px 2px at 220px 130px, #fff, transparent);
      background-size: 250px 180px;
    }

    .moon {
      position: absolute;
      top: 25px;
      right: 8%;
      width: 35px;
      height: 35px;
      border-radius: 50%;
      background: #f5d78c;
      box-shadow: 0 0 25px #e8c87966;
    }

    .header {
      z-index: 1;
      text-align: center;
      width: 100%;
    }

    .chapter {
      color: #d9ae61;
      font-size: 11px;
      letter-spacing: 3px;
    }

    h1 {
      color: #f5d78c;
      font-size: clamp(19px, 4vw, 28px);
      margin: 8px 0;
      text-shadow: 3px 3px #080d20;
    }

    .subtitle {
      color: #aeb7d5;
      font-size: 11px;
      margin: 0;
    }

    .story-panel {
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 14px;
      width: min(92vw, 500px);
      padding: 13px;
      box-sizing: border-box;
      background: #171e3d;
      border: 2px solid #d9ae61;
      box-shadow: 4px 4px #080d20;
    }

    .story-text {
      flex: 1;
      min-width: 0;
    }

    .story-label {
      color: #d9ae61;
      font-size: 10px;
      letter-spacing: 2px;
    }

    .story-text p {
      color: #fff2d0;
      font-size: 12px;
      line-height: 1.7;
      white-space: pre-line;
      margin: 7px 0 0;
    }

    .progress-section {
      z-index: 1;
      width: min(92vw, 500px);
    }

    .progress-info {
      display: flex;
      justify-content: space-between;
      color: #d9ae61;
      font-size: 10px;
      margin-bottom: 7px;
    }

    .progress-track {
      height: 10px;
      background: #0c132d;
      border: 1px solid #596284;
      padding: 2px;
    }

    .progress-fill {
      height: 100%;
      background: #d9ae61;
      transition: width .5s ease;
      box-shadow: 0 0 8px #d9ae6180;
    }

    .kitchen-scene {
      z-index: 1;
      position: relative;
      width: min(94vw, 560px);
      min-height: 265px;
      padding: 12px;
      box-sizing: border-box;
      overflow: hidden;
      border: 3px solid #d9ae61;
      background: linear-gradient(180deg, #252d53, #171e3d);
      box-shadow: 5px 5px #080d20;
    }

    .scene-label {
      text-align: center;
      color: #f5d78c;
      font-size: 11px;
      letter-spacing: 2px;
      margin-bottom: 10px;
    }

    .kitchen-window {
      position: absolute;
      top: 43px;
      left: 50%;
      transform: translateX(-50%);
      width: 115px;
      height: 85px;
      overflow: hidden;
      border: 4px solid #8c754f;
      background: linear-gradient(#263c65, #53678c);
    }

    .window-stars {
      position: absolute;
      top: 8px;
      left: 12px;
      font-size: 10px;
      color: #fff2d0;
    }

    .window-moon {
      position: absolute;
      top: 12px;
      right: 15px;
      color: #f5d78c;
      font-size: 22px;
    }

    .window-hill {
      position: absolute;
      bottom: -18px;
      left: -10px;
      width: 140px;
      height: 45px;
      border-radius: 50%;
      background: #202e4c;
    }

    .shelf {
      position: absolute;
      top: 138px;
      left: 12%;
      right: 12%;
      display: flex;
      justify-content: space-around;
      font-size: 23px;
      padding-bottom: 5px;
      border-bottom: 5px solid #8c754f;
    }

    .counter {
      position: absolute;
      bottom: 32px;
      left: 0;
      right: 0;
      display: flex;
      align-items: flex-end;
      justify-content: space-around;
      padding: 0 8px;
    }

    .chef-area,
    .helper-area,
    .work-area {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      gap: 6px;
      min-width: 0;
    }

    .chef {
      font-size: clamp(38px, 8vw, 55px);
      animation: chefIdle 2s ease-in-out infinite;
    }

    .ingredients {
      display: flex;
      gap: 3px;
      font-size: clamp(18px, 4vw, 26px);
      animation: appear .5s ease;
    }

    .waiting-items {
      display: flex;
      gap: 5px;
      font-size: 27px;
    }

    .stuff {
      font-size: 45px;
      animation: appear .5s ease;
    }

    .stuff.mix {
      animation: mix .4s infinite;
    }

    .stuff.fire {
      filter: drop-shadow(0 0 14px #ff6a00);
      animation: mix .8s infinite;
    }

    .stuff.finished {
      animation: cakePop .7s ease-in-out infinite alternate;
    }

    .work-caption,
    .chef-caption,
    .helper-caption {
      color: #d9ae61;
      font-size: 8px;
      text-align: center;
      letter-spacing: 1px;
    }

    .counter-front {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 27px;
      display: flex;
      justify-content: space-around;
      align-items: center;
      background: #694a43;
      border-top: 5px solid #a67a5a;
      color: #f5d78c;
      font-size: 12px;
    }

    .hero {
      animation: heroIdle 2s ease-in-out infinite;
    }

    .step-panel {
      z-index: 1;
      width: min(92vw, 500px);
      min-height: 125px;
      box-sizing: border-box;
      text-align: center;
      padding: 14px;
      background: #171e3d;
      border: 2px solid #5c6384;
      box-shadow: 4px 4px #080d20;
    }

    .step-number {
      color: #d9ae61;
      font-size: 10px;
      letter-spacing: 2px;
    }

    .step-panel h2 {
      color: #f5d78c;
      font-size: 15px;
      margin: 9px 0;
    }

    .step-panel p {
      color: #b8c1dc;
      font-size: 11px;
      margin: 5px 0 12px;
    }

    .btn,
    .map-btn {
      font-family: monospace;
      font-weight: bold;
      cursor: pointer;
      transition: transform .15s, filter .15s;
    }

    .start-btn {
      color: #171e3d;
      background: #d9ae61;
      border: 2px solid #f5d78c;
      padding: 12px 22px;
      font-size: 12px;
      box-shadow: 3px 3px #080d20;
      animation: buttonPulse 1.5s infinite;
    }

    .start-btn:hover {
      transform: translateY(-2px);
      filter: brightness(1.15);
    }

    .cooking-indicator {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: #d9ae61;
      font-size: 10px;
      letter-spacing: 1px;
    }

    .cooking-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #d9ae61;
      animation: blink .8s infinite alternate;
    }

    .map-btn {
      z-index: 1;
      color: #fff2d0;
      background: #222a50;
      border: 2px solid #d9ae61;
      padding: 9px 16px;
      font-size: 10px;
      box-shadow: 3px 3px #080d20;
    }

    .map-btn:hover {
      transform: translateY(-2px);
      background: #303b68;
    }

    @keyframes appear {
      from { transform: scale(0); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }

    @keyframes mix {
      50% { transform: rotate(12deg) scale(1.1); }
    }

    @keyframes chefIdle {
      50% { transform: translateY(-4px); }
    }

    @keyframes heroIdle {
      50% { transform: translateY(-5px); }
    }

    @keyframes cakePop {
      to { transform: translateY(-7px) scale(1.08); }
    }

    @keyframes buttonPulse {
      50% { box-shadow: 3px 3px #080d20, 0 0 14px #d9ae6170; }
    }

    @keyframes blink {
      to { opacity: .3; }
    }

    @media (max-width: 400px) {
      .kitchen-scene {
        min-height: 235px;
      }

      .shelf {
        top: 125px;
      }

      .counter {
        bottom: 32px;
      }

      .story-text p {
        font-size: 10px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation-duration: .01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: .01ms !important;
      }
    }
  `]
})
export class KitchenComponent implements OnDestroy {
  private p = inject(ProgressService);
  private r = inject(Router);
  private a = inject(AudioService);

  steps = STEPS;
  titles = TITLES;
  icons = ICONS;

  step = signal(0);
  phase = signal<'intro' | 'bake' | 'done'>('intro');

  progress = computed(() => {
    if (this.phase() === 'done') return 100;
    return this.step() * 20;
  });

  private t?: ReturnType<typeof setInterval>;
  private doneTimer?: ReturnType<typeof setTimeout>;

  bake() {
    // Evita iniciar la receta más de una vez.
    if (this.phase() !== 'intro') return;

    this.phase.set('bake');
    this.step.set(1);
    this.a.sfx('step');

    this.t = setInterval(() => {
      this.a.sfx('step');

      if (this.step() >= 5) {
        this.clearCookingTimer();
        this.a.sfx('win');

        this.doneTimer = setTimeout(() => {
          this.phase.set('done');
        }, 1800);
      } else {
        this.step.update(n => n + 1);
      }
    }, 2400);
  }

  go() {
    this.p.bakeCake();
    this.r.navigateByUrl('/candles');
  }

  back() {
    this.r.navigateByUrl('/map');
  }

  private clearCookingTimer() {
    if (this.t) {
      clearInterval(this.t);
      this.t = undefined;
    }
  }

  ngOnDestroy() {
    this.clearCookingTimer();

    if (this.doneTimer) {
      clearTimeout(this.doneTimer);
      this.doneTimer = undefined;
    }
  }
}
