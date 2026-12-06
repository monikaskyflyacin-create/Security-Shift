(() => {
  "use strict";

  const GAME_CONFIG = {
    title: "SECURITY SHIFT",
    width: 960,
    height: 540,
    maxLevels: 4,
    gridSize: 40,
    maxDeltaSeconds: 0.05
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

    constrainToStage(stageWidth, stageHeight, padding = 16) {
      this.x = clamp(this.x, padding, stageWidth - this.width - padding);
      this.y = clamp(this.y, padding, stageHeight - this.height - padding);
    }

    update(dt, stageWidth, stageHeight) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.constrainToStage(stageWidth, stageHeight);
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
      this.ctx = canvas.getContext("2d");
      this.width = GAME_CONFIG.width;
      this.height = GAME_CONFIG.height;

      this.hudElements = {
        level: document.getElementById("hud-level"),
        score: document.getElementById("hud-score"),
        integrity: document.getElementById("hud-integrity"),
        status: document.getElementById("hud-status")
      };

      this.keys = new Set();
      this.lastTimestamp = 0;
      this.scanOffset = 0;

      this.state = {
        mode: "STANDBY", // STANDBY | ACTIVE | PAUSED
        level: 1,
        maxLevels: GAME_CONFIG.maxLevels,
        score: 0,
        integrity: 100,
        shiftTime: 0,
        collisionActive: false
      };

      // Baseline sprites to verify single-screen rendering and AABB collision
      this.player = new Sprite({
        x: 120,
        y: this.height / 2 - 18,
        width: 36,
        height: 36,
        color: "#38bdf8",
        label: "GUARD"
      });
      this.playerSpeed = 240;

      this.checkpoint = new Sprite({
        x: this.width - 160,
        y: this.height / 2 - 22,
        width: 44,
        height: 44,
        color: "#34d399",
        label: "TERMINAL"
      });

      this.bindEvents();
      this.syncHUD();
    }

    bindEvents() {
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
      this.scanOffset = (this.scanOffset + dt * 45) % this.height;

      if (this.state.mode !== "ACTIVE") {
        return;
      }

      this.state.shiftTime += dt;
      this.handlePlayerInput();
      this.player.update(dt, this.width, this.height);

      this.state.collisionActive = this.player.collidesWith(this.checkpoint);
    }

    drawGrid(ctx) {
      ctx.save();
      ctx.strokeStyle = "rgba(30, 45, 74, 0.55)";
      ctx.lineWidth = 1;

      for (let x = 0; x <= this.width; x += GAME_CONFIG.gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
        ctx.stroke();
      }

      for (let y = 0; y <= this.height; y += GAME_CONFIG.gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
        ctx.stroke();
      }

      // Perimeter security frame
      ctx.strokeStyle = "rgba(56, 189, 248, 0.3)";
      ctx.lineWidth = 2;
      ctx.strokeRect(12, 12, this.width - 24, this.height - 24);
      ctx.restore();
    }

    drawScannerLine(ctx) {
      ctx.save();
      const grad = ctx.createLinearGradient(0, this.scanOffset - 18, 0, this.scanOffset + 2);
      grad.addColorStop(0, "rgba(56, 189, 248, 0)");
      grad.addColorStop(1, "rgba(56, 189, 248, 0.08)");
      ctx.fillStyle = grad;
      ctx.fillRect(12, Math.max(12, this.scanOffset - 18), this.width - 24, 20);
      ctx.restore();
    }

    drawCanvasHUD(ctx) {
      ctx.save();
      ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
      ctx.font = "600 12px Consolas, monospace";
      ctx.textAlign = "left";
      ctx.fillText(
        `SECTOR 0${this.state.level} // SHIFT TIME: ${this.state.shiftTime.toFixed(1)}s`,
        24,
        34
      );

      if (this.state.collisionActive) {
        ctx.fillStyle = "#34d399";
        ctx.textAlign = "right";
        ctx.fillText("COLLISION: TERMINAL LINKED", this.width - 24, 34);
      }
      ctx.restore();
    }

    drawOverlay(ctx, title, subtitle) {
      ctx.save();
      ctx.fillStyle = "rgba(6, 10, 18, 0.78)";
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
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
      ctx.clearRect(0, 0, this.width, this.height);

      ctx.fillStyle = "#060a12";
      ctx.fillRect(0, 0, this.width, this.height);

      this.drawGrid(ctx);
      this.drawScannerLine(ctx);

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
