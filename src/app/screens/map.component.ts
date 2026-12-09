
import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ALL_ITEMS, LEVELS, Level } from '../config/levels';
import { AudioService } from '../core/audio.service';
import { ProgressService } from '../core/progress.service';
import { HeroComponent } from '../shared/hero.component';

type NodeState = 'locked' | 'available' | 'completed';

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [HeroComponent],
  template: `
    <div class="screen map-screen">

      <!-- Encabezado -->
      <header class="map-header">
        <h2>Momocpan de noche</h2>

        <div class="progress" aria-hidden="true">
          <span>{{ completedCount() }}/{{ levels.length }}</span>
          <div class="bar">
            <i [style.width.%]="progressPercent()"></i>
          </div>
        </div>
      </header>

      <!-- Mapa -->
      <div class="world" aria-label="Mapa del mundo">
        <div class="bg-image"></div>

        <!-- Banderas de los niveles -->
        @for (l of levels; track l.id) {
          <button
            type="button"
            class="node"
            [class]="stateOf(l)"
            [style.left.%]="l.x"
            [style.top.%]="l.y"
            [attr.aria-label]="ariaFor(l)"
            (click)="go(l)"
          >
            <small class="label">{{ l.name }}</small>

            <div class="flag-container">
              <div class="flag-pole">
                <div class="flag">
                  <span class="flag-icon">
                    {{ stateIcon(l) }}
                  </span>
                </div>
              </div>

              <div class="base">
                <em class="badge" aria-hidden="true">
                  {{ badge(l) }}
                </em>
              </div>
            </div>
          </button>
        }

        <!-- Héroe -->
        <app-hero
          class="walker"
          style="--s:.45"
          [style.left.%]="pos().x"
          [style.top.%]="pos().y"
          aria-hidden="true"
        />
      </div>

      <!-- Mensaje -->
      <p class="msg" aria-live="polite">{{ msg() }}</p>

      <!-- Inventario -->
      <section class="panel inv" aria-label="Ingredientes encontrados">
        <b>INGREDIENTES</b>

        <span class="count">
          {{ collectedCount() }}/{{ items.length }}
        </span>

        <div class="slots">
          @for (i of items; track i.name) {
            <span
              class="slot"
              [class.found]="p.found().includes(i.name)"
              [title]="i.name"
              [attr.aria-label]="p.found().includes(i.name)
                ? i.name
                : 'Ingrediente no encontrado'"
            >
              {{ p.found().includes(i.name) ? i.icon : '❓' }}
            </span>
          }
        </div>
      </section>

      <!-- Reiniciar -->
      <button
        type="button"
        class="btn small reset"
        (click)="reset()"
      >
        ↺ Volver a empezar
      </button>

    </div>
  `,

  styles: [`

    /* =====================================
       LAYOUT GENERAL
    ===================================== */

    .map-screen {
      display: flex;
      flex-direction: column;
      gap: .75rem;
      align-items: center;
      padding-bottom: 1rem;
    }

    .map-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: min(96vw, 900px);
      gap: 1rem;
    }

    .map-header h2 {
      margin: 0;
      color: #fff2c6;
      font-family: monospace;
      letter-spacing: 2px;
      text-shadow: 2px 2px 0 #11172f;
    }

    /* =====================================
       BARRA DE PROGRESO
    ===================================== */

    .progress {
      display: flex;
      align-items: center;
      gap: .5rem;
      font-size: .85em;
      color: #fff2c6;
      font-family: monospace;
      font-weight: bold;
    }

    .progress .bar {
      width: 8rem;
      height: .65rem;
      background: #11172f;
      border: 2px solid #e8b85c;
      overflow: hidden;
    }

    .progress .bar i {
      display: block;
      height: 100%;
      background: linear-gradient(90deg, #f2c66d, #ff9e45);
      transition: width .4s ease;
    }

    /* =====================================
       MAPA
    ===================================== */

    .world {
      position: relative;
      width: min(96vw, 900px);
      aspect-ratio: 1 / 1;

      border: 5px solid #e8b85c;
      border-radius: 4px;

      overflow: hidden;

      box-shadow:
        0 0 0 3px #11172f,
        8px 8px 0 rgba(0,0,0,.4),
        0 10px 30px rgba(0,0,0,.6);

      background-image: url('../../assets/map.webp');
      background-size: cover;
      background-position: center;
    }

    .bg-image {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }

    /* =====================================
       NODOS DEL MAPA
    ===================================== */

    .node {
      position: absolute;
      transform: translate(-50%, -100%);

      background: transparent;
      border: none;
      padding: 0;

      cursor: pointer;

      display: flex;
      flex-direction: column;
      align-items: center;

      z-index: 3;

      transition:
        transform .2s ease,
        filter .2s ease;
    }

    .node:hover:not(.locked) {
      transform: translate(-50%, -100%) scale(1.12);

      filter: drop-shadow(
        0 0 8px rgba(255, 211, 112, .6)
      );
    }

    .node:active {
      transform: translate(-50%, -100%) scale(.95);
    }

    .node:focus-visible {
      outline: none;
      filter: drop-shadow(0 0 10px #ffd36f);
    }

    /* =====================================
       ETIQUETAS DE LOS NIVELES
    ===================================== */

    .node .label {
      position: absolute;
      bottom: calc(100% + 8px);

      padding: 5px 9px;

      background: #151b38;
      border: 2px solid #e8b85c;

      box-shadow: 3px 3px 0 #080d20;

      color: #fff2c6;
      font-family: monospace;
      font-size: .72em;
      font-weight: 900;
      letter-spacing: 1px;

      text-shadow: 1px 1px #000;
      white-space: nowrap;
      pointer-events: none;
    }

    /* =====================================
       BANDERAS
    ===================================== */

    .flag-container {
      position: relative;

      display: flex;
      flex-direction: column;
      align-items: center;

      filter: drop-shadow(3px 4px 0 rgba(0,0,0,.4));
    }

    /* Poste */

    .flag-pole {
      position: relative;

      width: 7px;
      height: 49px;

      background: linear-gradient(
        90deg,
        #65401e 0%,
        #c08a45 45%,
        #75451e 100%
      );

      border-left: 2px solid #382014;
      border-right: 2px solid #382014;

      box-shadow: 2px 0 0 rgba(0,0,0,.25);
    }

    /* Bandera */

    .flag {
      position: absolute;
      top: 2px;
      left: 5px;

      width: 37px;
      height: 27px;

      display: grid;
      place-items: center;

      background: #e8b85c;

      border: 3px solid #17203d;
      border-left: none;

      clip-path: polygon(
        0 0,
        100% 0,
        100% 75%,
        80% 100%,
        0 100%
      );

      transform-origin: left center;

      animation: flag-wave 2s ease-in-out infinite alternate;
    }

    .flag-icon {
      font-size: 15px;
      line-height: 1;
      color: #17203d;
      font-family: monospace;
      font-weight: 900;
      text-shadow: 1px 1px rgba(255,255,255,.3);
    }

    /* Base */

    .base {
      width: 30px;
      height: 13px;
      margin-top: -2px;

      background: #263c35;

      border: 3px solid #101b27;

      box-shadow: inset 0 2px 0 rgba(255,255,255,.15);

      position: relative;
    }

    /* Indicador circular */

    .node .badge {
      position: absolute;
      top: -12px;
      right: -14px;

      width: 21px;
      height: 21px;

      display: grid;
      place-items: center;

      font-style: normal;
      font-size: 11px;
      font-weight: 900;

      background: #202746;
      color: #ffe29a;

      border: 2px solid #e8b85c;
      box-shadow: 2px 2px 0 #080d20;

      z-index: 4;
    }

    /* =====================================
       ESTADOS DE LOS NIVELES
    ===================================== */

    /* Bloqueado */

    .node.locked {
      cursor: not-allowed;
      filter: grayscale(.85) brightness(.7);
    }

    .node.locked .flag {
      background: #626779;
    }

    .node.locked .flag-icon {
      color: #e2e2e2;
    }

    .node.locked .base {
      background: #45495b;
    }

    .node.locked .badge {
      background: #30364c;
      border-color: #777d91;
      color: #d4d5dc;
    }

    /* Disponible */

    .node.available .flag {
      background: #f2c66d;
    }

    .node.available .base {
      background: #b78a40;
      animation: pulse-base 1.4s infinite alternate;
    }

    .node.available .badge {
      background: #f2c66d;
      color: #332342;
      border-color: #fff0b6;
    }

    /* Completado */

    .node.completed .flag {
      background: #55c98b;
    }

    .node.completed .base {
      background: #27865a;
    }

    .node.completed .badge {
      background: #27865a;
      color: white;
      border-color: #a4f5c5;
    }

    /* =====================================
       ANIMACIONES
    ===================================== */

    @keyframes flag-wave {
      from {
        transform: skewY(0deg);
      }

      to {
        transform: skewY(-4deg);
      }
    }

    @keyframes pulse-base {
      from {
        box-shadow: 0 0 0 0 rgba(242,198,109,.5);
      }

      to {
        box-shadow: 0 0 0 7px rgba(242,198,109,0);
      }
    }

    /* =====================================
       HÉROE
    ===================================== */

    .walker {
      position: absolute;
      z-index: 4;
      pointer-events: none;

      transform: translate(-50%, -100%);

      transition:
        left .9s linear,
        top .9s linear;

      filter: drop-shadow(0 4px 2px rgba(0,0,0,.5));

      animation: bob .9s ease-in-out infinite alternate;
    }

    @keyframes bob {
      from {
        transform: translate(-50%, -100%);
      }

      to {
        transform: translate(-50%, -110%);
      }
    }

    /* =====================================
       MENSAJES
    ===================================== */

    .msg {
      color: #ffd36f;
      min-height: 1.7em;
      margin: 0;

      font-weight: 800;
      font-family: monospace;

      transition: opacity .2s;

      text-shadow: 2px 2px 0 #000;
      font-size: 1.1em;
    }

    /* =====================================
       INVENTARIO
    ===================================== */

    .inv {
      display: flex;
      align-items: center;
      gap: .75rem;
      flex-wrap: wrap;

      max-width: min(96vw, 900px);

      background: #151b38;
      padding: 10px 16px;

      border: 3px solid #e8b85c;
      box-shadow: 4px 4px 0 #080d20;

      color: #fff2c6;
      font-family: monospace;
    }

    .inv .count {
      font-size: .8em;
      background: #f2c66d;

      padding: 3px 8px;

      color: #29203a;
      font-weight: bold;

      border: 2px solid #ffe5a3;
    }

    .inv .slots {
      display: flex;
      flex-wrap: wrap;
      gap: .3rem;
    }

    .inv .slot {
      display: inline-grid;
      place-items: center;

      width: 2.2em;
      height: 2.2em;

      font-size: 1.4em;

      background: #252d50;
      color: #fff8dc;

      border: 2px solid #424b70;
    }

    .inv .slot.found {
      background: #f2c66d;
      color: #29203a;
      border-color: #ffe5a3;
    }

    .reset {
      margin-top: .5rem;
    }

    /* =====================================
       RESPONSIVE / ACCESIBILIDAD
    ===================================== */

    @media (max-width: 480px) {
      .map-header {
        flex-wrap: wrap;
      }

      .progress .bar {
        width: 5rem;
      }

      .node .label {
        font-size: .62em;
        padding: 4px 6px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .node.available .base,
      .walker,
      .flag {
        animation: none;
      }

      .node,
      .walker {
        transition: none;
      }
    }

  `],
})
export class MapComponent {

  readonly p = inject(ProgressService);

  private readonly router = inject(Router);
  private readonly audio = inject(AudioService);

  readonly levels = LEVELS;
  readonly items = ALL_ITEMS;

  readonly msg = signal('Toca un nivel para entrar!');

  readonly heroAt = signal<number>(this.computeStartHero());

  readonly pos = computed(
    () => this.levels.find(l => l.id === this.heroAt()) ?? this.levels[0],
  );

  readonly completedCount = computed(
    () => this.levels.filter(l =>
      l.id === 4 ? this.p.finished() : this.p.isDone(l.id),
    ).length,
  );

  readonly progressPercent = computed(
    () => (this.completedCount() / this.levels.length) * 100,
  );

  readonly collectedCount = computed(() => this.p.found().length);

  /** Última localización desbloqueada, con fallback seguro. */
  private computeStartHero(): number {
    const candidates = this.levels.filter(
      l => this.p.unlocked(l.id) && (l.id < 4 || this.p.done().includes(3)),
    );

    return candidates.length
      ? candidates[candidates.length - 1].id
      : this.levels[0].id;
  }

  isUnlocked(l: Level): boolean {
    return this.p.unlocked(l.id);
  }

  stateOf(l: Level): NodeState {
    if (l.id === 4 ? this.p.finished() : this.p.isDone(l.id)) {
      return 'completed';
    }

    return this.p.unlocked(l.id) ? 'available' : 'locked';
  }

  status(l: Level): string {
    return `node ${this.stateOf(l)}`;
  }

  badge(l: Level): string {
    const s = this.stateOf(l);

    return s === 'completed'
      ? '✔'
      : s === 'locked'
        ? '🔒'
        : '★';
  }

  stateIcon(l: Level): string {
    const s = this.stateOf(l);

    return s === 'completed'
      ? '✓'
      : s === 'locked'
        ? '×'
        : '★';
  }

  ariaFor(l: Level): string {
    const s = this.stateOf(l);

    const suffix = s === 'locked'
      ? 'bloqueado'
      : s === 'completed'
        ? 'completado'
        : 'disponible';

    return `${l.name} – ${suffix}`;
  }

  go(l: Level): void {
    if (!this.p.unlocked(l.id)) {
      this.msg.set('🔒 Complete the previous level first!');
      this.audio.sfx('bad');
      return;
    }

    this.heroAt.set(l.id);
    this.audio.sfx('step');
    this.msg.set(`Going to ${l.name}…`);

    const target = l.id === 4
      ? (this.p.finished()
          ? '/congrats'
          : this.p.cake()
            ? '/candles'
            : '/kitchen')
      : l.route;

    setTimeout(() => this.router.navigateByUrl(target), 950);
  }

  reset(): void {
    if (confirm('Restart the whole adventure?')) {
      this.p.reset();
      this.heroAt.set(this.levels[0].id);
      this.msg.set('Adventure restarted!');
    }
  }
}
