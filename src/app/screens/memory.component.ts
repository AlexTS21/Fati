
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AudioService } from '../core/audio.service';
import { ProgressService } from '../core/progress.service';
import { DialogComponent } from '../shared/dialog.component';

interface Card {
  id: number;
  pairId: number;
  image: string;
  alt: string;
  up: boolean;
  ok: boolean;
}

interface Memory {
  images: [string, string];
  alts: [string, string];
  message: string;
}

// Cada recuerdo tiene dos imágenes DIFERENTES.
// Las dos imágenes comparten el mismo pairId.
const MEMORIES: Memory[] = [
  {
    images: [
      'assets/memories/viaje-1.png',
      'assets/memories/viaje-2.png'
    ],
    alts: [
      'PV',
      'rocas'
    ],
    message:
      'PV y rocas: Racoon recuerda que este año estuviste excelente en tu congreso de geofisica.'
  },
  {
    images: [
      'assets/memories/comida-1.png',
      'assets/memories/comida-2.png'
    ],
    alts: [
      'rocas',
      'cdmx'
    ],
    message:
      'Ondas y Cdmx: Racoon y Racoona tuvieron su primer viaje juntos a cdmx por un congreso de geotermia'
  },
  {
    images: [
      'assets/memories/arbol.png',
      'assets/memories/semarnat.png'
    ],
    alts: [
      'arbol',
      'semarnat'
    ],
    message:
      'Arbol y semarnat: Rcoon recuerda cuando racoona fue a reforestar y se veia muy feli'
  },
  {
    images: [
      'assets/memories/sol.png',
      'assets/memories/luna.png'
    ],
    alts: [
      'sol',
      'luna'
    ],
    message:
      'Sol y luna: Racoon y racoona atormentaron la ciudad con sticker que ellos hicieron'
  },
  {
    images: [
      'assets/memories/cholula.png',
      'assets/memories/correr.png'
    ],
    alts: [
      'cholula',
      'correr'
    ],
    message:
      'Cholula y correr: Racoona logro correr varias veces de momocpan a cholula'
  },
  {
    images: [
      'assets/memories/control.png',
      'assets/memories/pirata.png'
    ],
    alts: [
      'control',
      'pirata'
    ],
    message:
      'Control y pirata: Rcoon y Racoona jugaron varias veces al fornais, pero no encontraron el token pirata'
  },
  {
    images: [
      'assets/memories/puntitas.png',
      'assets/memories/boda.png'
    ],
    alts: [
      'puntillas',
      'boda'
    ],
    message:
      'Pararse de puntitas y boda: Racoon y Racoona vailaron el la boda de los tios de raocoon pero racoon no sabe bailare.'
  },
  {
    images: [
      'assets/memories/arabes.png',
      'assets/memories/geotermia.png'
    ],
    alts: [
      'arabes',
      'geotermia'
    ],
    message:
      'Tacos Arabes y Geotermia: Racoon recuerda que Racoona se la paso muy padre en su congreeso de geotermia y comio tacos arabes despues.'
  }
];

@Component({
  selector: 'app-memory',
  standalone: true,
  imports: [DialogComponent],

  template: `
    <div class="screen forest">

      <!-- Decoración de fondo -->
      <div class="stars"></div>
      <div class="moon">☾</div>

      <!-- Encabezado -->
      <header class="memory-header">
        <p class="chapter">NIVEL 01</p>
        <h2>UN JUEGO DE MEMORIA</h2>
        <p class="subtitle">
          
        </p>
      </header>

      <!-- Estadísticas -->
      <section class="stats">

        <div class="stat">
          <span class="stat-icon">↻</span>
          <div>
            <small>MOVIMIENTOS</small>
            <strong>{{ moves() }}</strong>
          </div>
        </div>

        <div class="stat">
          <span class="stat-icon">♥</span>
          <div>
            <small>MEMORIAS</small>
            <strong>{{ pairs() }}/{{ totalPairs }}</strong>
          </div>
        </div>

      </section>

      <!-- Mensaje del recuerdo encontrado -->
      <div class="memory-message" [class.visible]="currentMessage()">

        @if (currentMessage()) {
          <span>✦ MEMORIA ENCONTRADA ✦</span>
          <p>{{ currentMessage() }}</p>
        } @else {
          <span>✦  ENCUENTRA LOS PARES QUE FORMEN UNA MEMORIA ✦</span>
        }

      </div>

      <!-- Tablero -->
      <div class="board-container">

        <div class="grid">

          @for (c of cards(); track c.id; let i = $index) {

            <button
              type="button"
              class="card"
              [class.up]="c.up || c.ok"
              [class.ok]="c.ok"
              [class.wrong]="wrongCards().includes(i)"
              [disabled]="c.ok || busy() || c.up || won()"
              [attr.aria-label]="c.up || c.ok
                ? 'Memory card: ' + c.alt
                : 'Hidden memory card'"
              (click)="flip(i)"
            >

              <span class="card-inner">

                <!-- Reverso de la carta -->
                <span class="card-front">
                  <span class="paw">🐾</span>
                  <span class="card-decoration">✦</span>
                </span>

                <!-- Imagen del recuerdo -->
                <span class="card-back">
                  <img
                    [src]="c.image"
                    [alt]="c.alt"
                    draggable="false"
                  />
                </span>

              </span>

            </button>

          }

        </div>

      </div>

      <!-- Progreso -->
      <div class="progress-section">

        <div class="progress-label">
          <span>COLECCION DE MEMORIA</span>
          <span>{{ pairs() * 100 / totalPairs }}%</span>
        </div>

        <div class="progress-track">
          <div
            class="progress-fill"
            [style.width.%]="pairs() * 100 / totalPairs"
          ></div>
        </div>

      </div>

      <!-- Regresar al mapa -->
      <button
        type="button"
        class="btn small map-button"
        (click)="back()"
      >
        ◀ REGRESA AL MAPA
      </button>

    </div>

    <!-- Diálogo inicial -->
    @if (showIntro()) {
      <app-dialog
        [cheer]="true"
        text="Racoon no recuerda muy bien las cosas, tal vez si le ayudas a refrescar su memoria recuerde donde dejo la harina para el pastel"
        label="Oki!"
        (closed)="showIntro.set(false)"
      />
    }

    <!-- Diálogo de victoria -->
    @if (won()) {
      <app-dialog
        [cheer]="true"
        [image]="ozuna"
        text="GENIAL! encontraste todos los recuerdos 

Racoon se siente muy feliz en acompañarte en un año mas de vida

Ahora racoon recuerda donde dejo la harina!

🌾 Harina desbloqueada"
        label="REGRESAR AL MAPA"
        (closed)="back()"
      />
    }
  `,

  styles: [`

    /* =====================================
       FONDO GENERAL
    ===================================== */

    .forest {
      min-height: 100vh;
      width: 100%;
      box-sizing: border-box;

      display: flex;
      flex-direction: column;
      align-items: center;

      gap: 1rem;
      padding: 24px 16px 30px;

      position: relative;
      overflow: hidden;

      background:
        radial-gradient(
          ellipse at 50% 30%,
          #30345f 0%,
          #1c2345 45%,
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

      opacity: .28;
      animation: star-drift 30s linear infinite;
    }

    .moon {
      position: absolute;
      top: 30px;
      right: 8%;
      font-size: 55px;
      color: #f5d78d;
      text-shadow: 0 0 25px rgba(245,215,141,.45);
      pointer-events: none;
    }

    /* =====================================
       ENCABEZADO
    ===================================== */

    .memory-header {
      position: relative;
      z-index: 1;
      text-align: center;
      margin-top: 10px;
    }

    .chapter {
      margin: 0 0 8px;
      color: #e8b85c;
      font-size: 11px;
      font-weight: bold;
      letter-spacing: 4px;
    }

    .memory-header h2 {
      margin: 0;
      color: #f5d78d;
      font-size: clamp(20px, 5vw, 30px);
      letter-spacing: 2px;

      text-shadow:
        3px 3px 0 #11172f,
        5px 5px 0 rgba(0,0,0,.3);
    }

    .subtitle {
      margin: 9px 0 0;
      color: #c5c8e3;
      font-size: 12px;
      letter-spacing: .5px;
    }

    /* =====================================
       ESTADÍSTICAS
    ===================================== */

    .stats {
      display: flex;
      justify-content: center;
      gap: 12px;

      width: min(92vw, 380px);

      position: relative;
      z-index: 1;
    }

    .stat {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;

      padding: 10px;

      background: #171e3d;
      border: 2px solid #d9ae61;

      box-shadow: 4px 4px 0 #080d20;
    }

    .stat-icon {
      color: #f2c66d;
      font-size: 24px;
    }

    .stat div {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .stat small {
      color: #aeb7d8;
      font-size: 9px;
      letter-spacing: 1px;
    }

    .stat strong {
      color: #fff2c6;
      font-size: 17px;
    }

    /* =====================================
       MENSAJES
    ===================================== */

    .memory-message {
      width: min(92vw, 380px);
      min-height: 48px;

      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;

      text-align: center;
      gap: 4px;

      position: relative;
      z-index: 1;

      color: #e8c77e;
      font-size: 11px;
      letter-spacing: 1px;
    }

    .memory-message p {
      margin: 0;
      color: #fff2d0;
      font-size: 12px;
      line-height: 1.5;
      letter-spacing: 0;
    }

    .memory-message.visible {
      animation: message-pop .35s ease-out;
    }

    /* =====================================
       TABLERO
    ===================================== */

    .board-container {
      position: relative;
      z-index: 1;

      padding: 12px;

      background: linear-gradient(145deg, #222a50, #141a35);

      border: 4px solid #d9ae61;

      box-shadow:
        0 0 0 3px #090f27,
        7px 7px 0 rgba(0,0,0,.4),
        inset 0 0 15px rgba(0,0,0,.25);
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 9px;

      width: min(78vw, 340px);
    }

    /* =====================================
       CARTAS
    ===================================== */

    .card {
      position: relative;

      aspect-ratio: 1;
      width: 100%;

      padding: 0;
      border: none;

      background: transparent;

      cursor: pointer;
      perspective: 700px;

      transition: transform .15s ease;
    }

    .card:hover:not(:disabled) {
      transform: translateY(-3px);
    }

    .card:active:not(:disabled) {
      transform: scale(.95);
    }

    .card:focus-visible {
      outline: 3px solid #fff0b6;
      outline-offset: 3px;
    }

    .card-inner {
      position: absolute;
      inset: 0;

      transform-style: preserve-3d;
      transition: transform .45s cubic-bezier(.2,.7,.3,1);
    }

    .card.up .card-inner {
      transform: rotateY(180deg);
    }

    .card-front,
    .card-back {
      position: absolute;
      inset: 0;

      display: flex;
      align-items: center;
      justify-content: center;

      backface-visibility: hidden;

      border: 3px solid #e8b85c;

      box-shadow: 3px 3px 0 #080d20;
    }

    /* Reverso */

    .card-front {
      background:
        linear-gradient(145deg, #35416c, #192344);

      color: #f2c66d;
      overflow: hidden;
    }

    .paw {
      font-size: clamp(23px, 6vw, 34px);
    }

    .card-decoration {
      position: absolute;
      top: 4px;
      right: 5px;

      color: #f5d78d;
      font-size: 10px;
    }

    /* Frente con imagen */

    .card-back {
      transform: rotateY(180deg);

      background: #f2dfb5;
      border-color: #fff0c4;

      overflow: hidden;

      box-shadow:
        inset 0 0 0 3px #c79c5b,
        3px 3px 0 #080d20;
    }

    .card-back img {
      width: 100%;
      height: 100%;

      display: block;

      object-fit: cover;
      pointer-events: none;
      user-select: none;
    }

    /* Pareja encontrada */

    .card.ok .card-back {
      border-color: #d5ffcf;

      box-shadow:
        inset 0 0 0 3px #4eaa6a,
        0 0 12px rgba(132,255,153,.6);
    }

    .card.ok {
      cursor: default;
    }

    /* Pareja incorrecta */

    .card.wrong {
      animation: shake .3s ease-in-out;
    }

    /* =====================================
       PROGRESO
    ===================================== */

    .progress-section {
      width: min(92vw, 380px);
      position: relative;
      z-index: 1;
    }

    .progress-label {
      display: flex;
      justify-content: space-between;

      margin-bottom: 7px;

      color: #d9c28f;
      font-size: 10px;
      font-weight: bold;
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

      transition: width .4s ease;
    }

    /* =====================================
       BOTÓN
    ===================================== */

    .map-button {
      position: relative;
      z-index: 1;

      margin-top: 4px;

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

    /* =====================================
       ANIMACIONES
    ===================================== */

    @keyframes star-drift {
      from {
        background-position: 0 0, 25px 35px;
      }

      to {
        background-position: 55px 55px, 108px 118px;
      }
    }

    @keyframes message-pop {
      from {
        opacity: 0;
        transform: translateY(7px);
      }

      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-4px); }
      50% { transform: translateX(4px); }
      75% { transform: translateX(-3px); }
    }

    /* =====================================
       RESPONSIVE
    ===================================== */

    @media (max-width: 380px) {
      .forest {
        padding: 18px 10px;
        gap: .8rem;
      }

      .grid {
        gap: 6px;
        width: 78vw;
      }

      .board-container {
        padding: 8px;
      }

      .stats {
        gap: 7px;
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

export class MemoryComponent {

  private p = inject(ProgressService);
  private r = inject(Router);
  private a = inject(AudioService);

  readonly totalPairs = MEMORIES.length;

  // =====================================
  // ESTADO DEL JUEGO
  // =====================================

  cards = signal<Card[]>(this.createCards());

  moves = signal(0);
  pairs = signal(0);
  won = signal(false);

  showIntro = signal(true);

  currentMessage = signal('');

  wrongCards = signal<number[]>([]);

  busy = signal(false);

  ozuna = "assets/pensando.png"
  private sel: number[] = [];

  private messageTimeout?: ReturnType<typeof setTimeout>;

  private winTimeout?: ReturnType<typeof setTimeout>;

  // =====================================
  // CREAR CARTAS
  // =====================================

  private createCards(): Card[] {

    const deck = MEMORIES.flatMap((memory, pairId) => [
      {
        id: pairId * 2,
        pairId,
        image: memory.images[0],
        alt: memory.alts[0],
        up: false,
        ok: false
      },
      {
        id: pairId * 2 + 1,
        pairId,
        image: memory.images[1],
        alt: memory.alts[1],
        up: false,
        ok: false
      }
    ]);

    // Fisher-Yates shuffle
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    return deck;
  }

  // =====================================
  // VOLTEAR CARTAS
  // =====================================

  flip(i: number): void {

    const c = this.cards()[i];

    if (
      this.busy() ||
      c.up ||
      c.ok ||
      this.won()
    ) {
      return;
    }

    this.a.sfx('flip');

    this.set(i, { up: true });

    this.sel.push(i);

    // Esperar a que se seleccione la segunda carta
    if (this.sel.length < 2) return;

    this.moves.update(m => m + 1);

    const [x, y] = this.sel;

    this.sel = [];

    const first = this.cards()[x];
    const second = this.cards()[y];

    // =================================
    // PAREJA CORRECTA
    // =================================

    if (first.pairId === second.pairId) {

      this.set(x, { ok: true });
      this.set(y, { ok: true });

      this.pairs.update(n => n + 1);

      this.a.sfx('good');

      // Mostrar mensaje del recuerdo
      this.showMemoryMessage(first.pairId);

      // Comprobar victoria
      if (this.pairs() === this.totalPairs) {

        this.winTimeout = setTimeout(() => {

          this.p.complete(1);

          this.a.sfx('win');

          this.won.set(true);

        }, 1200);

      }

    } else {

      // =================================
      // PAREJA INCORRECTA
      // =================================

      this.busy.set(true);

      this.wrongCards.set([x, y]);

      setTimeout(() => {

        this.set(x, { up: false });
        this.set(y, { up: false });

        this.wrongCards.set([]);

        this.busy.set(false);

      }, 1000);

    }

  }

  // =====================================
  // MENSAJES PERSONALIZADOS
  // =====================================

  private showMemoryMessage(pairId: number): void {

    this.currentMessage.set(
      MEMORIES[pairId].message
    );

    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
    }

    this.messageTimeout = setTimeout(() => {
      this.currentMessage.set('');
    }, 4500);

  }

  // =====================================
  // ACTUALIZAR CARTAS
  // =====================================

  private set(i: number, v: Partial<Card>): void {

    this.cards.update(a =>
      a.map((c, j) =>
        j === i ? { ...c, ...v } : c
      )
    );

  }

  // =====================================
  // REGRESAR AL MAPA
  // =====================================

  back(): void {

    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
    }

    if (this.winTimeout) {
      clearTimeout(this.winTimeout);
    }

    this.r.navigateByUrl('/map');

  }

}
