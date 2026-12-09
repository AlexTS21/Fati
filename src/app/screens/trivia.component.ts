
import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { PASS_SCORE, QUESTIONS } from '../config/questions';
import { AudioService } from '../core/audio.service';
import { ProgressService } from '../core/progress.service';
import { DialogComponent } from '../shared/dialog.component';

@Component({
  selector: 'app-trivia',
  standalone: true,
  imports: [DialogComponent],
  template: `
    <div class="screen trivia-screen">

      <div class="stars"></div>
      <div class="moon">☾</div>

      <!-- HEADER -->
      <header class="header">
        <p class="chapter">NIVEL 3</p>
        <h2>QUE TANTO SABES DE RACOONA</h2>
        <p class="subtitle"></p>
      </header>



      <!-- SCORE -->
      <section class="score-panel">

        <div class="stat">
          <small>PREGUNTA</small>
          <strong>{{ idx() + 1 }}/{{ total }}</strong>
        </div>

        <div class="stat">
          <small>CORRECTAS</small>
          <strong>{{ right() }}</strong>
        </div>

        <div class="stat">
          <small>PARA PASAR</small>
          <strong>{{ pass }}</strong>
        </div>

      </section>

      <!-- PROGRESS -->
      <section class="progress-section">
        <div class="progress-label">
          <span>PROGRESO</span>
          <span>{{ progress() }}%</span>
        </div>

        <div class="progress-track">
          <div
            class="progress-fill"
            [style.width.%]="progress()"
          ></div>
        </div>
      </section>

      <!-- QUESTION -->
      @if (!over()) {
        <section class="game-wrapper">

          <div class="game-heading">
            <span>✦ Contesta el acertijo ✦</span>
          </div>

          <div class="question-panel"
               [class.shake]="wrongAnimation()">

            <div class="question-number">
              Pregunta {{ idx() + 1 }}
            </div>

            <h3>{{ q().q }}</h3>

            <div class="options">
              @for (o of q().options; track $index) {
                <button
                  class="option"
                  [class.good]="picked() !== null && $index === q().answer"
                  [class.bad]="picked() === $index && $index !== q().answer"
                  [disabled]="picked() !== null"
                  (click)="pick($index)"
                >
                  <span class="option-letter">
                    {{ ['A', 'B', 'C', 'D'][$index] }}
                  </span>
                  <span>{{ o }}</span>
                </button>
              }
            </div>

            @if (picked() !== null) {
              <div class="feedback"
                   [class.feedback-good]="picked() === q().answer"
                   [class.feedback-bad]="picked() !== q().answer">

                <strong>
                  {{ picked() === q().answer ? '✓ chi!' : '✗ do!' }}
                </strong>

                <p>
                  {{ picked() === q().answer ? q().right : q().wrong }}
                </p>
              </div>

              <button class="start-btn next-btn" (click)="next()">
                {{ idx() + 1 >= total ? 'Terminar ▶' : 'Siguiente pregunta ▶' }}
              </button>
            }

          </div>
        </section>
      }

      <!-- RETRY -->
      @if (over() && right() < pass) {
        <section class="result-panel">
          <span class="result-icon">📚</span>
          <h3>Ya casii!</h3>
          <p>
            Tienes {{ right() }} respuestas correctas.
            Necesitas {{ pass }} para obtener el ultimo ingrediente.
          </p>

          <button class="start-btn" (click)="retry()">
            INTENTAR DE NUEVO ↻
          </button>
        </section>
      }

      <!-- BACK -->
      <button class="btn small map-button" (click)="back()">
        ◀ REGRESAR AL MAPA
      </button>

    </div>

    <!-- INTRO DIALOG -->
    @if (showIntro()) {
      <app-dialog
        [cheer]="true"
        text="Racoon esta en el desafio final
        Responde correctamente las preguntas y le daremos a racoon la mantequilla que es el ultimo ingrediente para el pastel"
        label="Oki!"
        (closed)="showIntro.set(false)"
      />
    }

    <!-- VICTORY DIALOG -->
    @if (over() && right() >= pass) {
      <app-dialog
        [cheer]="true"
        [image]="doaks"
        text="Lo lograste
Racoon se pregunta como supiste el numero de tu curp.
Ahora Racoon tiene el ultimo ingrediente 
🧈 MANTEQUILLA"
        label="REGRESAR AL MAPA"
        (closed)="back()"
      />
    }
  `,

  styles: [`

    /* GENERAL */

    .trivia-screen {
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

    /* HEADER */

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
      font-size: clamp(20px, 5vw, 30px);
      letter-spacing: 2px;
      text-shadow: 3px 3px 0 #11172f;
    }

    .subtitle {
      color: #c5c8e3;
      font-size: 11px;
      margin-top: 8px;
    }

    /* STORY */

    .story {
      width: min(92vw, 500px);
      box-sizing: border-box;

      display: flex;
      align-items: center;
      gap: 12px;

      padding: 12px;

      position: relative;
      z-index: 1;

      background: #171e3d;
      border: 2px solid #d9ae61;
      box-shadow: 4px 4px 0 #080d20;
    }

    .raccoon {
      width: 48px;
      height: 48px;
      flex-shrink: 0;

      display: grid;
      place-items: center;

      background: #29345c;
      border: 2px solid #e8b85c;

      font-size: 28px;
    }

    .story strong {
      color: #f5d78d;
      font-size: 10px;
      letter-spacing: 2px;
    }

    .story p {
      margin: 5px 0 0;
      color: #e5e4f0;
      font-size: 11px;
      line-height: 1.5;
    }

    /* SCORE */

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

    /* PROGRESS */

    .progress-section {
      width: min(92vw, 500px);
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
      background: linear-gradient(90deg, #e8b85c, #f7df98);
      transition: width .3s;
    }

    /* QUESTION */

    .game-wrapper {
      width: min(92vw, 500px);
      position: relative;
      z-index: 1;
    }

    .game-heading {
      padding: 12px;
      text-align: center;

      background: #171e3d;
      border: 2px solid #d9ae61;
      border-bottom: none;

      color: #f5d78d;
      font-size: 11px;
      letter-spacing: 2px;
    }

    .question-panel {
      padding: 20px 16px;

      background: #171e3d;
      border: 2px solid #d9ae61;

      box-shadow:
        0 0 0 3px #090f27,
        5px 5px 0 rgba(0,0,0,.4);
    }

    .question-number {
      color: #e8b85c;
      font-size: 10px;
      letter-spacing: 2px;
      margin-bottom: 14px;
    }

    .question-panel h3 {
      color: #fff2d0;
      font-size: 15px;
      line-height: 1.6;
      margin: 0 0 20px;
      font-weight: bold;
    }

    /* OPTIONS */

    .options {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .option {
      width: 100%;
      box-sizing: border-box;

      display: flex;
      align-items: center;
      gap: 12px;

      padding: 12px;

      text-align: left;

      background: #252d53;
      border: 1px solid #697398;

      color: #e5e4f0;
      font-family: monospace;
      font-size: 12px;

      cursor: pointer;
      transition: .15s;
    }

    .option:hover:not(:disabled) {
      background: #343e6a;
      border-color: #f5d78d;
      transform: translateX(3px);
    }

    .option:disabled {
      cursor: default;
    }

    .option-letter {
      width: 25px;
      height: 25px;
      flex-shrink: 0;

      display: grid;
      place-items: center;

      background: #171e3d;
      border: 1px solid #d9ae61;

      color: #f5d78d;
      font-weight: bold;
    }

    .option.good {
      background: #294b43;
      border-color: #8bd5a5;
      color: #caffd8;
    }

    .option.good .option-letter {
      background: #3a725c;
      color: white;
      border-color: #8bd5a5;
    }

    .option.bad {
      background: #57343e;
      border-color: #e99a9a;
      color: #ffd1d1;
    }

    .option.bad .option-letter {
      background: #813f4d;
      color: white;
      border-color: #e99a9a;
    }

    /* FEEDBACK */

    .feedback {
      margin-top: 16px;
      padding: 12px;

      background: #252d53;
      border: 1px solid #697398;

      font-size: 11px;
      line-height: 1.6;
    }

    .feedback strong {
      letter-spacing: 1px;
    }

    .feedback p {
      color: #e5e4f0;
      margin: 6px 0 0;
    }

    .feedback-good {
      border-color: #8bd5a5;
    }

    .feedback-good strong {
      color: #a5efba;
    }

    .feedback-bad {
      border-color: #e99a9a;
    }

    .feedback-bad strong {
      color: #ffaaaa;
    }

    /* BUTTONS */

    .start-btn {
      margin-top: 16px;
      padding: 12px 18px;

      background: #e8b85c;
      border: 2px solid #ffe4a1;

      color: #171e3d;

      font-family: monospace;
      font-weight: bold;
      letter-spacing: 1px;

      cursor: pointer;

      box-shadow: 3px 3px 0 #080d20;
      transition: .15s;
    }

    .start-btn:hover {
      background: #ffe4a1;
      transform: translateY(-2px);
    }

    .next-btn {
      width: 100%;
    }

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

    /* RESULT */

    .result-panel {
      width: min(92vw, 460px);
      box-sizing: border-box;

      display: flex;
      flex-direction: column;
      align-items: center;

      position: relative;
      z-index: 1;

      padding: 25px 20px;

      text-align: center;

      background: #171e3d;
      border: 2px solid #d9ae61;

      box-shadow: 5px 5px 0 #080d20;
    }

    .result-icon {
      font-size: 48px;
    }

    .result-panel h3 {
      color: #f5d78d;
      letter-spacing: 2px;
      font-size: 18px;
    }

    .result-panel p {
      color: #c5c8e3;
      font-size: 12px;
      line-height: 1.7;
    }

    /* ANIMATIONS */

    .shake {
      animation: shake .35s;
    }

    @keyframes shake {
      25% { transform: translateX(-6px); }
      75% { transform: translateX(6px); }
    }

    /* RESPONSIVE */

    @media (max-width: 420px) {
      .trivia-screen {
        padding: 18px 10px 25px;
        gap: 12px;
      }

      .question-panel {
        padding: 16px 12px;
      }

      .question-panel h3 {
        font-size: 13px;
      }

      .option {
        font-size: 11px;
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
export class TriviaComponent {

  private p = inject(ProgressService);
  private r = inject(Router);
  private a = inject(AudioService);
  doaks = "assets/doaks.png"
  total = QUESTIONS.length;
  pass = PASS_SCORE;

  idx = signal(0);
  right = signal(0);
  picked = signal<number | null>(null);

  over = signal(false);
  showIntro = signal(true);
  wrongAnimation = signal(false);

  q = computed(() =>
    QUESTIONS[Math.min(this.idx(), this.total - 1)]
  );

  progress = computed(() =>
    Math.round((this.idx() / this.total) * 100)
  );

  pick(i: number): void {
    if (this.picked() !== null || this.over()) return;

    this.picked.set(i);

    if (i === this.q().answer) {
      this.right.update(n => n + 1);
      this.a.sfx('good');
    } else {
      this.a.sfx('bad');
      this.wrongAnimation.set(true);

      setTimeout(() => {
        this.wrongAnimation.set(false);
      }, 350);
    }
  }

  next(): void {
    this.picked.set(null);

    if (this.idx() + 1 >= this.total) {
      this.over.set(true);

      if (this.right() >= this.pass) {
        this.p.complete(3);
        this.a.sfx('win');
      }
    } else {
      this.idx.update(n => n + 1);
    }
  }

  retry(): void {
    this.idx.set(0);
    this.right.set(0);
    this.picked.set(null);
    this.over.set(false);
    this.wrongAnimation.set(false);
  }

  back(): void {
    this.r.navigateByUrl('/map');
  }
}
