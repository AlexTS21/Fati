import { Component, input } from '@angular/core';

@Component({
  selector: 'app-raccoonsleep',
  standalone: true,
  template: `
    <div class="raccoon-wrapper" [class.cheer]="cheer()">
      <img src="assets/racoonsleep.png" alt="Mapache" class="raccoon-img" />
    </div>
  `,
  styles: [`
    :host {
      display: inline-block;
      font-size: calc(var(--s, 1) * 16px);
    }

    .raccoon-wrapper {
      width: 6em; /* Ajusta según el tamaño que quieras base */
      height: 6.8em;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      animation: bob 1s steps(2) infinite;
    }

    .raccoon-wrapper.cheer {
      animation: jump 0.5s steps(4) infinite;
    }

    .raccoon-img {
      width: 100%;
      height: auto;
      image-rendering: pixelated; /* Muy importante para pixel art */
      object-fit: contain;
      filter: drop-shadow(0 4px 2px rgba(0,0,0,0.5)); /* Sombra opcional */
    }

    @keyframes bob {
      50% { transform: translateY(-0.3em); }
    }

    @keyframes jump {
      50% { transform: translateY(-1em); }
    }
  `]
})
export class RaccoonSleepComponent {
  cheer = input(false);
}