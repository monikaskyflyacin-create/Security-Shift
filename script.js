(() => {
  "use strict";

  const LOGICAL_WIDTH = 960;
  const LOGICAL_HEIGHT = 540;
  const BOUNDARY_MARGIN = 24;

  const GAME_CONFIG = {
    title: "SECURITY SHIFT",
    width: LOGICAL_WIDTH,
    height: LOGICAL_HEIGHT,
    aspectRatio: LOGICAL_WIDTH / LOGICAL_HEIGHT,
    maxDpr: 2,
    maxLevels: 4,
    gridSize: 40,
    maxDeltaSeconds: 0.05,
    bounds: {
      left: BOUNDARY_MARGIN,
      top: BOUNDARY_MARGIN,
      right: LOGICAL_WIDTH - BOUNDARY_MARGIN,
      bottom: LOGICAL_HEIGHT - BOUNDARY_MARGIN,
      width: LOGICAL_WIDTH - BOUNDARY_MARGIN * 2,
      height: LOGICAL_HEIGHT - BOUNDARY_MARGIN * 2,
      margin: BOUNDARY_MARGIN
    }
  };

  /**
   * Axis-Aligned Bounding Box (AABB) sprite collision check.
   * Shared collision primitive used across all game entities and phases.
   */
  function checkSpriteCollision(a, b) {
    if (!a || !b || a.active === false || b.active === false) {
      return false;
    }
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  class Sprite {
    constructor({ x = 0, y = 0, width = 32, height = 32, color = "#38bdf8", label = "" } = {}) {
      this.x = x;
      this.y = y;
      this.width = width;
      this.height = height;
      this.vx = 0;
      this.vy = 0;
      this.color = color;
      this.label = label;
      this.active = true;
      this.touchingBoundary = false;
    }

    getBounds() {
      return {
        x: this.x,
        y: this.y,
        width: this.width,
        height: this.height
      };
    }

    collidesWith(other) {
      return checkSpriteCollision(this, other);
    }

    constrainToBounds(bounds = GAME_CONFIG.bounds) {
      const minX = bounds.left;
      const maxX = bounds.right - this.width;
      const minY = bounds.top;
      const maxY = bounds.bottom - this.height;

      const clampedX = clamp(this.x, minX, maxX);
      const clampedY = clamp(this.y, minY, maxY);

      this.touchingBoundary = clampedX !== this.x || clampedY !== this.y;
      this.x = clampedX;
      this.y = clampedY;
    }

    update(dt, bounds = GAME_CONFIG.bounds) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.constrainToBounds(bounds);
    }

    draw(ctx) {
      if (!this.active) return;
      ctx.save();
      ctx.fillStyle = this.color;
      ctx.fillRect(this.x, this.y, this.width, this.height);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(this.x, this.y, this.width, this.height);
      ctx.restore();
    }
  }

  class SecurityShiftGame {
    constructor(canvas) {
      this.canvas = canvas;
      this.stage = canvas.parentElement;
      this.ctx = canvas.getContext("2d", { alpha: false });
      this.width = GAME_CONFIG.width;
      this.height = GAME_CONFIG.height;
      this.bounds = GAME_CONFIG.bounds;

      this.displayScale = 1;
      this.dpr = 1;

      this.hudElements = {
        level: document.getElementById("hud-level"),
        score: document.getElementById("hud-score"),
        integrity: document.getElementById("hud-integrity"),
        status: document.getElementById("hud-status"),
        viewportInfo: document.getElementById("viewport-info")
      };

      this.keys = new Set();
      this.lastTimestamp = 0;
      this.scanOffset = this.bounds.top;

      this.state = {
        mode: "STANDBY", // STANDBY | ACTIVE | PAUSED
        level: 1,
        maxLevels: GAME_CONFIG.maxLevels,
        score: 0,
        integrity: 100,
        shiftTime: 0,
        collisionActive: false,
        atBoundary: false
      };

      // Baseline sprites to verify single-screen rendering, boundaries, and AABB collision
      this.player = new Sprite({
        x: this.bounds.left + 80,
        y: this.height / 2 - 18,
        width: 36,
        height: 36,
        color: "#38bdf8",
        label: "GUARD"
      });
      this.playerSpeed = 240;

      this.checkpoint = new Sprite({
        x: this.bounds.right - 124,
        y: this.height / 2 - 22,
        width: 44,
        height: 44,
        color: "#34d399",
        label: "TERMINAL"
      });

      this.configureCanvas();
      this.bindEvents();
      this.syncHUD();
    }

    /**
     * Configure logical coordinates, HiDPI backing store, and desktop viewport fit.
     */
    configureCanvas() {
      const stageRect = this.stage
        ? this.stage.getBoundingClientRect()
        : { width: this.width, height: this.height };

      const availWidth = Math.max(320, stageRect.width - 4);
      const availHeight = Math.max(180, stageRect.height - 4);

      let targetWidth = availWidth;
      let targetHeight = targetWidth / GAME_CONFIG.aspectRatio;

      if (targetHeight > availHeight) {
        targetHeight = availHeight;
        targetWidth = targetHeight * GAME_CONFIG.aspectRatio;
      }

      targetWidth = Math.floor(targetWidth);
      targetHeight = Math.floor(targetHeight);

      this.displayScale = targetWidth / this.width;
      this.dpr = clamp(window.devicePixelRatio || 1, 1, GAME_CONFIG.maxDpr);

      this.canvas.style.width = `${targetWidth}px`;
      this.canvas.style.height = `${targetHeight}px`;

      const backingWidth = Math.round(this.width * this.dpr);
      const backingHeight = Math.round(this.height * this.dpr);

      if (this.canvas.width !== backingWidth || this.canvas.height !== backingHeight) {
        this.canvas.width = backingWidth;
        this.canvas.height = backingHeight;
      }

      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.ctx.imageSmoothingEnabled = true;

      if (this.hudElements.viewportInfo) {
        this.hudElements.viewportInfo.textContent =
          `${targetWidth}×${targetHeight} (${this.displayScale.toFixed(2)}x | DPR ${this.dpr.toFixed(1)})`;
      }
    }

    /**
     * Convert desktop browser pointer coordinates into logical 960x540 canvas coordinates.
     */
    screenToCanvas(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.width / rect.width;
      const scaleY = this.height / rect.height;
      return {
        x: clamp((clientX - rect.left) * scaleX, 0, this.width),
        y: clamp((clientY - rect.top) * scaleY, 0, this.height)
      };
    }

    bindEvents() {
      window.addEventListener("resize", () => {
        this.configureCanvas();
      });

      if (typeof ResizeObserver !== "undefined" && this.stage) {
        this.resizeObserver = new ResizeObserver(() => {
          this.configureCanvas();
        });
        this.resizeObserver.observe(this.stage);
      }

      window.addEventListener("blur", () => {
        this.keys.clear();
        this.player.vx = 0;
        this.player.vy = 0;
      });

      window.addEventListener("keydown", (event) => {
        const key = event.key.toLowerCase();
        if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
          event.preventDefault();
        }
        this.keys.add(key);

        if (key === " " || key === "enter") {
          if (this.state.mode === "STANDBY") {
            this.startShift();
          }
        } else if (key === "p") {
          this.togglePause();
        }
      });

      window.addEventListener("keyup", (event) => {
        this.keys.delete(event.key.toLowerCase());
      });

      this.canvas.addEventListener("click", () => {
        if (this.state.mode === "STANDBY") {
          this.startShift();
        }
      });
    }

    startShift() {
      this.state.mode = "ACTIVE";
      this.syncHUD();
    }

    togglePause() {
      if (this.state.mode === "ACTIVE") {
        this.state.mode = "PAUSED";
      } else if (this.state.mode === "PAUSED") {
        this.state.mode = "ACTIVE";
      }
      this.syncHUD();
    }

    syncHUD() {
      const { level, score, integrity, status } = this.hudElements;
      level.textContent = `${this.state.level} / ${this.state.maxLevels}`;
      score.textContent = String(this.state.score).padStart(4, "0");
      integrity.textContent = `${this.state.integrity}%`;

      status.textContent = this.state.mode;
      status.className = "hud-value";
      if (this.state.mode === "ACTIVE") {
        status.classList.add("status-active");
      } else if (this.state.mode === "PAUSED") {
        status.classList.add("status-paused");
      } else {
        status.classList.add("status-standby");
      }
    }

    handlePlayerInput() {
      let moveX = 0;
      let moveY = 0;

      if (this.keys.has("arrowleft") || this.keys.has("a")) moveX -= 1;
      if (this.keys.has("arrowright") || this.keys.has("d")) moveX += 1;
      if (this.keys.has("arrowup") || this.keys.has("w")) moveY -= 1;
      if (this.keys.has("arrowdown") || this.keys.has("s")) moveY += 1;

      if (moveX !== 0 && moveY !== 0) {
        const invDiag = 1 / Math.SQRT2;
        moveX *= invDiag;
        moveY *= invDiag;
      }

      this.player.vx = moveX * this.playerSpeed;
      this.player.vy = moveY * this.playerSpeed;
    }

    update(dt) {
      const span = this.bounds.height;
      this.scanOffset =
        this.bounds.top + ((this.scanOffset - this.bounds.top + dt * 55) % span);

      if (this.state.mode !== "ACTIVE") {
        return;
      }

      this.state.shiftTime += dt;
      this.handlePlayerInput();
      this.player.update(dt, this.bounds);

      this.state.atBoundary = this.player.touchingBoundary;
      this.state.collisionActive = this.player.collidesWith(this.checkpoint);
    }

    drawBackground(ctx) {
      ctx.save();
      const bgGrad = ctx.createRadialGradient(
        this.width / 2,
        this.height / 2,
        40,
        this.width / 2,
        this.height / 2,
        this.width * 0.65
      );
      bgGrad.addColorStop(0, "#0d172a");
      bgGrad.addColorStop(0.65, "#070c17");
      bgGrad.addColorStop(1, "#04070e");

      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.width, this.height);

      // Playable interior floor plate
      ctx.fillStyle = "rgba(10, 18, 34, 0.72)";
      ctx.fillRect(
        this.bounds.left,
        this.bounds.top,
        this.bounds.width,
        this.bounds.height
      );
      ctx.restore();
    }

    drawGrid(ctx) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(this.bounds.left, this.bounds.top, this.bounds.width, this.bounds.height);
      ctx.clip();

      ctx.strokeStyle = "rgba(30, 45, 74, 0.55)";
      ctx.lineWidth = 1;

      for (let x = this.bounds.left; x <= this.bounds.right; x += GAME_CONFIG.gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, this.bounds.top);
        ctx.lineTo(x, this.bounds.bottom);
        ctx.stroke();
      }

      for (let y = this.bounds.top; y <= this.bounds.bottom; y += GAME_CONFIG.gridSize) {
        ctx.beginPath();
        ctx.moveTo(this.bounds.left, y);
        ctx.lineTo(this.bounds.right, y);
        ctx.stroke();
      }

      // Subtle center security corridor guides
      ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(this.bounds.left, this.height / 2);
      ctx.lineTo(this.bounds.right, this.height / 2);
      ctx.moveTo(this.width / 2, this.bounds.top);
      ctx.lineTo(this.width / 2, this.bounds.bottom);
      ctx.stroke();

      ctx.restore();
    }

    drawBoundaries(ctx) {
      const { left, top, width, height, right, bottom } = this.bounds;
      ctx.save();

      // Outer margin dimming
      ctx.strokeStyle = this.state.atBoundary
        ? "rgba(251, 191, 36, 0.75)"
        : "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 2;
      ctx.strokeRect(left, top, width, height);

      // Corner security brackets
      const bracket = 18;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      const corners = [
        [left, top, 1, 1],
        [right, top, -1, 1],
        [left, bottom, 1, -1],
        [right, bottom, -1, -1]
      ];

      for (const [cx, cy, dx, dy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx + dx * bracket, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * bracket);
        ctx.stroke();
      }

      ctx.restore();
    }

    drawScannerLine(ctx) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(this.bounds.left, this.bounds.top, this.bounds.width, this.bounds.height);
      ctx.clip();

      const grad = ctx.createLinearGradient(0, this.scanOffset - 22, 0, this.scanOffset + 2);
      grad.addColorStop(0, "rgba(56, 189, 248, 0)");
      grad.addColorStop(1, "rgba(56, 189, 248, 0.09)");
      ctx.fillStyle = grad;
      ctx.fillRect(this.bounds.left, this.scanOffset - 22, this.bounds.width, 24);
      ctx.restore();
    }

    drawCanvasHUD(ctx) {
      ctx.save();
      ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
      ctx.font = "600 12px Consolas, monospace";
      ctx.textAlign = "left";
      ctx.fillText(
        `SECTOR 0${this.state.level} // SHIFT TIME: ${this.state.shiftTime.toFixed(1)}s`,
        this.bounds.left + 12,
        this.bounds.top + 20
      );

      ctx.textAlign = "right";
      if (this.state.collisionActive) {
        ctx.fillStyle = "#34d399";
        ctx.fillText("COLLISION: TERMINAL LINKED", this.bounds.right - 12, this.bounds.top + 20);
      } else if (this.state.atBoundary) {
        ctx.fillStyle = "#fbbf24";
        ctx.fillText("PERIMETER BOUNDARY", this.bounds.right - 12, this.bounds.top + 20);
      }
      ctx.restore();
    }

    drawOverlay(ctx, title, subtitle) {
      ctx.save();
      ctx.fillStyle = "rgba(4, 7, 14, 0.78)";
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(this.width / 2 - 240, this.height / 2 - 75, 480, 150);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "700 34px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(title, this.width / 2, this.height / 2 - 12);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "600 14px Consolas, monospace";
      ctx.fillText(subtitle, this.width / 2, this.height / 2 + 28);
      ctx.restore();
    }

    render() {
      const ctx = this.ctx;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.width, this.height);

      this.drawBackground(ctx);
      this.drawGrid(ctx);
      this.drawScannerLine(ctx);
      this.drawBoundaries(ctx);

      this.checkpoint.draw(ctx);
      this.player.draw(ctx);
      this.drawCanvasHUD(ctx);

      if (this.state.mode === "STANDBY") {
        this.drawOverlay(ctx, GAME_CONFIG.title, "PRESS SPACE OR CLICK TO BEGIN SHIFT");
      } else if (this.state.mode === "PAUSED") {
        this.drawOverlay(ctx, "SHIFT PAUSED", "PRESS P TO RESUME");
      }
    }

    loop = (timestamp) => {
      if (!this.lastTimestamp) {
        this.lastTimestamp = timestamp;
      }
      const dt = Math.min((timestamp - this.lastTimestamp) / 1000, GAME_CONFIG.maxDeltaSeconds);
      this.lastTimestamp = timestamp;

      this.update(dt);
      this.render();
      requestAnimationFrame(this.loop);
    };

    start() {
      requestAnimationFrame(this.loop);
    }
  }

  window.SecurityShift = {
    GAME_CONFIG,
    Sprite,
    checkSpriteCollision,
    SecurityShiftGame
  };

  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) return;
    const game = new SecurityShiftGame(canvas);
    game.start();
  });
})();
