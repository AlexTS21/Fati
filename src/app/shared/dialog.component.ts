
import { Component, input, output } from '@angular/core';
import { HeroComponent } from './hero.component';

@Component({
  selector: 'app-dialog',
  standalone: true,
  imports: [HeroComponent],
  template: `
    <div class="overlay">
      <div class="panel dlg">
        <div class="dialog-header">
          <span class="pixel-icon">✦</span>
          <span class="header-text">RACCOON QUEST</span>
          <span class="pixel-icon">✦</span>
        </div>

        <div class="hero-container">
          <app-hero [cheer]="cheer()" style="--s:.7" />
        </div>

        @if (image()) {
          <div class="dialog-image">
            <img [src]="image()" alt="Dialog illustration" />
          </div>
        }

        <div class="dialog-content">
          <p>{{ text() }}</p>
        </div>

        <button class="btn dialog-btn" (click)="closed.emit()">
          {{ label() }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .overlay {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: rgba(5, 8, 25, .78);
      backdrop-filter: blur(4px);
      animation: fadeIn .25s ease-out;
    }

    .dlg {
      position: relative;
      width: 100%;
      max-width: 560px;
      padding: 24px;
      text-align: center;
      background: linear-gradient(145deg, #20264b, #11172f);
      border: 4px solid #e8b85c;
      outline: 3px solid #090e24;
      box-shadow:
        0 0 0 2px #e8b85c,
        8px 8px 0 rgba(0, 0, 0, .45),
        0 0 35px rgba(105, 119, 255, .18);
      image-rendering: pixelated;
      animation: pop .3s cubic-bezier(.2, .8, .3, 1.2);
    }

    .dialog-header {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      padding-bottom: 12px;
      border-bottom: 2px dashed rgba(232, 184, 92, .4);
      color: #f5cf7a;
      font-family: monospace;
      font-size: 13px;
      font-weight: 900;
      letter-spacing: 3px;
    }

    .pixel-icon {
      color: #f8d98e;
      font-size: 16px;
      animation: twinkle 1.5s infinite alternate;
    }

    .hero-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 110px;
      padding: 8px 0 0;
    }

    .dialog-image {
      display: flex;
      justify-content: center;
      margin: 10px auto 16px;
    }

    .dialog-image img {
      display: block;
      max-width: 100%;
      max-height: 220px;
      object-fit: contain;
      image-rendering: pixelated;
      border: 3px solid #d9ae61;
      box-shadow: 4px 4px 0 #090e24;
    }

    .dialog-content {
      margin: 8px 0 20px;
      padding: 16px;
      background: rgba(7, 12, 34, .65);
      border: 2px solid rgba(139, 155, 220, .25);
      box-shadow: inset 0 0 12px rgba(0, 0, 0, .2);
    }

    p {
      margin: 0;
      color: #f1f1ff;
      font-family: monospace;
      font-size: clamp(14px, 3vw, 17px);
      line-height: 1.7;
      white-space: pre-line;
      text-shadow: 1px 2px #080d20;
    }

    .dialog-btn {
      min-width: 180px;
      padding: 12px 22px;
      color: #29203a;
      background: #f2c66d;
      border: 3px solid #ffe5a3;
      box-shadow: 0 4px 0 #9b672d;
      font-family: monospace;
      font-weight: 900;
      letter-spacing: 1px;
      cursor: pointer;
      transition: transform .12s, box-shadow .12s, background .12s;
    }

    .dialog-btn:hover {
      background: #ffda87;
      transform: translateY(-2px);
      box-shadow: 0 6px 0 #9b672d;
    }

    .dialog-btn:active {
      transform: translateY(3px);
      box-shadow: 0 1px 0 #9b672d;
    }

    @keyframes pop {
      from { opacity: 0; transform: scale(.65); }
      to { opacity: 1; transform: scale(1); }
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes twinkle {
      from { opacity: .5; transform: scale(.85); }
      to { opacity: 1; transform: scale(1.15); }
    }

    @media (max-width: 480px) {
      .dlg { padding: 18px 14px; }
      .dialog-header {
        font-size: 11px;
        letter-spacing: 2px;
      }
      .hero-container { min-height: 95px; }
    }
  `],
})
export class DialogComponent {
  text = input.required<string>();
  label = input('NEXT ▶');
  cheer = input(false);
  image = input<string | null>(null);
  closed = output<void>();
}
