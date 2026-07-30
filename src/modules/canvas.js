/**
 * CanvasNeuralVisualizer — Handles HTML5 2D Canvas ambient brain signal oscilloscope animation.
 */
export class CanvasNeuralVisualizer {
  constructor(canvasId = 'neural-signal-canvas') {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.animId = null;
    this.time = 0;
    this.isThinking = false;
  }

  init() {
    if (!this.canvas || !this.ctx) return;
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.start();
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = 280;
    this.canvas.height = 280;
  }

  setThinking(thinking) {
    this.isThinking = thinking;
  }

  start() {
    if (this.animId) cancelAnimationFrame(this.animId);

    const render = () => {
      this.draw();
      this.animId = requestAnimationFrame(render);
    };
    render();
  }

  stop() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
  }

  draw() {
    if (!this.ctx || !this.canvas) return;
    const { width, height } = this.canvas;
    const ctx = this.ctx;
    const cx = width / 2;
    const cy = height / 2;

    ctx.clearRect(0, 0, width, height);

    this.time += this.isThinking ? 0.05 : 0.015;

    // Outer cyber rings
    for (let r = 0; r < 3; r++) {
      const radius = 65 + r * 22;
      const speed = (r % 2 === 0 ? 1 : -1) * (this.isThinking ? 0.04 : 0.01);

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = r === 0 ? 'rgba(0, 242, 254, 0.25)' : (r === 1 ? 'rgba(157, 78, 221, 0.2)' : 'rgba(79, 172, 254, 0.15)');
      ctx.lineWidth = 1.5;
      ctx.setLineDash([12 + r * 6, 18]);
      ctx.lineDashOffset = this.time * 50 * speed;
      ctx.stroke();
    }
    ctx.setLineDash([]); // Reset line dash

    // Inner EEG Sine Wave Pulse
    ctx.beginPath();
    const waveRadius = 45;
    const points = 60;
    for (let i = 0; i <= points; i++) {
      const angle = (i / points) * Math.PI * 2;
      const wave = Math.sin(angle * 6 + this.time * 3) * (this.isThinking ? 6 : 2.5);
      const r = waveRadius + wave;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = this.isThinking ? '#00f2fe' : 'rgba(0, 242, 254, 0.5)';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#00f2fe';
    ctx.shadowBlur = this.isThinking ? 15 : 6;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
}
