/**
 * Reusable Shutter Transition & Loading Engine
 * Controls:
 * - Initial Launch Loading & Shutter Opening (Image 1 & 2)
 * - Reusable Page Transitions (Graphs, Models, Predictor, Home):
 *   1. Shutter doors slide shut cleanly and meet at center (no seam)
 *   2. Logo rotates & progress bar charges 0% to 100%
 *   3. Switches destination page behind closed doors
 *   4. Shutter doors part open horizontally to reveal destination page!
 */

class ShutterController {
  constructor() {
    this.wrapper = document.getElementById('shutter-loader-wrapper');
    this.progressBar = document.getElementById('shutter-progress-fill');
    this.progressText = document.getElementById('shutter-progress-text');
    this.isTransitioning = false;

    this.init();
  }

  init() {
    if (!this.wrapper || !this.progressBar || !this.progressText) return;

    // Run initial launch load from Image 1
    this.chargeProgress(2200, () => {
      this.openShutters();
    });
  }

  /**
   * Smoothly animates progress bar from 0% to 100%
   */
  chargeProgress(duration, onComplete) {
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth cubic-out easing
      const eased = 1 - Math.pow(1 - t, 3);
      const pct = Math.min(100, Math.floor(eased * 100));

      this.progressBar.style.width = `${pct}%`;
      this.progressText.textContent = `${pct}%`;

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        this.progressBar.style.width = '100%';
        this.progressText.textContent = '100%';
        if (onComplete) onComplete();
      }
    };

    requestAnimationFrame(step);
  }

  /**
   * Parts the shutter doors horizontally to reveal the page behind
   */
  openShutters(onDone) {
    this.wrapper.style.display = 'block';
    this.wrapper.style.pointerEvents = 'none';

    // Slide doors open with cinematic parting reveal
    requestAnimationFrame(() => {
      this.wrapper.classList.add('open');
    });

    // Cleanup after doors fully clear screen (1150ms)
    setTimeout(() => {
      this.wrapper.style.display = 'none';
      this.isTransitioning = false;
      if (onDone) onDone();
    }, 1200);
  }

  /**
   * Reusable Shutter Page Transition:
   * 1. Slides shutter doors shut
   * 2. Charges progress 0% to 100% with the rotating leaf logo
   * 3. Executes page switch callback behind closed doors
   * 4. Opens shutter doors to reveal destination page!
   */
  transitionTo(switchPageCallback) {
    if (this.isTransitioning) return;
    this.isTransitioning = true;

    // Reset progress to 0% immediately
    this.progressBar.style.width = '0%';
    this.progressText.textContent = '0%';

    // Make wrapper active and visible
    this.wrapper.style.display = 'block';
    this.wrapper.style.pointerEvents = 'auto';

    // Slide doors shut
    requestAnimationFrame(() => {
      this.wrapper.classList.remove('open');
    });

    // Wait for doors to close completely (700ms), then load to 100%
    setTimeout(() => {
      this.chargeProgress(850, () => {
        // Switch destination page behind closed doors
        if (switchPageCallback) {
          switchPageCallback();
        }

        // Brief hold at 100% (160ms), then part doors open!
        setTimeout(() => {
          this.openShutters();
        }, 160);
      });
    }, 700);
  }
}

function initShutterController() {
  window.shutter = new ShutterController();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initShutterController);
} else {
  initShutterController();
}
