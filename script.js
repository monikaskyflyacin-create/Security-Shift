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
   * Level layout definitions.
   * Phase 3 defines the single-screen Sector 01 environment with a starting position,
   * exit position, walkable corridors, and solid security obstacles.
   */
  const LEVEL_LAYOUTS = {
    1: {
      name: "SECTOR 01 // LOBBY CORRIDORS",
      startZone: { x: 48, y: 230, width: 76, height: 80, label: "START" },
      exitZone: { x: 836, y: 230, width: 76, height: 80, label: "EXIT" },
      walkablePaths: [
        // Left entry hall & right extraction hall
        { x: 24, y: 52, width: 156, height: 436 },
        { x: 788, y: 52, width: 148, height: 436 },
        // Three horizontal security corridors
        { x: 180, y: 52, width: 608, height: 116 },
        { x: 180, y: 214, width: 608, height: 112 },
        { x: 180, y: 372, width: 608, height: 116 },
        // Vertical cross-corridors
        { x: 336, y: 168, width: 88, height: 204 },
        { x: 556, y: 168, width: 88, height: 204 }
      ],
      obstacles: [
        // Top and bottom perimeter walls
        { x: 24, y: 24, width: 912, height: 28, kind: "wall", label: "NORTH WALL" },
        { x: 24, y: 488, width: 912, height: 28, kind: "wall", label: "SOUTH WALL" },
        // Interior dividing walls separating corridors
        { x: 180, y: 168, width: 156, height: 46, kind: "wall", label: "PARTITION" },
        { x: 180, y: 326, width: 156, height: 46, kind: "wall", label: "PARTITION" },
        { x: 424, y: 168, width: 132, height: 46, kind: "server", label: "SERVER RACK" },
        { x: 424, y: 326, width: 132, height: 46, kind: "server", label: "SERVER RACK" },
        { x: 644, y: 168, width: 144, height: 46, kind: "wall", label: "PARTITION" },
        { x: 644, y: 326, width: 144, height: 46, kind: "wall", label: "PARTITION" },
        // Tactical cover obstacles inside corridors
        { x: 452, y: 96, width: 72, height: 28, kind: "console", label: "CONSOLE" },
        { x: 464, y: 254, width: 48, height: 32, kind: "pillar", label: "PILLAR" },
        { x: 452, y: 416, width: 72, height: 28, kind: "console", label: "CONSOLE" }
      ]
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
      this.touchingObstacle = false;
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

    /**
     * Move with axis-separated AABB collision resolution against obstacles and stage bounds.
     */
    moveWithObstacles(dt, obstacles = [], bounds = GAME_CONFIG.bounds) {
      let hitObstacle = false;

      // Resolve X axis
      this.x += this.vx * dt;
      const clampedX = clamp(this.x, bounds.left, bounds.right - this.width);
      const hitBoundX = clampedX !== this.x;
      this.x = clampedX;
      for (const obs of obstacles) {
        if (!obs.solid || !checkSpriteCollision(this, obs)) continue;
        hitObstacle = true;
        if (this.vx > 0) {
          this.x = obs.x - this.width;
        } else if (this.vx < 0) {
          this.x = obs.x + obs.width;
        }
      }

      // Resolve Y axis
      this.y += this.vy * dt;
      const clampedY = clamp(this.y, bounds.top, bounds.bottom - this.height);
      const hitBoundY = clampedY !== this.y;
      this.y = clampedY;
      for (const obs of obstacles) {
        if (!obs.solid || !checkSpriteCollision(this, obs)) continue;
        hitObstacle = true;
        if (this.vy > 0) {
          this.y = obs.y - this.height;
        } else if (this.vy < 0) {
          this.y = obs.y + obs.height;
        }
      }

      this.touchingObstacle = hitObstacle;
      this.touchingBoundary = hitBoundX || hitBoundY;
    }

    update(dt, bounds = GAME_CONFIG.bounds, obstacles = []) {
      if (obstacles.length > 0) {
        this.moveWithObstacles(dt, obstacles, bounds);
      } else {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.touchingObstacle = false;
        this.constrainToBounds(bounds);
      }
    }

    draw(ctx) {
      if (!this.active) return;
      ctx.save();
      ctx.fillStyle = this.color;
      ctx.fillRect(this.x, this.y, this.width, this.height);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(this.x, this.y, this.width, this.height);
      ctx.restore();
    }
  }

  class Obstacle extends Sprite {
    constructor({ x, y, width, height, kind = "wall", label = "" }) {
      const palette = {
        wall: "#1e293b",
        server: "#172554",
        console: "#1e3a5f",
        pillar: "#334155"
      };
      super({
        x,
        y,
        width,
        height,
        color: palette[kind] || "#1e293b",
        label
      });
      this.kind = kind;
      this.solid = true;
    }

    draw(ctx) {
      if (!this.active) return;
      ctx.save();

      // Drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.fillRect(this.x + 3, this.y + 4, this.width, this.height);

      // Main obstacle body
      ctx.fillStyle = this.color;
      ctx.fillRect(this.x, this.y, this.width, this.height);

      // Top highlight & border
      ctx.strokeStyle = this.kind === "server" ? "#38bdf8" : "#475569";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(this.x, this.y, this.width, this.height);

      // Detail accents based on obstacle type
      if (this.kind === "server") {
        ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
        for (let sx = this.x + 10; sx < this.x + this.width - 12; sx += 16) {
          ctx.fillRect(sx, this.y + 10, 6, 4);
          ctx.fillRect(sx, this.y + this.height - 14, 6, 4);
        }
      } else if (this.kind === "console") {
        ctx.fillStyle = "rgba(251, 191, 36, 0.35)";
        ctx.fillRect(this.x + 6, this.y + 6, this.width - 12, 4);
      } else {
        ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x + 4, this.y + 4, this.width - 8, this.height - 8);
      }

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
        mode: "STANDBY", // STANDBY | ACTIVE | PAUSED | COMPLETE
        level: 1,
        maxLevels: GAME_CONFIG.maxLevels,
        score: 0,
        integrity: 100,
        shiftTime: 0,
        collisionActive: false,
        atBoundary: false,
        obstacleContact: false,
        onWalkablePath: true
      };

      this.playerSpeed = 240;
      this.player = new Sprite({
        x: 0,
        y: 0,
        width: 32,
        height: 32,
        color: "#38bdf8",
        label: "GUARD"
      });

      this.startZone = null;
      this.exitZone = null;
      this.walkablePaths = [];
      this.obstacles = [];

      this.loadLevel(this.state.level);
      this.configureCanvas();
      this.bindEvents();
      this.syncHUD();
    }

    loadLevel(levelNumber) {
      const layout = LEVEL_LAYOUTS[levelNumber] || LEVEL_LAYOUTS[1];
      this.currentLayoutName = layout.name;
      this.walkablePaths = layout.walkablePaths.map((rect) => ({ ...rect }));

      this.startZone = new Sprite({
        ...layout.startZone,
        color: "rgba(56, 189, 248, 0.18)"
      });

      this.exitZone = new Sprite({
        ...layout.exitZone,
        color: "rgba(52, 211, 153, 0.2)"
      });

      this.obstacles = layout.obstacles.map((obs) => new Obstacle(obs));
      this.resetPlayerToStart();
    }

    resetPlayerToStart() {
      this.player.x = this.startZone.x + (this.startZone.width - this.player.width) / 2;
      this.player.y = this.startZone.y + (this.startZone.height - this.player.height) / 2;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.touchingBoundary = false;
      this.player.touchingObstacle = false;
      this.state.collisionActive = false;
      this.state.atBoundary = false;
      this.state.obstacleContact = false;
    }

    restartShift() {
      this.state.shiftTime = 0;
      this.resetPlayerToStart();
      this.state.mode = "ACTIVE";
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
          } else if (this.state.mode === "COMPLETE") {
            this.restartShift();
          }
        } else if (key === "p") {
          this.togglePause();
        } else if (key === "r") {
          this.restartShift();
        }
      });

      window.addEventListener("keyup", (event) => {
        this.keys.delete(event.key.toLowerCase());
      });

      this.canvas.addEventListener("click", () => {
        if (this.state.mode === "STANDBY") {
          this.startShift();
        } else if (this.state.mode === "COMPLETE") {
          this.restartShift();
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
      } else if (this.state.mode === "COMPLETE") {
        status.classList.add("status-complete");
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

    isPlayerOnWalkablePath() {
      const center = {
        x: this.player.x + this.player.width / 2,
        y: this.player.y + this.player.height / 2,
        width: 1,
        height: 1
      };
      return this.walkablePaths.some((path) => checkSpriteCollision(center, path));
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
      this.player.update(dt, this.bounds, this.obstacles);

      this.state.atBoundary = this.player.touchingBoundary;
      this.state.obstacleContact = this.player.touchingObstacle;
      this.state.onWalkablePath = this.isPlayerOnWalkablePath();

      const reachedExit = this.player.collidesWith(this.exitZone);
      if (reachedExit && !this.state.collisionActive) {
        this.state.collisionActive = true;
        this.state.score += 100;
        this.state.mode = "COMPLETE";
        this.syncHUD();
      }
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
      bgGrad.addColorStop(0, "#0b1426");
      bgGrad.addColorStop(0.65, "#060b15");
      bgGrad.addColorStop(1, "#04070e");

      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.width, this.height);

      // Non-corridor structural sub-floor inside bounds
      ctx.fillStyle = "rgba(8, 14, 28, 0.85)";
      ctx.fillRect(
        this.bounds.left,
        this.bounds.top,
        this.bounds.width,
        this.bounds.height
      );
      ctx.restore();
    }

    drawWalkablePaths(ctx) {
      ctx.save();
      for (const path of this.walkablePaths) {
        ctx.fillStyle = "rgba(17, 30, 54, 0.9)";
        ctx.fillRect(path.x, path.y, path.width, path.height);

        ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
        ctx.lineWidth = 1;
        ctx.strokeRect(path.x, path.y, path.width, path.height);
      }

      // Subtle dashed lane centerlines along main horizontal corridors
      ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
      ctx.setLineDash([10, 10]);
      ctx.lineWidth = 1.5;
      for (const laneY of [110, 270, 430]) {
        ctx.beginPath();
        ctx.moveTo(160, laneY);
        ctx.lineTo(808, laneY);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawGrid(ctx) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(this.bounds.left, this.bounds.top, this.bounds.width, this.bounds.height);
      ctx.clip();

      ctx.strokeStyle = "rgba(30, 45, 74, 0.45)";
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

      ctx.restore();
    }

    drawZone(ctx, zone, accentColor, labelText) {
      ctx.save();
      ctx.fillStyle = zone.color;
      ctx.fillRect(zone.x, zone.y, zone.width, zone.height);

      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);
      ctx.setLineDash([]);

      ctx.fillStyle = accentColor;
      ctx.font = "700 11px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(labelText, zone.x + zone.width / 2, zone.y - 6);
      ctx.restore();
    }

    drawBoundaries(ctx) {
      const { left, top, width, height, right, bottom } = this.bounds;
      ctx.save();

      ctx.strokeStyle = this.state.atBoundary
        ? "rgba(251, 191, 36, 0.75)"
        : "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 2;
      ctx.strokeRect(left, top, width, height);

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
      grad.addColorStop(1, "rgba(56, 189, 248, 0.08)");
      ctx.fillStyle = grad;
      ctx.fillRect(this.bounds.left, this.scanOffset - 22, this.bounds.width, 24);
      ctx.restore();
    }

    drawCanvasHUD(ctx) {
      ctx.save();
      ctx.fillStyle = "rgba(148, 163, 184, 0.88)";
      ctx.font = "600 12px Consolas, monospace";
      ctx.textAlign = "left";
      ctx.fillText(
        `${this.currentLayoutName} // TIME: ${this.state.shiftTime.toFixed(1)}s`,
        this.bounds.left + 12,
        this.bounds.top + 18
      );

      ctx.textAlign = "right";
      if (this.state.collisionActive) {
        ctx.fillStyle = "#34d399";
        ctx.fillText("EXIT REACHED", this.bounds.right - 12, this.bounds.top + 18);
      } else if (this.state.obstacleContact) {
        ctx.fillStyle = "#fbbf24";
        ctx.fillText("OBSTACLE BLOCK", this.bounds.right - 12, this.bounds.top + 18);
      } else if (this.state.atBoundary) {
        ctx.fillStyle = "#fbbf24";
        ctx.fillText("PERIMETER BOUNDARY", this.bounds.right - 12, this.bounds.top + 18);
      }
      ctx.restore();
    }

    drawOverlay(ctx, title, subtitle) {
      ctx.save();
      ctx.fillStyle = "rgba(4, 7, 14, 0.78)";
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(this.width / 2 - 250, this.height / 2 - 75, 500, 150);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "700 32px 'Segoe UI', sans-serif";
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
      this.drawWalkablePaths(ctx);
      this.drawGrid(ctx);
      this.drawScannerLine(ctx);

      this.drawZone(ctx, this.startZone, "#38bdf8", "START BAY");
      this.drawZone(ctx, this.exitZone, "#34d399", "EXIT BAY");

      for (const obstacle of this.obstacles) {
        obstacle.draw(ctx);
      }

      this.drawBoundaries(ctx);
      this.player.draw(ctx);
      this.drawCanvasHUD(ctx);

      if (this.state.mode === "STANDBY") {
        this.drawOverlay(ctx, GAME_CONFIG.title, "PRESS SPACE OR CLICK TO BEGIN SHIFT");
      } else if (this.state.mode === "PAUSED") {
        this.drawOverlay(ctx, "SHIFT PAUSED", "PRESS P TO RESUME");
      } else if (this.state.mode === "COMPLETE") {
        this.drawOverlay(ctx, "SECTOR CLEARED", "EXIT REACHED // PRESS SPACE OR R TO REPLAY");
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
    LEVEL_LAYOUTS,
    Sprite,
    Obstacle,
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
