import {
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';
import { Router } from '@angular/router';
import { AudioService } from '../core/audio.service';
import { ProgressService } from '../core/progress.service';
import { CakeComponent } from '../shared/cake.component';
import { HeroComponent } from '../shared/hero.component';
import { PartyComponent } from '../shared/party.component';
import { RaccoonComponent } from '../shared/racoon.component';

@Component({
  selector: 'app-candles',
  standalone: true,
  imports: [CakeComponent, HeroComponent, PartyComponent, RaccoonComponent],

  template: `
    <div class="screen candles-screen" [class.dark]="done()">

      <div class="stars"></div>
      <div class="moon"></div>

      <!-- HEADER -->
      <header class="header">
        <span class="chapter">Pide un deseo</span>
        <h1>Apaga la vela!</h1>
        <p class="subtitle">
          sopla racoona...
        </p>
      </header>

      <!-- STORY -->
   
      <!-- CAKE AREA -->
      <main class="cake-area">

        

        <div class="cake-scene" [class.celebrating]="done()">

          <div class="scene-stars">✧ &nbsp; ✦ &nbsp; ✧</div>

          <div class="cake-display">
            <app-cake [lit]="lit()" style="--s:1" />

             <app-raccoon
                style="--s: 1.5"
                
              />
          </div>

          @if (blowing() && !done()) {
            <div class="wind">
              💨 💨 💨
            </div>
          }

          @if (done()) {
            <div class="wish-effect">
              ✨ ✦ ✨
            </div>
          }

          <div class="scene-caption">
            @if (!done()) {
              Pide un deseo!
            } @else {
              Deseo listo!
            }
          </div>

        </div>

      </main>

      <!-- PROGRESS -->
      @if (!done()) {
        <section class="progress-section">

          <div class="progress-info">
            <span>Progreso</span>
            <span>{{ candlesOut() }} / 5</span>
          </div>

          <div class="progress-track">
            <div
              class="progress-fill"
              [style.width.%]="level() * 100"
            ></div>
          </div>

          <div class="candle-labels">
            @for (candle of [1, 2, 3, 4, 5]; track candle) {
              <span [class.extinguished]="candle <= candlesOut()">
                {{ candle <= candlesOut() ? '☆' : '🕯️' }}
              </span>
            }
          </div>

        </section>
      }

      <!-- CONTROLS -->
      @if (!done()) {

        <section class="controls-panel">

          <span class="panel-label"> Sopla aqui</span>

          @if (!micOn()) {

            <button class="mic-btn" (click)="enableMic()">
              🎤 Accede a tu microfono
            </button>

           
          } @else {

            <div class="mic-status">
              <span class="mic-icon">🎤</span>
              <span>MICROPHONE ACTIVE</span>
            </div>

            <div class="meter">
              <div
                class="meter-fill"
                [style.width.%]="micLevel() * 100"
              ></div>
            </div>

            <small class="listening">
              Sopla en tu microfono!
            </small>

          }

          @if (err()) {
            <p class="err">{{ err() }}</p>

             <button
            class="blow-btn"
              [class.pressed]="holding()"
              (pointerdown)="hold(true)"
              (pointerup)="hold(false)"
              (pointerleave)="hold(false)"
              (pointercancel)="hold(false)"
              (contextmenu)="$event.preventDefault()"
            >
              <span class="blow-icon">💨</span>
              <span>
                {{ holding() ? 'Soplando...' : 'Manten el soplido' }}
              </span>
            </button>
             <p class="hint">
           Preciona aqui para soplar.
          </p>
          }

      
         

         

        </section>

      } @else {

        <section class="victory-panel">
          <span class="victory-stars">✦ ✧ ✦</span>
          <h2>🎉 FELICIDADEI! 🎉</h2>
          

          <app-party />
        </section>

      }

      @if (!done()) {
        <div class="bottom-note">
          HECHO CON MUCHO AMOR Y AYUDA DE CLAUDIO
        </div>
      } @else {
        <div class="bottom-note">
          FELI CUMPLE! ♥
        </div>
      }

    </div>
  `,

  styles: [`
    :host {
      display: block;
      min-height: 100vh;
    }

    .candles-screen {
      position: relative;
      min-height: 100vh;
      overflow: hidden;
      box-sizing: border-box;

      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 17px;

      padding: 28px 12px 35px;

      color: #fff2d0;
      font-family: monospace;

      background:
        radial-gradient(
          ellipse at 50% 15%,
          #30345f 0%,
          #1c2345 55%,
          #10172f 100%
        );

      transition: background 1.5s;
    }

    .candles-screen.dark {
      background:
        radial-gradient(
          ellipse at 50% 15%,
          #211a43 0%,
          #100c29 60%,
          #08051b 100%
        );
    }

    /* BACKGROUND */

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

    /* HEADER */

    .header {
      position: relative;
      z-index: 1;

      width: 100%;
      text-align: center;
    }

    .chapter {
      color: #d9ae61;
      font-size: 11px;
      letter-spacing: 3px;
    }

    h1 {
      color: #f5d78c;
      font-size: clamp(23px, 5vw, 32px);
      margin: 8px 0;

      text-shadow: 3px 3px #080d20;
    }

    .subtitle {
      color: #aeb7d5;
      font-size: 11px;
      margin: 0;
    }

    /* STORY */

    .story-panel {
      position: relative;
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

    /* CAKE AREA */

    .cake-area {
      position: relative;
      z-index: 1;

      width: min(94vw, 560px);
    }

    .area-title {
      color: #d9ae61;
      text-align: center;

      font-size: 11px;
      letter-spacing: 2px;

      margin-bottom: 10px;
    }

    .cake-scene {
      position: relative;

      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;

      min-height: 220px;
      padding: 15px;

      box-sizing: border-box;
      overflow: hidden;

      background:
        linear-gradient(180deg, #252d53, #171e3d);

      border: 3px solid #d9ae61;
      box-shadow: 5px 5px #080d20;

      transition: background 1s;
    }

    .cake-scene.celebrating {
      background:
        radial-gradient(circle, #49375f, #171e3d 75%);
    }

    .scene-stars {
      position: absolute;
      top: 15px;
      left: 0;
      right: 0;

      text-align: center;
      color: #f5d78c;
      font-size: 16px;

      animation: twinkle 2s infinite alternate;
    }

    .cake-display {
      display: flex;
      justify-content: center;
      align-items: flex-end;
      gap: 20px;

      width: 100%;
      margin-top: 15px;
    }

    .scene-caption {
      color: #d9ae61;
      font-size: 10px;
      letter-spacing: 3px;

      margin-top: 10px;
    }

    .wind {
      position: absolute;
      top: 40%;
      left: 50%;

      transform: translateX(-50%);

      font-size: 30px;
      white-space: nowrap;

      animation: wind 0.4s infinite;
      pointer-events: none;
    }

    .wish-effect {
      position: absolute;
      top: 35px;

      color: #f5d78c;
      font-size: 25px;

      animation: wish 1s infinite alternate;
    }

    /* PROGRESS */

    .progress-section {
      position: relative;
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
      padding: 2px;

      background: #0c132d;
      border: 1px solid #596284;
    }

    .progress-fill {
      height: 100%;
      background: #d9ae61;

      box-shadow: 0 0 8px #d9ae6180;
      transition: width .15s linear;
    }

    .candle-labels {
      display: flex;
      justify-content: space-between;

      margin-top: 7px;
      font-size: 15px;
    }

    .extinguished {
      color: #d9ae61;
    }

    /* CONTROLS */

    .controls-panel {
      position: relative;
      z-index: 1;

      display: flex;
      flex-direction: column;
      align-items: center;

      width: min(92vw, 500px);
      padding: 16px;

      box-sizing: border-box;

      background: #171e3d;
      border: 2px solid #5c6384;
      box-shadow: 4px 4px #080d20;
    }

    .panel-label {
      color: #d9ae61;
      font-size: 10px;
      letter-spacing: 2px;
      text-align: center;

      margin-bottom: 14px;
    }

    button {
      font-family: monospace;
      font-weight: bold;
      cursor: pointer;
      touch-action: none;
    }

    .mic-btn {
      color: #fff2d0;
      background: #252d53;

      border: 2px solid #d9ae61;
      padding: 11px 17px;

      font-size: 11px;

      box-shadow: 3px 3px #080d20;
      transition: transform .15s, background .15s;
    }

    .mic-btn:hover {
      background: #35416d;
      transform: translateY(-2px);
    }

    .mic-status {
      display: flex;
      align-items: center;
      gap: 8px;

      color: #d9ae61;
      font-size: 10px;
      letter-spacing: 1px;

      margin-bottom: 9px;
    }

    .mic-icon {
      font-size: 17px;
    }

    .meter {
      width: min(100%, 220px);
      height: 12px;

      padding: 2px;
      border: 2px solid #5c6384;
      background: #0c132d;
    }

    .meter-fill {
      height: 100%;
      background: #7dff6b;
      box-shadow: 0 0 8px #7dff6b80;
      transition: width .08s;
    }

    .listening {
      color: #aeb7d5;
      font-size: 9px;
      margin-top: 8px;
    }

    .hint {
      color: #aeb7d5;
      font-size: 10px;
      text-align: center;
      margin: 9px 0 0;
    }

    .err {
      color: #ff9d9d;
      font-size: 10px;
      margin: 8px 0 0;
      text-align: center;
    }

    .control-divider {
      display: flex;
      align-items: center;
      gap: 12px;

      width: 100%;
      margin: 15px 0;

      color: #7d86a9;
      font-size: 10px;
    }

    .control-divider::before,
    .control-divider::after {
      content: '';
      flex: 1;
      height: 1px;
      background: #444e72;
    }

    .blow-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;

      width: min(100%, 280px);
      padding: 16px;

      color: #171e3d;
      background: #d9ae61;

      border: 3px solid #f5d78c;
      box-shadow: 4px 4px #080d20;

      font-size: 13px;
      letter-spacing: 1px;

      transition: transform .1s, background .1s, box-shadow .1s;
      user-select: none;
      -webkit-user-select: none;
    }

    .blow-btn:hover {
      background: #f0c875;
    }

    .blow-btn.pressed {
      transform: translate(3px, 3px);
      box-shadow: 1px 1px #080d20;
      background: #f5d78c;
    }

    .blow-icon {
      font-size: 22px;
    }

    /* VICTORY */

    .victory-panel {
      position: relative;
      z-index: 1;

      width: min(92vw, 500px);
      padding: 18px;

      box-sizing: border-box;

      text-align: center;

      background: #171e3d;
      border: 2px solid #d9ae61;
      box-shadow: 4px 4px #080d20;
    }

    .victory-stars {
      color: #f5d78c;
      font-size: 23px;

      animation: twinkle 1s infinite alternate;
    }

    .victory-panel h2 {
      color: #f5d78c;
      font-size: 19px;
      text-shadow: 2px 2px #080d20;
    }

    .victory-panel p {
      color: #fff2d0;
      font-size: 12px;
    }

    .bottom-note {
      position: relative;
      z-index: 1;

      color: #737fa6;
      font-size: 9px;
      letter-spacing: 2px;
      text-align: center;
    }

    /* ANIMATIONS */

    @keyframes wind {
      50% {
        transform: translate(16px, -5px);
        opacity: .5;
      }
    }

    @keyframes wish {
      from {
        transform: scale(.8);
        opacity: .6;
      }
      to {
        transform: scale(1.2);
        opacity: 1;
      }
    }

    @keyframes twinkle {
      from { opacity: .4; }
      to { opacity: 1; }
    }

    @media (max-width: 420px) {
      .story-text p {
        font-size: 10px;
      }

      .cake-scene {
        min-height: 190px;
      }

      .cake-display {
        gap: 8px;
      }

      .controls-panel {
        padding: 13px;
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
export class CandlesComponent implements OnInit, OnDestroy {

  private p = inject(ProgressService);
  private r = inject(Router);
  private a = inject(AudioService);

  level = signal(0);
  blowing = signal(false);
  holding = signal(false);
  micOn = signal(false);
  micLevel = signal(0);
  err = signal('');
  done = signal(false);

  lit = computed(() =>
    Array.from(
      { length: 5 },
      (_, i) => i >= Math.floor(this.level() * 5)
    )
  );

  candlesOut = computed(() =>
    Math.floor(this.level() * 5)
  );

  private holdingState = false;
  private raf = 0;
  private redirectTimer?: ReturnType<typeof setTimeout>;

  private mic?: {
    level: () => number;
    stop: () => void;
  };

  ngOnInit() {
    this.raf = requestAnimationFrame(this.tick);
  }

  hold(value: boolean) {
    if (this.done()) return;

    this.holdingState = value;
    this.holding.set(value);
  }

  async enableMic() {
    if (this.micOn() || this.done()) return;

    try {
      this.mic = await this.a.mic();
      this.micOn.set(true);
      this.err.set('');
    } catch {
      this.err.set(
        'Microfono no disponible, consulta con el racoon!'
      );
    }
  }

  private tick = () => {
    if (this.done()) return;

    let force = 0;

    if (this.mic) {
      const l = this.mic.level();

      this.micLevel.set(Math.min(1, l * 6));

      if (l > 0.1) {
        force = 0.012;
      }
    }

    if (this.holdingState) {
      force = Math.max(force, 0.008);
    }

    this.blowing.set(force > 0);

    this.level.update(value =>
      Math.max(
        0,
        Math.min(1, value + (force > 0 ? force : -0.003))
      )
    );

    if (this.level() >= 1) {
      this.finish();
    } else {
      this.raf = requestAnimationFrame(this.tick);
    }
  };

  private finish() {
    if (this.done()) return;

    this.done.set(true);
    this.holding.set(false);
    this.holdingState = false;
    this.blowing.set(false);

    this.a.sfx('win');
    this.p.finish();

    this.mic?.stop();
    this.mic = undefined;

    this.redirectTimer = setTimeout(() => {
      this.r.navigateByUrl('/congrats');
    }, 4500);
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.raf);

    if (this.redirectTimer) {
      clearTimeout(this.redirectTimer);
    }

    this.mic?.stop();
    this.mic = undefined;
  }
}
