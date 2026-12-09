import {
  Component,
  inject,
  signal,
  OnDestroy,
  HostListener
} from '@angular/core';

import { Router } from '@angular/router';
import { AudioService } from '../core/audio.service';
import { ProgressService } from '../core/progress.service';
import { DialogComponent } from '../shared/dialog.component';

interface Tile {
  id: number;
  lane: number;
  top: number;       // borde superior (cola de la nota) en %
  height: number;    // alto en %; las notas largas son más altas
  frequency: number;
  at: number;        // segundo (ya con tempo aplicado) en que la nota nace
  holding: boolean;  // el jugador la está manteniendo presionada
}

interface Note {
  lane: number;
  frequency: number;
  at: number;
  hold?: number;     // duración (s, tempo original) si es una nota larga
}

interface Voice {
  stop(): void;
}

// Plug In Baby (Muse) — compases 1–17 @ 136 BPM, extraído del MIDI.
// Las notas con `hold` son largas: hay que mantenerlas presionadas.
const MELODY: Note[] = [
  { lane: 0, frequency: 207.65, at: 0.000, hold: 1.765 },
  { lane: 1, frequency: 233.08, at: 1.765 },
  { lane: 1, frequency: 246.94, at: 1.985 },
  { lane: 1, frequency: 277.18, at: 2.206 },
  { lane: 1, frequency: 233.08, at: 2.426 },
  { lane: 1, frequency: 246.94, at: 2.647 },
  { lane: 1, frequency: 277.18, at: 2.868 },
  { lane: 2, frequency: 293.66, at: 3.088 },
  { lane: 1, frequency: 246.94, at: 3.309 },
  { lane: 1, frequency: 277.18, at: 3.529 },
  { lane: 2, frequency: 293.66, at: 3.750 },
  { lane: 2, frequency: 329.63, at: 3.971 },
  { lane: 3, frequency: 369.99, at: 4.191 },
  { lane: 3, frequency: 392.00, at: 4.301 },
  { lane: 3, frequency: 369.99, at: 4.412 },
  { lane: 2, frequency: 329.63, at: 4.632 },
  { lane: 2, frequency: 293.66, at: 4.853 },
  { lane: 1, frequency: 277.18, at: 5.074 },
  { lane: 1, frequency: 246.94, at: 5.294 },
  { lane: 1, frequency: 277.18, at: 5.515 },
  { lane: 2, frequency: 293.66, at: 5.735 },
  { lane: 1, frequency: 246.94, at: 5.956 },
  { lane: 1, frequency: 277.18, at: 6.176 },
  { lane: 2, frequency: 293.66, at: 6.397 },
  { lane: 2, frequency: 329.63, at: 6.618 },
  { lane: 1, frequency: 277.18, at: 6.838 },
  { lane: 2, frequency: 293.66, at: 7.059 },
  { lane: 2, frequency: 329.63, at: 7.279 },
  { lane: 3, frequency: 369.99, at: 7.500 },
  { lane: 3, frequency: 369.99, at: 7.721 },
  { lane: 3, frequency: 392.00, at: 7.831 },
  { lane: 3, frequency: 369.99, at: 7.941 },
  { lane: 2, frequency: 349.23, at: 8.162 },
  { lane: 3, frequency: 369.99, at: 8.382 },
  { lane: 2, frequency: 349.23, at: 8.603 },
  { lane: 3, frequency: 369.99, at: 8.824, hold: 1.103 },
  { lane: 2, frequency: 293.66, at: 9.044, hold: 0.838 },
  { lane: 0, frequency: 220.00, at: 9.265 },
  { lane: 0, frequency: 185.00, at: 9.485 },
  { lane: 0, frequency: 220.00, at: 9.706, hold: 0.441 },
  { lane: 2, frequency: 293.66, at: 9.926 },
  { lane: 3, frequency: 369.99, at: 10.147 },
  { lane: 3, frequency: 415.30, at: 10.368 },
  { lane: 3, frequency: 440.00, at: 10.588 },
  { lane: 3, frequency: 415.30, at: 10.809 },
  { lane: 3, frequency: 369.99, at: 11.029 },
  { lane: 2, frequency: 349.23, at: 11.250 },
  { lane: 3, frequency: 369.99, at: 11.471 },
  { lane: 2, frequency: 293.66, at: 11.691 },
  { lane: 1, frequency: 277.18, at: 11.912 },
  { lane: 2, frequency: 293.66, at: 12.132 },
  { lane: 1, frequency: 233.08, at: 12.353 },
  { lane: 1, frequency: 246.94, at: 12.574 },
  { lane: 1, frequency: 277.18, at: 12.794 },
  { lane: 1, frequency: 233.08, at: 13.015 },
  { lane: 1, frequency: 246.94, at: 13.235 },
  { lane: 1, frequency: 277.18, at: 13.456 },
  { lane: 2, frequency: 293.66, at: 13.676 },
  { lane: 1, frequency: 246.94, at: 13.897 },
  { lane: 1, frequency: 277.18, at: 14.118 },
  { lane: 2, frequency: 293.66, at: 14.338 },
  { lane: 2, frequency: 329.63, at: 14.559 },
  { lane: 3, frequency: 369.99, at: 14.779 },
  { lane: 3, frequency: 392.00, at: 14.890 },
  { lane: 3, frequency: 369.99, at: 15.000 },
  { lane: 2, frequency: 329.63, at: 15.221 },
  { lane: 2, frequency: 293.66, at: 15.441 },
  { lane: 1, frequency: 277.18, at: 15.662 },
  { lane: 1, frequency: 246.94, at: 15.882 },
  { lane: 1, frequency: 277.18, at: 16.103 },
  { lane: 2, frequency: 293.66, at: 16.324 },
  { lane: 1, frequency: 246.94, at: 16.544 },
  { lane: 1, frequency: 277.18, at: 16.765 },
  { lane: 2, frequency: 293.66, at: 16.985 },
  { lane: 2, frequency: 329.63, at: 17.206 },
  { lane: 1, frequency: 277.18, at: 17.426 },
  { lane: 2, frequency: 293.66, at: 17.647 },
  { lane: 2, frequency: 329.63, at: 17.868 },
  { lane: 3, frequency: 369.99, at: 18.088 },
  { lane: 3, frequency: 369.99, at: 18.309 },
  { lane: 3, frequency: 392.00, at: 18.419 },
  { lane: 3, frequency: 369.99, at: 18.529 },
  { lane: 2, frequency: 349.23, at: 18.750 },
  { lane: 3, frequency: 369.99, at: 18.971 },
  { lane: 2, frequency: 349.23, at: 19.191 },
  { lane: 3, frequency: 369.99, at: 19.412, hold: 1.103 },
  { lane: 2, frequency: 293.66, at: 19.632, hold: 0.838 },
  { lane: 0, frequency: 220.00, at: 19.853 },
  { lane: 0, frequency: 185.00, at: 20.074 },
  { lane: 0, frequency: 220.00, at: 20.294, hold: 0.441 },
  { lane: 2, frequency: 293.66, at: 20.515 },
  { lane: 3, frequency: 369.99, at: 20.735 },
  { lane: 3, frequency: 415.30, at: 20.956 },
  { lane: 3, frequency: 440.00, at: 21.176 },
  { lane: 3, frequency: 415.30, at: 21.397 },
  { lane: 3, frequency: 369.99, at: 21.618 },
  { lane: 2, frequency: 349.23, at: 21.838 },
  { lane: 3, frequency: 369.99, at: 22.059 },
  { lane: 2, frequency: 293.66, at: 22.279 },
  { lane: 1, frequency: 277.18, at: 22.500 },
  { lane: 2, frequency: 293.66, at: 22.721 },
  { lane: 1, frequency: 233.08, at: 22.941 },
  { lane: 1, frequency: 246.94, at: 23.162 },
  { lane: 1, frequency: 277.18, at: 23.382 },
  { lane: 1, frequency: 233.08, at: 23.603 },
  { lane: 1, frequency: 246.94, at: 23.824 },
  { lane: 1, frequency: 277.18, at: 24.044 },
  { lane: 2, frequency: 293.66, at: 24.265 },
  { lane: 1, frequency: 246.94, at: 24.485 },
  { lane: 1, frequency: 277.18, at: 24.706 },
  { lane: 2, frequency: 293.66, at: 24.926 },
  { lane: 2, frequency: 329.63, at: 25.147 },
  { lane: 3, frequency: 369.99, at: 25.368 },
  { lane: 3, frequency: 392.00, at: 25.478 },
  { lane: 3, frequency: 369.99, at: 25.588 },
  { lane: 2, frequency: 329.63, at: 25.809 },
  { lane: 2, frequency: 293.66, at: 26.029 },
  { lane: 1, frequency: 277.18, at: 26.250 },
  { lane: 1, frequency: 246.94, at: 26.471, hold: 3.529 },
];

// Armónicos del piano sintetizado: [múltiplo de frecuencia, volumen]
const PARTIALS: [number, number][] = [
  [1, 1], [2, 0.55], [3, 0.3], [4, 0.18], [5, 0.08]
];

@Component({
  selector: 'app-piano',
  standalone: true,
  imports: [DialogComponent],

  template: `
    <div class="screen piano-screen">

      <div class="stars"></div>
      <div class="moon">☾</div>

      <!-- HEADER -->
      <header class="header">
        <p class="chapter">NIVEL 2</p>
        <h2>RACOON PIANISTA</h2>
        <p class="subtitle"></p>
      </header>

      <!-- SCORE -->
      <section class="score-panel">

        <div class="stat">
          <small>PUNTUACION</small>
          <strong>{{ score() }}</strong>
        </div>

        <div class="stat">
          <small>COMBO</small>
          <strong>{{ combo() }}x</strong>
        </div>

        <div class="stat">
          <small>ERRORES</small>
          <strong class="mistakes">{{ mistakes() }}/3</strong>
        </div>

      </section>

      <!-- GAME -->
      <section class="game-wrapper">

        <div class="game-heading">
          <span>✦ Toca la melodia ✦</span>
        </div>

        <div class="game-board">

          <!-- HIT LINE -->
          <div class="hit-line">
            <span>♪</span>
            <span>♪</span>
            <span>♪</span>
            <span>♪</span>
          </div>

          <!-- LANE DIVIDERS -->
          <div class="lane-divider one"></div>
          <div class="lane-divider two"></div>
          <div class="lane-divider three"></div>

          <!-- FALLING TILES -->
          @for (tile of tiles(); track tile.id) {
            <div
              class="tile"
              [class.long]="tile.height > 7"
              [class.holding]="tile.holding"
              [style.left.%]="tile.lane * 25 + 3"
              [style.top.%]="tile.top"
              [style.height.%]="tile.height"
              [style.width.%]="19"
            >
              <span>♪</span>
            </div>
          }

          <!-- LANE INPUTS -->
          <div class="lane-inputs">
            @for (lane of lanes; track lane) {
              <button
                type="button"
                class="lane-input"
                [class.pressed]="pressed().includes(lane)"
                [disabled]="!playing()"
                (pointerdown)="pressLane(lane, $event)"
                (pointerup)="releaseLane(lane)"
                (pointercancel)="releaseLane(lane)"
                (pointerleave)="releaseLane(lane)"
                (contextmenu)="$event.preventDefault()"
                [attr.aria-label]="'Carril ' + (lane + 1)"
              >
                <span>{{ lane + 1 }}</span>
              </button>
            }
          </div>

          <!-- START OVERLAY -->
          @if (!started() && !gameOver() && !won()) {
            <div class="overlay">
              <div class="overlay-content">
                <span class="big-note">♫</span>
                <h3>LISTA PARA TOCAR?</h3>
                <p>
                  Toca las notas cuando lleguen a la linea dorada.
                </p>

                <button class="start-btn" (click)="startGame()">
                  Comenzar Juego ▶
                </button>
              </div>
            </div>
          }

          <!-- GAME OVER OVERLAY -->
          @if (gameOver() && !won()) {
            <div class="overlay">
              <div class="overlay-content">
                <span class="big-note">♪</span>
                <h3>OOPS!</h3>
                <p>
                  Tal vez racoon deberia intentar de nuevo, animoo
                </p>

                <button class="start-btn" (click)="startGame()">
                  INTENTAR DE NUEVO ↻
                </button>
              </div>
            </div>
          }

        </div>

        <p class="game-hint">
          Toca los botones grandes en la linea dorada o presiona los numeros de tu teclado · Manten para las notas largas
        </p>

      </section>

      <!-- PROGRESS -->
      <section class="progress-section">

        <div class="progress-label">
          <span>Progreso de la cancion</span>
          <span>{{ progress() }}%</span>
        </div>

        <div class="progress-track">
          <div
            class="progress-fill"
            [style.width.%]="progress()"
          ></div>
        </div>

      </section>

      <!-- BACK -->
      <button
        class="btn small map-button"
        (click)="back()"
      >
        ◀ REGRESA AL MAPA
      </button>

    </div>

    <!-- INTRO -->
    @if (showIntro()) {
      <app-dialog
        [cheer]="true"
        text="Racoon encontro un piano y le dijieron que si tocaba plug in baby de muse
        entonces le darian una caja de leche de soya, ayuda a racoon"
        label="oki!"
        (closed)="showIntro.set(false)"
      />
    }

    <!-- VICTORY -->
    @if (won()) {
      <app-dialog
        [cheer]="true"
        [image]="dialogImage"
        text="Lo lograste ahora racoon obtuvo la leche para el pastel 🥛"
        label="REGRESA AL MAPA"
        (closed)="completeLevel()"
        
      />
    }

  `,

  styles: [`

    /* =================================
       GENERAL
    ================================= */

    .piano-screen {
      min-height: 100vh;
      box-sizing: border-box;

      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;

      padding: 24px 12px 30px;

      position: relative;
      overflow: hidden;

      background:
        radial-gradient(
          ellipse at 50% 25%,
          #30345f 0%,
          #1c2345 48%,
          #10172f 100%
        );

      color: #fff2d0;
      font-family: monospace;
    }

    .stars {
      position: absolute;
      inset: 0;
      pointer-events: none;

      background-image:
        radial-gradient(#fff 1px, transparent 1px),
        radial-gradient(#e8c77e 1px, transparent 1px);

      background-size: 55px 55px, 83px 83px;
      background-position: 0 0, 25px 35px;

      opacity: .25;
    }

    .moon {
      position: absolute;
      top: 20px;
      right: 8%;

      color: #f5d78d;
      font-size: 46px;

      text-shadow: 0 0 25px rgba(245,215,141,.45);
    }

    /* =================================
       HEADER
    ================================= */

    .header {
      position: relative;
      z-index: 1;
      text-align: center;
    }

    .chapter {
      margin: 0 0 8px;

      color: #e8b85c;
      font-size: 11px;
      letter-spacing: 4px;
    }

    .header h2 {
      margin: 0;

      color: #f5d78d;
      font-size: clamp(21px, 5vw, 30px);
      letter-spacing: 2px;

      text-shadow: 3px 3px 0 #11172f;
    }

    .subtitle {
      color: #c5c8e3;
      font-size: 11px;
      margin-top: 8px;
    }

    /* =================================
       SCORE
    ================================= */

    .score-panel {
      width: min(92vw, 500px);

      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;

      position: relative;
      z-index: 1;
    }

    .stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;

      padding: 10px 5px;

      background: #171e3d;
      border: 1px solid #5c6384;
    }

    .stat small {
      color: #aeb7d8;
      font-size: 9px;
      letter-spacing: 1px;
    }

    .stat strong {
      color: #f5d78d;
      font-size: 20px;
    }

    .stat .mistakes {
      color: #ef9a9a;
    }

    /* =================================
       GAME BOARD
    ================================= */

    .game-wrapper {
      width: min(92vw, 420px);
      position: relative;
      z-index: 1;
    }

    .game-heading {
      padding: 10px;

      text-align: center;

      background: #171e3d;
      border: 2px solid #d9ae61;
      border-bottom: none;

      color: #f5d78d;
      font-size: 11px;
      letter-spacing: 2px;
    }

    .game-board {
      position: relative;

      width: 100%;
      height: min(60vh, 560px);
      min-height: 400px;

      overflow: hidden;

      box-sizing: border-box;

      background:
        linear-gradient(
          180deg,
          #252d53,
          #141b37
        );

      border: 3px solid #d9ae61;

      box-shadow:
        0 0 0 3px #090f27,
        6px 6px 0 rgba(0,0,0,.4);
    }

    /* =================================
       LANES
    ================================= */

    .lane-divider {
      position: absolute;
      top: 0;
      bottom: 0;

      width: 1px;

      background: rgba(245,215,141,.18);
      pointer-events: none;
    }

    .lane-divider.one { left: 25%; }
    .lane-divider.two { left: 50%; }
    .lane-divider.three { left: 75%; }

    /* =================================
       HIT LINE
    ================================= */

    .hit-line {
      position: absolute;

      top: 78%;
      left: 0;
      right: 0;

      height: 3px;

      display: grid;
      grid-template-columns: repeat(4, 1fr);

      background: #f5d78d;

      box-shadow:
        0 0 8px #f5d78d,
        0 0 18px rgba(245,215,141,.5);

      z-index: 3;
      pointer-events: none;
    }

    .hit-line span {
      position: relative;
      top: -20px;

      text-align: center;

      color: #f5d78d;
      font-size: 17px;
    }

    /* =================================
       FALLING TILES
    ================================= */

    .tile {
      position: absolute;
      z-index: 4;

      box-sizing: border-box;

      display: grid;
      place-items: center;

      border: 2px solid #f5d78d;
      border-radius: 5px;

      background: linear-gradient(
        135deg,
        #e8b85c,
        #a66a34
      );

      color: #171e3d;

      font-size: 22px;
      font-weight: bold;
      line-height: 1;

      pointer-events: none;

      box-shadow:
        0 0 12px rgba(245,215,141,.45),
        inset 0 0 8px rgba(255,255,255,.3);
    }

    /* Nota larga: barra alta con la nota en la cabeza (parte baja) */
    .tile.long {
      place-items: end center;
      padding-bottom: 6px;

      background: linear-gradient(
        180deg,
        rgba(232,184,92,.35),
        #e8b85c 70%,
        #a66a34
      );
    }

    .tile.holding {
      border-color: #fff2c6;
      filter: brightness(1.35);

      box-shadow:
        0 0 22px rgba(255,236,170,.9),
        inset 0 0 12px rgba(255,255,255,.6);
    }

    /* =================================
       LANE INPUTS
    ================================= */

    .lane-inputs {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;

      height: 18%;

      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 4px;
      padding: 4px;
      box-sizing: border-box;

      background: rgba(8,13,32,.55);
      border-top: 1px solid rgba(245,215,141,.3);

      z-index: 5;
    }

    .lane-input {
      display: grid;
      place-items: center;

      min-height: 56px;
      padding: 0;

      background: rgba(34,42,80,.85);
      border: 2px solid #d9ae61;
      border-radius: 8px;

      color: #f5d78d;
      font-family: monospace;
      font-size: 22px;
      font-weight: bold;

      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      -webkit-tap-highlight-color: transparent;
      touch-action: none;

      box-shadow: 0 3px 0 #080d20;
    }

    .lane-input.pressed {
      background: #e8b85c;
      color: #171e3d;
      transform: translateY(3px);
      box-shadow: none;
    }

    .lane-input:disabled {
      opacity: .6;
    }

    /* =================================
       OVERLAYS
    ================================= */

    .overlay {
      position: absolute;
      inset: 0;

      z-index: 10;

      display: flex;
      justify-content: center;
      align-items: center;

      padding: 20px;

      background: rgba(8,13,32,.88);
      backdrop-filter: blur(4px);
    }

    .overlay-content {
      width: 100%;
      max-width: 280px;

      display: flex;
      flex-direction: column;
      align-items: center;

      text-align: center;

      padding: 22px 15px;

      background: #171e3d;
      border: 2px solid #d9ae61;

      box-shadow: 5px 5px 0 #080d20;
    }

    .big-note {
      color: #f5d78d;
      font-size: 55px;

      text-shadow: 0 0 20px rgba(245,215,141,.5);
    }

    .overlay h3 {
      margin: 10px 0;

      color: #f5d78d;
      font-size: 17px;
      letter-spacing: 2px;
    }

    .overlay p {
      color: #c5c8e3;
      font-size: 11px;
      line-height: 1.6;
    }

    .start-btn {
      margin-top: 12px;
      padding: 12px 18px;

      background: #e8b85c;
      border: 2px solid #ffe4a1;

      color: #171e3d;

      font-family: monospace;
      font-weight: bold;
      letter-spacing: 1px;

      cursor: pointer;

      box-shadow: 3px 3px 0 #080d20;
    }

    .start-btn:hover {
      background: #ffe4a1;
    }

    .game-hint {
      color: #aeb7d8;
      font-size: 9px;
      text-align: center;
      letter-spacing: .5px;
    }

    /* =================================
       PROGRESS
    ================================= */

    .progress-section {
      width: min(92vw, 420px);
      position: relative;
      z-index: 1;
    }

    .progress-label {
      display: flex;
      justify-content: space-between;

      margin-bottom: 7px;

      color: #d9c28f;
      font-size: 10px;
      letter-spacing: 1px;
    }

    .progress-track {
      height: 11px;

      background: #10172f;
      border: 2px solid #d9ae61;

      overflow: hidden;
    }

    .progress-fill {
      height: 100%;

      background: linear-gradient(
        90deg,
        #e8b85c,
        #f7df98
      );

      transition: width .2s;
    }

    /* =================================
       BUTTON
    ================================= */

    .map-button {
      position: relative;
      z-index: 1;

      background: #222a50;
      border: 2px solid #d9ae61;
      color: #fff2c6;

      font-family: monospace;
      letter-spacing: 1px;

      box-shadow: 3px 3px 0 #080d20;
    }

    .map-button:hover {
      background: #343e6a;
    }

    /* =================================
       RESPONSIVE
    ================================= */

    @media (max-width: 420px) {
      .piano-screen {
        padding: 18px 10px 25px;
        gap: 12px;
      }

      .game-board {
        height: 62vh;
        min-height: 420px;
      }

      .tile {
        font-size: 19px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation: none !important;
        transition: none !important;
      }
    }

  `]
})

export class PianoComponent implements OnDestroy {

  private a = inject(AudioService);
  private p = inject(ProgressService);
  private r = inject(Router);

  // =================================
  // CONFIGURATION
  // =================================

  readonly lanes = [0, 1, 2, 3];

  // 0.5 = la canción va a la mitad de la velocidad original
  private readonly TEMPO = 0.5;

  private readonly SPEED = 40;         // % por segundo
  private readonly TAP_HEIGHT = 7;     // % (igual al alto base de .tile)

  // "head" = borde inferior de la nota (el que llega primero a la línea)
  private readonly HIT_MIN_HEAD = 65;  // desde aquí se puede acertar
  private readonly MISS_HEAD = 95;     // pasada esta posición cuenta como fallo
  private readonly HOLD_END = 78;      // la cola toca la línea dorada: nota larga completa
  private readonly HOLD_OK = 70;       // soltar desde aquí cuenta como completa
  dialogImage = 'assets/melody.png';
  // =================================
  // STATE
  // =================================

  tiles = signal<Tile[]>([]);

  score = signal(0);
  combo = signal(0);
  mistakes = signal(0);

  playing = signal(false);
  started = signal(false);
  gameOver = signal(false);
  won = signal(false);

  showIntro = signal(true);

  progress = signal(0);

  pressed = signal<number[]>([]);

  private melodyIndex = 0;
  private nextId = 0;
  private startTime = 0;

  private gameTimer?: ReturnType<typeof setInterval>;

  // Notas largas que el jugador mantiene presionadas (carril → nota + sonido)
  private held = new Map<number, { id: number; voice: Voice | null }>();

  // Audio del piano
  private ctx?: AudioContext;
  private master?: GainNode;

  // =================================
  // START GAME
  // =================================

  startGame(): void {

    this.stopTimers();
    this.releaseAll();

    this.tiles.set([]);

    this.score.set(0);
    this.combo.set(0);
    this.mistakes.set(0);
    this.progress.set(0);

    this.melodyIndex = 0;
    this.nextId = 0;

    this.started.set(true);
    this.gameOver.set(false);
    this.won.set(false);
    this.playing.set(true);

    // Crea / reanuda el AudioContext con el toque del usuario.
    this.audio();

    this.startTime = performance.now();

    this.gameTimer = setInterval(() => {
      this.updateTiles();
    }, 16);
  }

  // =================================
  // GAME LOOP (sincronizado al reloj)
  // =================================

  private updateTiles(): void {

    if (!this.playing()) return;

    const elapsed = (performance.now() - this.startTime) / 1000;

    // 1) Crear las notas cuyo momento ya llegó
    const spawned: Tile[] = [];

    while (
      this.melodyIndex < MELODY.length &&
      MELODY[this.melodyIndex].at / this.TEMPO <= elapsed
    ) {
      const note = MELODY[this.melodyIndex++];

      const height = note.hold
        ? Math.max(this.TAP_HEIGHT, (note.hold / this.TEMPO) * this.SPEED)
        : this.TAP_HEIGHT;

      spawned.push({
        id: this.nextId++,
        lane: note.lane,
        top: -1 - height,
        height,
        frequency: note.frequency,
        at: note.at / this.TEMPO,
        holding: false
      });
    }

    if (spawned.length) {
      this.updateProgress();
    }

    // 2) La posición depende del tiempo, no de ticks acumulados
    let missed = 0;
    const completed: Tile[] = [];

    this.tiles.update(list =>
      [...list, ...spawned]
        .map(tile => ({
          ...tile,
          // la cabeza (top + height) sale de -1% y baja a SPEED %/s
          top: -1 - tile.height + (elapsed - tile.at) * this.SPEED
        }))
        .filter(tile => {

          if (tile.holding) {
            if (tile.top >= this.HOLD_END) {
              completed.push(tile);
              return false;
            }
            return true;
          }

          if (tile.top + tile.height > this.MISS_HEAD) {
            missed++;
            return false;
          }

          return true;
        })
    );

    completed.forEach(t => this.completeHold(t));

    if (missed > 0) {
      this.registerMiss(missed);
    }

    // 3) Todas las notas salieron y el tablero está vacío
    if (
      this.melodyIndex >= MELODY.length &&
      this.tiles().length === 0 &&
      this.playing()
    ) {
      this.finishGame();
    }
  }

  // =================================
  // INPUT (botones táctiles / teclas 1-4)
  // =================================

  @HostListener('window:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent): void {

    const lane = ['1', '2', '3', '4'].indexOf(e.key);

    if (lane < 0 || e.repeat) return;

    this.pressLane(lane);
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(e: KeyboardEvent): void {

    const lane = ['1', '2', '3', '4'].indexOf(e.key);

    if (lane >= 0) this.releaseLane(lane);
  }

  pressLane(lane: number, event?: Event): void {

    event?.preventDefault();

    this.pressed.update(l => (l.includes(lane) ? l : [...l, lane]));

    if (!this.playing() || this.held.has(lane)) return;

    // La nota más avanzada de ese carril que ya esté en la ventana de acierto
    const target = this.tiles()
      .filter(t =>
        t.lane === lane &&
        !t.holding &&
        t.top + t.height >= this.HIT_MIN_HEAD
      )
      .sort((x, y) => (y.top + y.height) - (x.top + x.height))[0];

    // Tocar sin nota cerca no penaliza (los dedos se adelantan)
    if (!target) return;

    this.score.update(s => s + 100);
    this.combo.update(c => c + 1);

    if (this.combo() % 5 === 0) {
      this.score.update(s => s + 100);
    }

    if (target.height > this.TAP_HEIGHT) {
      // Nota larga: suena mientras se mantiene presionada
      const voice = this.pianoVoice(target.frequency, true);

      this.held.set(lane, { id: target.id, voice });

      this.tiles.update(list =>
        list.map(t => (t.id === target.id ? { ...t, holding: true } : t))
      );

    } else {
      this.removeTile(target.id);
      this.pianoVoice(target.frequency, false);
    }
  }

  releaseLane(lane: number): void {

    this.pressed.update(l => l.filter(x => x !== lane));

    const h = this.held.get(lane);
    if (!h) return;

    this.held.delete(lane);
    h.voice?.stop();

    const tile = this.tiles().find(t => t.id === h.id);
    if (!tile) return;

    this.removeTile(tile.id);

    if (tile.top >= this.HOLD_OK) {
      // Soltó casi al final: cuenta como completa
      this.score.update(s => s + 100);
    } else {
      // Soltó muy pronto: pierde el combo (sin sumar error)
      this.combo.set(0);
    }
  }

  private completeHold(tile: Tile): void {

    const h = this.held.get(tile.lane);

    if (h && h.id === tile.id) {
      h.voice?.stop();
      this.held.delete(tile.lane);
    }

    this.score.update(s => s + 100);
  }

  private releaseAll(): void {

    this.held.forEach(h => h.voice?.stop());
    this.held.clear();
    this.pressed.set([]);
  }

  // =================================
  // PIANO (Web Audio)
  // =================================

  private audio(): AudioContext | null {

    if (!this.ctx) {
      try {
        const Ctor: typeof AudioContext =
          window.AudioContext || (window as any).webkitAudioContext;

        const ctx = new Ctor();

        // Compresor: permite subir el volumen sin que sature
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -12;
        comp.knee.value = 20;
        comp.ratio.value = 6;
        comp.attack.value = 0.003;
        comp.release.value = 0.2;

        const master = ctx.createGain();
        master.gain.value = 1.5;

        master.connect(comp);
        comp.connect(ctx.destination);

        this.ctx = ctx;
        this.master = master;

      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  /**
   * Nota de piano: armónicos + filtro que oscurece el timbre al decaer.
   * sustained = true → decae lento y se corta al soltar (notas largas).
   */
  private pianoVoice(freq: number, sustained: boolean): Voice | null {

    const ctx = this.audio();
    if (!ctx || !this.master) return null;

    const t = ctx.currentTime;

    const release = ctx.createGain();
    release.connect(this.master);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(1, t + 0.008);
    env.gain.setTargetAtTime(0.0001, t + 0.008, sustained ? 2.8 : 0.75);
    env.connect(release);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 10, 9000), t);
    filter.frequency.setTargetAtTime(Math.min(freq * 3, 3000), t, 0.5);
    filter.connect(env);

    const life = sustained ? 15 : 3.5;
    const oscs: OscillatorNode[] = [];

    PARTIALS.forEach(([mult, amp], i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq * mult;
      osc.detune.value = (i % 2 ? 1 : -1) * i * 1.2;

      const g = ctx.createGain();
      g.gain.value = amp * 0.05;

      osc.connect(g);
      g.connect(filter);

      osc.start(t);
      osc.stop(t + life);

      oscs.push(osc);
    });

    return {
      stop: () => {
        const now = ctx.currentTime;

        release.gain.cancelScheduledValues(now);
        release.gain.setValueAtTime(1, now);
        release.gain.linearRampToValueAtTime(0, now + 0.18);

        oscs.forEach(o => {
          try { o.stop(now + 0.2); } catch { /* ya detenido */ }
        });
      }
    };
  }

  // =================================
  // REMOVE TILE
  // =================================

  private removeTile(id: number): void {
    this.tiles.update(list => list.filter(t => t.id !== id));
  }

  // =================================
  // REGISTER MISS
  // =================================

  private registerMiss(amount = 1): void {

    this.mistakes.update(m => m + amount);
    this.combo.set(0);

    this.a.sfx('bad');

    if (this.mistakes() >= 3) {
      this.endGame();
    }
  }

  // =================================
  // PROGRESS
  // =================================

  private updateProgress(): void {
    this.progress.set(
      Math.min(100, Math.round((this.melodyIndex / MELODY.length) * 100))
    );
  }

  // =================================
  // GAME OVER
  // =================================

  private endGame(): void {

    this.playing.set(false);
    this.gameOver.set(true);

    this.stopTimers();
    this.releaseAll();

    this.tiles.set([]);
  }

  // =================================
  // VICTORY
  // =================================

  private finishGame(): void {

    this.playing.set(false);

    this.progress.set(100);

    this.stopTimers();
    this.releaseAll();

    this.a.sfx('win');

    this.won.set(true);
  }

  completeLevel(): void {
    this.p.complete(2);
    this.back();
  }

  // =================================
  // STOP TIMERS
  // =================================

  private stopTimers(): void {
    if (this.gameTimer) {
      clearInterval(this.gameTimer);
      this.gameTimer = undefined;
    }
  }

  // =================================
  // NAVIGATION
  // =================================

  back(): void {
    this.stopTimers();
    this.releaseAll();
    this.playing.set(false);
    this.r.navigateByUrl('/map');
  }

  // =================================
  // DESTROY
  // =================================

  ngOnDestroy(): void {
    this.stopTimers();
    this.releaseAll();
    void this.ctx?.close();
  }

}