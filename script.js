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
   * Level 1 teaches security movement prediction with a clear two-step layout,
   * static cover obstacles, one unified security cycle, and a visible exit.
   */
  const LEVEL_LAYOUTS = {
    1: {
      name: "SECTOR 01 // TRAINING BAY",
      startZone: { x: 48, y: 230, width: 76, height: 80, label: "START" },
      checkpointZone: { x: 462, y: 210, width: 36, height: 120, label: "STEP 2 GATE" },
      exitZone: { x: 836, y: 230, width: 76, height: 80, label: "EXIT" },
      walkablePaths: [
        // Step 1 chamber (left)
        { x: 24, y: 52, width: 438, height: 436 },
        // Midpoint checkpoint bridge (Step 1 -> Step 2)
        { x: 462, y: 210, width: 36, height: 120 },
        // Step 2 chamber (right)
        { x: 498, y: 52, width: 438, height: 436 }
      ],
      guideLines: [
        { x1: 128, y1: 270, x2: 208, y2: 270 },
        { x1: 280, y1: 120, x2: 430, y2: 240 },
        { x1: 280, y1: 420, x2: 430, y2: 300 },
        { x1: 502, y1: 270, x2: 830, y2: 270 }
      ],
      floorHints: [
        { x: 244, y: 78, text: "STEP 1 // NAVIGATE STATIC COVER", color: "rgba(56, 189, 248, 0.72)" },
        { x: 480, y: 196, text: "STEP 1 -> 2", color: "rgba(125, 211, 252, 0.8)" },
        { x: 650, y: 72, text: "STEP 2 // OBSERVE & PREDICT ONE CYCLE", color: "rgba(251, 191, 36, 0.8)" },
        { x: 650, y: 472, text: "PRESS [V] TO TOGGLE PREDICTOR GHOSTS", color: "rgba(148, 163, 184, 0.65)" }
      ],
      obstacles: [
        // Top and bottom perimeter walls
        { x: 24, y: 24, width: 912, height: 28, kind: "wall", label: "NORTH WALL" },
        { x: 24, y: 488, width: 912, height: 28, kind: "wall", label: "SOUTH WALL" },
        // Two-step dividing bulkhead with central checkpoint doorway
        { x: 462, y: 52, width: 36, height: 158, kind: "wall", label: "STEP DIVIDER" },
        { x: 462, y: 330, width: 36, height: 158, kind: "wall", label: "STEP DIVIDER" },
        // Step 1 static obstacles (cover & lane teaching)
        { x: 216, y: 214, width: 52, height: 112, kind: "server", label: "SERVER RACK" },
        { x: 344, y: 120, width: 64, height: 34, kind: "console", label: "CONSOLE" },
        { x: 356, y: 376, width: 44, height: 44, kind: "pillar", label: "PILLAR" },
        // Step 2 static cover pillars framing the security cycle lane
        { x: 548, y: 140, width: 40, height: 40, kind: "pillar", label: "COVER PILLAR" },
        { x: 548, y: 360, width: 40, height: 40, kind: "pillar", label: "COVER PILLAR" },
        { x: 716, y: 120, width: 48, height: 76, kind: "server", label: "SERVER RACK" },
        { x: 716, y: 344, width: 48, height: 76, kind: "server", label: "SERVER RACK" }
      ],
      cycleDuration: 5.0,
      cycleGateX: 664,
      patrols: [
        {
          id: "P-01",
          label: "PATROL DRONE A",
          pattern: "pingpong",
          period: 5.0,
          phaseOffset: 0,
          width: 26,
          height: 26,
          waypoints: [
            { x: 638, y: 78 },
            { x: 638, y: 434 }
          ]
        }
      ],
      detectionZones: [
        {
          id: "D-01",
          label: "EXIT GATE SENSOR",
          x: 774,
          y: 236,
          width: 32,
          height: 68,
          activeWindow: [0.55, 0.94],
          warningLead: 0.08
        }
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

  /**
   * Compute overlap extents and Minimum Translation Vector (MTV) between two AABBs.
   */
  function getCollisionOverlap(a, b) {
    if (!checkSpriteCollision(a, b)) {
      return null;
    }
    const centerAx = a.x + a.width / 2;
    const centerAy = a.y + a.height / 2;
    const centerBx = b.x + b.width / 2;
    const centerBy = b.y + b.height / 2;

    const dx = centerAx - centerBx;
    const dy = centerAy - centerBy;
    const overlapX = (a.width + b.width) / 2 - Math.abs(dx);
    const overlapY = (a.height + b.height) / 2 - Math.abs(dy);

    if (overlapX <= 0 || overlapY <= 0) {
      return null;
    }

    return {
      overlapX,
      overlapY,
      pushX: dx >= 0 ? overlapX : -overlapX,
      pushY: dy >= 0 ? overlapY : -overlapY
    };
  }

  /**
   * Push a sprite out of any overlapping solid static obstacles using MTV separation.
   */
  function resolveStaticCollisions(entity, obstacles = [], bounds = GAME_CONFIG.bounds, hitSet = null) {
    let resolvedAny = false;

    for (const obs of obstacles) {
      if (!obs.solid) continue;
      const overlap = getCollisionOverlap(entity, obs);
      if (!overlap) continue;

      resolvedAny = true;
      if (hitSet) hitSet.add(obs);

      if (overlap.overlapX < overlap.overlapY) {
        entity.x += overlap.pushX;
      } else {
        entity.y += overlap.pushY;
      }
    }

    entity.x = clamp(entity.x, bounds.left, bounds.right - entity.width);
    entity.y = clamp(entity.y, bounds.top, bounds.bottom - entity.height);
    return resolvedAny;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function drawRoundedRect(ctx, x, y, width, height, radius) {
    if (typeof ctx.roundRect === "function") {
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, radius);
      return;
    }
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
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
      this.collidedObstacles = [];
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
     * Move with sub-stepped, axis-separated AABB collision resolution against
     * static obstacles and stage boundaries to prevent tunneling or pass-through.
     */
    moveWithObstacles(dt, obstacles = [], bounds = GAME_CONFIG.bounds) {
      const totalDx = this.vx * dt;
      const totalDy = this.vy * dt;
      const maxStepSize = 8;
      const steps = Math.max(
        1,
        Math.ceil(Math.max(Math.abs(totalDx), Math.abs(totalDy)) / maxStepSize)
      );
      const stepDx = totalDx / steps;
      const stepDy = totalDy / steps;

      const hitObstacles = new Set();
      let hitBoundX = false;
      let hitBoundY = false;

      for (let i = 0; i < steps; i++) {
        // Resolve X axis
        this.x += stepDx;
        const clampedX = clamp(this.x, bounds.left, bounds.right - this.width);
        if (clampedX !== this.x) {
          hitBoundX = true;
          this.x = clampedX;
        }
        for (const obs of obstacles) {
          if (!obs.solid || !checkSpriteCollision(this, obs)) continue;
          hitObstacles.add(obs);
          if (stepDx > 0) {
            this.x = obs.x - this.width;
          } else if (stepDx < 0) {
            this.x = obs.x + obs.width;
          }
        }

        // Resolve Y axis
        this.y += stepDy;
        const clampedY = clamp(this.y, bounds.top, bounds.bottom - this.height);
        if (clampedY !== this.y) {
          hitBoundY = true;
          this.y = clampedY;
        }
        for (const obs of obstacles) {
          if (!obs.solid || !checkSpriteCollision(this, obs)) continue;
          hitObstacles.add(obs);
          if (stepDy > 0) {
            this.y = obs.y - this.height;
          } else if (stepDy < 0) {
            this.y = obs.y + obs.height;
          }
        }
      }

      // Final static MTV safety pass + boundary clamp
      const mtvResolved = resolveStaticCollisions(this, obstacles, bounds, hitObstacles);
      this.collidedObstacles = Array.from(hitObstacles);
      this.touchingObstacle = this.collidedObstacles.length > 0 || mtvResolved;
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
      this.contactFlash = 0;
    }

    triggerContact() {
      this.contactFlash = 0.22;
    }

    update(dt) {
      if (this.contactFlash > 0) {
        this.contactFlash = Math.max(0, this.contactFlash - dt);
      }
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

      // Top highlight & border (flashes amber on player collision)
      const isFlashing = this.contactFlash > 0;
      ctx.strokeStyle = isFlashing
        ? `rgba(251, 191, 36, ${Math.min(1, 0.45 + this.contactFlash * 2.5)})`
        : (this.kind === "server" ? "#38bdf8" : "#475569");
      ctx.lineWidth = isFlashing ? 2.2 : 1.5;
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

  class Player extends Sprite {
    constructor({ x = 0, y = 0, width = 32, height = 32, speed = 240 } = {}) {
      super({
        x,
        y,
        width,
        height,
        color: "#38bdf8",
        label: "GUARD"
      });
      this.speed = speed;
      this.facingAngle = 0;
      this.walkCycle = 0;
      this.isMoving = false;
      this.invulnerableTimer = 0;
    }

    reset(x, y) {
      this.x = x;
      this.y = y;
      this.vx = 0;
      this.vy = 0;
      this.facingAngle = 0;
      this.walkCycle = 0;
      this.isMoving = false;
      this.invulnerableTimer = 0;
      this.touchingBoundary = false;
      this.touchingObstacle = false;
    }

    setInputVector(moveX, moveY) {
      if (moveX === 0 && moveY === 0) {
        this.vx = 0;
        this.vy = 0;
        this.isMoving = false;
        return;
      }

      const magnitude = Math.hypot(moveX, moveY);
      const normX = moveX / magnitude;
      const normY = moveY / magnitude;

      this.vx = normX * this.speed;
      this.vy = normY * this.speed;
      this.facingAngle = Math.atan2(normY, normX);
      this.isMoving = true;
    }

    update(dt, bounds = GAME_CONFIG.bounds, obstacles = []) {
      if (this.invulnerableTimer > 0) {
        this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
      }

      if (this.isMoving) {
        this.walkCycle += dt * 12;
      } else {
        this.walkCycle = 0;
      }

      super.update(dt, bounds, obstacles);
      // Enforce strict boundary containment as a post-collision invariant
      const preClampX = this.x;
      const preClampY = this.y;
      this.constrainToBounds(bounds);
      if (preClampX !== this.x || preClampY !== this.y) {
        this.touchingBoundary = true;
      }
    }

    draw(ctx) {
      if (!this.active) return;
      if (this.invulnerableTimer > 0 && Math.floor(this.invulnerableTimer * 14) % 2 === 0) {
        return;
      }

      const cx = this.x + this.width / 2;
      const cy = this.y + this.height / 2;
      const stride = this.isMoving ? Math.sin(this.walkCycle) * 3.5 : 0;

      ctx.save();
      ctx.translate(cx, cy);

      // Soft ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.beginPath();
      ctx.ellipse(2, 4, this.width * 0.44, this.height * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(this.facingAngle);

      // Subtle directional headlamp / sensor cone
      const coneGrad = ctx.createRadialGradient(8, 0, 2, 10, 0, 38);
      coneGrad.addColorStop(0, "rgba(125, 211, 252, 0.24)");
      coneGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.arc(8, 0, 38, -0.42, 0.42);
      ctx.closePath();
      ctx.fill();

      // Animated boots / stride pads
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-4 + stride, -11, 9, 5);
      ctx.fillRect(-4 - stride, 6, 9, 5);

      // Tactical torso / shoulders
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = this.touchingBoundary ? "#fbbf24" : "#38bdf8";
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, -11, -12, 20, 24, 6);
      ctx.fill();
      ctx.stroke();

      // Shoulder armor accents
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(-7, -10, 8, 5);
      ctx.fillRect(-7, 5, 8, 5);

      // Helmet & glowing security visor facing forward (+X)
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(1, 0, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#7dd3fc";
      drawRoundedRect(ctx, 4, -5, 5, 10, 2);
      ctx.fill();

      ctx.restore();
    }
  }

  class SecurityPatrol extends Sprite {
    constructor({
      id = "P-00",
      label = "PATROL",
      pattern = "pingpong",
      waypoints = [],
      period = 4.0,
      phaseOffset = 0,
      width = 26,
      height = 26
    } = {}) {
      const origin = waypoints[0] || { x: 0, y: 0 };
      super({
        x: origin.x,
        y: origin.y,
        width,
        height,
        color: "#f87171",
        label
      });
      this.id = id;
      this.pattern = pattern;
      this.waypoints = waypoints.map((pt) => ({ ...pt }));
      this.period = Math.max(0.5, period);
      this.phaseOffset = phaseOffset;
      this.facingAngle = 0;
      this.pulsePhase = 0;

      this.segments = [];
      this.totalLength = 0;
      this.buildPathSegments();
      this.evaluateAtTime(0);
    }

    buildPathSegments() {
      this.segments = [];
      this.totalLength = 0;
      if (this.waypoints.length < 2) return;

      const count = this.pattern === "loop" ? this.waypoints.length : this.waypoints.length - 1;
      for (let i = 0; i < count; i++) {
        const start = this.waypoints[i];
        const end = this.waypoints[(i + 1) % this.waypoints.length];
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const length = Math.hypot(dx, dy);
        if (length <= 0) continue;
        this.segments.push({
          start,
          end,
          dx,
          dy,
          length,
          angle: Math.atan2(dy, dx)
        });
        this.totalLength += length;
      }
    }

    applyEndpointDwell(t, dwell = 0.06) {
      if (t <= dwell) return 0;
      if (t >= 1 - dwell) return 1;
      return (t - dwell) / (1 - dwell * 2);
    }

    getDirectionLabel(angle) {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      if (Math.abs(cos) >= Math.abs(sin)) {
        return cos >= 0 ? "RIGHT" : "LEFT";
      }
      return sin >= 0 ? "DOWN" : "UP";
    }

    /**
     * Pure deterministic sampling of patrol position and heading at any cycleTime.
     */
    sampleAtTime(cycleTime) {
      if (this.segments.length === 0 || this.totalLength <= 0) {
        return {
          x: this.x,
          y: this.y,
          facingAngle: this.facingAngle,
          u: 0,
          reversed: false,
          directionLabel: this.getDirectionLabel(this.facingAngle)
        };
      }

      const rawCycle = cycleTime / this.period + this.phaseOffset;
      const u = ((rawCycle % 1) + 1) % 1;

      let progress = u;
      let reversed = false;

      if (this.pattern === "pingpong") {
        reversed = u >= 0.5;
        const linear = reversed ? (1 - u) * 2 : u * 2;
        progress = this.applyEndpointDwell(linear, 0.06);
      }

      const targetDist = progress * this.totalLength;
      let accumulated = 0;
      let x = this.x;
      let y = this.y;
      let facingAngle = this.facingAngle;

      for (const seg of this.segments) {
        if (accumulated + seg.length >= targetDist || seg === this.segments[this.segments.length - 1]) {
          const localT = clamp((targetDist - accumulated) / seg.length, 0, 1);
          x = seg.start.x + seg.dx * localT;
          y = seg.start.y + seg.dy * localT;
          facingAngle = reversed ? seg.angle + Math.PI : seg.angle;
          break;
        }
        accumulated += seg.length;
      }

      return {
        x,
        y,
        facingAngle,
        u,
        reversed,
        directionLabel: this.getDirectionLabel(facingAngle)
      };
    }

    getNextCycleDirection(cycleTime) {
      const nextSample = this.sampleAtTime(cycleTime + this.period * 0.5);
      return nextSample.directionLabel;
    }

    evaluateAtTime(cycleTime) {
      const sample = this.sampleAtTime(cycleTime);
      this.x = sample.x;
      this.y = sample.y;
      this.facingAngle = sample.facingAngle;
      this.pulsePhase = sample.u;
      this.currentDirection = sample.directionLabel;
    }

    /**
     * Forward-projected active scanner detection area for this patrol unit.
     */
    getDetectionBounds() {
      const reach = 20;
      return {
        x: this.x + Math.cos(this.facingAngle) * reach,
        y: this.y + Math.sin(this.facingAngle) * reach,
        width: this.width,
        height: this.height,
        active: this.active,
        label: `${this.id} SCANNER`
      };
    }

    drawTrack(ctx) {
      if (this.waypoints.length < 2) return;
      ctx.save();
      const halfW = this.width / 2;
      const halfH = this.height / 2;

      ctx.strokeStyle = "rgba(248, 113, 113, 0.24)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(this.waypoints[0].x + halfW, this.waypoints[0].y + halfH);
      for (let i = 1; i < this.waypoints.length; i++) {
        ctx.lineTo(this.waypoints[i].x + halfW, this.waypoints[i].y + halfH);
      }
      if (this.pattern === "loop") {
        ctx.closePath();
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Waypoint markers
      ctx.fillStyle = "rgba(248, 113, 113, 0.45)";
      for (const pt of this.waypoints) {
        ctx.beginPath();
        ctx.arc(pt.x + halfW, pt.y + halfH, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    draw(ctx) {
      if (!this.active) return;

      const cx = this.x + this.width / 2;
      const cy = this.y + this.height / 2;
      const beaconAlpha = 0.45 + 0.55 * Math.abs(Math.sin(this.pulsePhase * Math.PI * 4));

      ctx.save();
      ctx.translate(cx, cy);

      // Threat aura ring
      ctx.strokeStyle = `rgba(248, 113, 113, ${0.22 + beaconAlpha * 0.25})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, this.width * 0.72, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(this.facingAngle);

      // Directional scanner cone
      const coneGrad = ctx.createRadialGradient(6, 0, 2, 8, 0, 34);
      coneGrad.addColorStop(0, "rgba(248, 113, 113, 0.34)");
      coneGrad.addColorStop(1, "rgba(248, 113, 113, 0)");
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.arc(4, 0, 34, -0.45, 0.45);
      ctx.closePath();
      ctx.fill();

      // Drone chassis
      ctx.fillStyle = "#450a0a";
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, -11, -11, 22, 22, 5);
      ctx.fill();
      ctx.stroke();

      // Center alert core
      ctx.fillStyle = `rgba(248, 113, 113, ${beaconAlpha})`;
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Front sensor lens
      ctx.fillStyle = "#fca5a5";
      ctx.fillRect(7, -4, 4, 8);

      ctx.restore();
    }
  }

  class SecurityCycleSystem {
    constructor({ cycleDuration = 6.0, patrols = [] } = {}) {
      this.cycleDuration = Math.max(1, cycleDuration);
      this.elapsed = 0;
      this.units = patrols.map((cfg) => new SecurityPatrol(cfg));
    }

    reset() {
      this.elapsed = 0;
      for (const unit of this.units) {
        unit.evaluateAtTime(0);
      }
    }

    update(dt) {
      this.elapsed += dt;
      for (const unit of this.units) {
        unit.evaluateAtTime(this.elapsed);
      }
    }

    getCycleNumber() {
      return Math.floor(this.elapsed / this.cycleDuration) + 1;
    }

    getCycleProgress() {
      return (this.elapsed % this.cycleDuration) / this.cycleDuration;
    }

    getCyclePhase() {
      return this.getCycleProgress() < 0.5 ? "ALPHA" : "BETA";
    }

    drawTracks(ctx) {
      for (const unit of this.units) {
        unit.drawTrack(ctx);
      }
    }

    drawUnits(ctx) {
      for (const unit of this.units) {
        unit.draw(ctx);
      }
    }
  }

  /**
   * Projects deterministic lookahead ghost positions and directional vectors
   * so the player can observe live patrol movement and predict the next cycle.
   */
  class SecurityPredictor {
    constructor({ lookaheadOffsets = [0.75, 1.5] } = {}) {
      this.lookaheadOffsets = lookaheadOffsets;
    }

    draw(ctx, cycleSystem, { highlightUnitId = null } = {}) {
      if (!cycleSystem) return;
      const tNow = cycleSystem.elapsed;

      ctx.save();
      for (const unit of cycleSystem.units) {
        const halfW = unit.width / 2;
        const halfH = unit.height / 2;
        const nowCx = unit.x + halfW;
        const nowCy = unit.y + halfH;

        let prevCx = nowCx;
        let prevCy = nowCy;

        for (let i = 0; i < this.lookaheadOffsets.length; i++) {
          const offset = this.lookaheadOffsets[i];
          const future = unit.sampleAtTime(tNow + offset);
          const fx = future.x + halfW;
          const fy = future.y + halfH;
          const alpha = i === 0 ? 0.55 : 0.3;

          // Trajectory link from current/previous sample to future ghost
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(prevCx, prevCy);
          ctx.lineTo(fx, fy);
          ctx.stroke();
          ctx.setLineDash([]);

          // Ghost silhouette box
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(future.facingAngle);
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha + 0.15})`;
          ctx.fillStyle = `rgba(56, 189, 248, ${alpha * 0.25})`;
          ctx.lineWidth = 1.5;
          drawRoundedRect(ctx, -10, -10, 20, 20, 4);
          ctx.fill();
          ctx.stroke();

          // Predicted heading chevron
          ctx.fillStyle = `rgba(125, 211, 252, ${alpha + 0.25})`;
          ctx.beginPath();
          ctx.moveTo(8, 0);
          ctx.lineTo(2, -4);
          ctx.lineTo(2, 4);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // Lookahead timestamp badge on first ghost
          if (i === 0) {
            ctx.fillStyle = "rgba(125, 211, 252, 0.85)";
            ctx.font = "600 9px Consolas, monospace";
            ctx.textAlign = "center";
            ctx.fillText(`+${offset.toFixed(1)}s`, fx, fy - 14);
          }

          prevCx = fx;
          prevCy = fy;
        }

        // Highlight the target observation unit
        if (highlightUnitId && unit.id === highlightUnitId) {
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 3]);
          ctx.strokeRect(unit.x - 6, unit.y - 6, unit.width + 12, unit.height + 12);
          ctx.setLineDash([]);

          ctx.fillStyle = "#7dd3fc";
          ctx.font = "700 10px Consolas, monospace";
          ctx.textAlign = "center";
          ctx.fillText(
            `${unit.id}: ${unit.currentDirection}`,
            nowCx,
            unit.y - 10
          );
        }
      }
      ctx.restore();
    }
  }

  class SecurityDetectionZone extends Sprite {
    constructor({
      id = "D-00",
      label = "DETECTION ZONE",
      x = 0,
      y = 0,
      width = 64,
      height = 64,
      activeWindow = [0, 0.5],
      warningLead = 0.06
    } = {}) {
      super({
        x,
        y,
        width,
        height,
        color: "rgba(248, 113, 113, 0.22)",
        label
      });
      this.id = id;
      this.activeWindow = activeWindow;
      this.warningLead = warningLead;
      this.isActive = false;
      this.isArming = false;
      this.detectionPulse = 0;
      this.scanPhase = 0;
    }

    isInCycleWindow(u, start, end) {
      if (start <= end) {
        return u >= start && u <= end;
      }
      return u >= start || u <= end;
    }

    updateForCycle(cycleProgress, dt) {
      const [start, end] = this.activeWindow;
      this.isActive = this.isInCycleWindow(cycleProgress, start, end);

      const warnStart = ((start - this.warningLead) % 1 + 1) % 1;
      this.isArming = !this.isActive && this.isInCycleWindow(cycleProgress, warnStart, start);

      this.scanPhase = (this.scanPhase + dt * 2.4) % 1;
      if (this.detectionPulse > 0) {
        this.detectionPulse = Math.max(0, this.detectionPulse - dt);
      }
    }

    triggerDetection() {
      this.detectionPulse = 0.55;
    }

    draw(ctx) {
      if (!this.active) return;

      ctx.save();
      const pulse = 0.6 + 0.4 * Math.sin(this.scanPhase * Math.PI * 2);

      if (this.isActive) {
        // Active laser / motion detection field
        const fillAlpha = this.detectionPulse > 0 ? 0.36 : 0.16 + 0.08 * pulse;
        ctx.fillStyle = `rgba(248, 113, 113, ${fillAlpha})`;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Animated laser scan beams inside zone
        ctx.beginPath();
        ctx.rect(this.x, this.y, this.width, this.height);
        ctx.clip();

        ctx.strokeStyle = `rgba(248, 113, 113, ${0.45 + 0.35 * pulse})`;
        ctx.lineWidth = 1.5;
        const step = 12;
        const shift = this.scanPhase * step;
        for (let offset = -this.height; offset < this.width + this.height; offset += step) {
          ctx.beginPath();
          ctx.moveTo(this.x + offset + shift, this.y);
          ctx.lineTo(this.x + offset + shift - this.height * 0.45, this.y + this.height);
          ctx.stroke();
        }
      } else if (this.isArming) {
        ctx.fillStyle = `rgba(251, 191, 36, ${0.12 + 0.1 * pulse})`;
        ctx.fillRect(this.x, this.y, this.width, this.height);
      } else {
        ctx.fillStyle = "rgba(56, 189, 248, 0.05)";
        ctx.fillRect(this.x, this.y, this.width, this.height);
      }
      ctx.restore();

      // Crisp border & emitter nodes
      ctx.save();
      if (this.isActive) {
        ctx.strokeStyle = this.detectionPulse > 0 ? "#fca5a5" : "#f87171";
        ctx.lineWidth = this.detectionPulse > 0 ? 2.5 : 1.8;
      } else if (this.isArming) {
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 3]);
      } else {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
      }
      ctx.strokeRect(this.x, this.y, this.width, this.height);
      ctx.setLineDash([]);

      // Corner emitter dots
      const dotColor = this.isActive
        ? "#f87171"
        : (this.isArming ? "#fbbf24" : "rgba(56, 189, 248, 0.35)");
      ctx.fillStyle = dotColor;
      const corners = [
        [this.x, this.y],
        [this.x + this.width, this.y],
        [this.x, this.y + this.height],
        [this.x + this.width, this.y + this.height]
      ];
      for (const [cx, cy] of corners) {
        ctx.beginPath();
        ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Status tag
      ctx.font = "700 9px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = dotColor;
      const tag = this.isActive ? `${this.id} ACTIVE` : (this.isArming ? `${this.id} ARMING` : `${this.id} SAFE`);
      ctx.fillText(tag, this.x + this.width / 2, this.y + this.height / 2 + 3);
      ctx.restore();
    }
  }

  class HUDController {
    constructor() {
      this.elements = {
        level: document.getElementById("hud-level"),
        cycle: document.getElementById("hud-cycle"),
        cycleBar: document.getElementById("hud-cycle-bar"),
        player: document.getElementById("hud-player"),
        integrityBar: document.getElementById("hud-integrity-bar"),
        objective: document.getElementById("hud-objective"),
        objectiveBar: document.getElementById("hud-objective-bar"),
        score: document.getElementById("hud-score"),
        status: document.getElementById("hud-status"),
        viewportInfo: document.getElementById("viewport-info")
      };
    }

    getPlayerSnapshot(state, player) {
      const hp = state.integrity;
      if (state.mode === "STANDBY") {
        return { text: `READY · ${hp}%`, tone: "player-observe", meter: "meter-emerald" };
      }
      if (state.mode === "OBSERVE") {
        return { text: `OBSERVING · ${hp}%`, tone: "player-observe", meter: "meter-cyan" };
      }
      if (state.mode === "ALERT" || hp <= 0) {
        return { text: "LOCKDOWN · 0%", tone: "player-breach", meter: "meter-crimson" };
      }
      if (state.detected) {
        return { text: `DETECTED · ${hp}%`, tone: "player-breach", meter: "meter-crimson" };
      }
      if (player && player.invulnerableTimer > 0) {
        return { text: `SHIELD · ${hp}%`, tone: "player-caution", meter: "meter-amber" };
      }
      if (state.mode === "COMPLETE") {
        return { text: `EXTRACTED · ${hp}%`, tone: "player-clear", meter: "meter-emerald" };
      }
      const moveLabel = player && player.isMoving ? "MOVING" : "STEALTH";
      const meter = hp >= 75 ? "meter-emerald" : (hp >= 50 ? "meter-amber" : "meter-crimson");
      const tone = hp >= 75 ? "player-clear" : (hp >= 50 ? "player-caution" : "player-breach");
      return { text: `${moveLabel} · ${hp}%`, tone, meter };
    }

    getObjectiveSnapshot(state, player, startZone, exitZone) {
      if (state.mode === "STANDBY") {
        return { text: "0/4 · START SHIFT", pct: 0, meter: "meter-amber" };
      }
      if (!state.predictionLocked) {
        return { text: "0/4 · PREDICT P-01", pct: 12, meter: "meter-cyan" };
      }
      if (state.hasCheckpoint && !state.step1Cleared) {
        return { text: "1/4 · STEP 1 GATE", pct: 35, meter: "meter-cyan" };
      }
      if (!state.exitUnlocked && !state.levelCompleted) {
        return { text: "2/4 · NAVIGATE CYCLE", pct: 60, meter: "meter-amber" };
      }
      if (!state.levelCompleted && !state.collisionActive) {
        let ratio = 0;
        if (player && startZone && exitZone) {
          const span = Math.max(1, exitZone.x - startZone.x);
          ratio = clamp((player.x - startZone.x) / span, 0, 1);
        }
        return {
          text: "3/4 · REACH EXIT BAY",
          pct: Math.round(75 + ratio * 22),
          meter: "meter-emerald"
        };
      }
      return { text: "4/4 · LEVEL 1 CLEAR", pct: 100, meter: "meter-emerald" };
    }

    sync(state, { player, startZone, exitZone } = {}) {
      const el = this.elements;
      if (el.level) {
        el.level.textContent = `${state.level} / ${state.maxLevels}`;
      }

      if (el.cycle) {
        const cycleStr = String(state.cycleNumber).padStart(2, "0");
        el.cycle.textContent =
          state.mode === "STANDBY"
            ? `C${cycleStr} · STANDBY`
            : `C${cycleStr} · ${state.cyclePhase}`;
      }
      if (el.cycleBar) {
        el.cycleBar.style.width = `${Math.round(state.cycleProgress * 100)}%`;
        el.cycleBar.className = `hud-meter-fill ${
          state.cyclePhase === "ALPHA" ? "meter-cyan" : "meter-amber"
        }`;
      }

      const playerSnap = this.getPlayerSnapshot(state, player);
      if (el.player) {
        el.player.textContent = playerSnap.text;
        el.player.className = `hud-value ${playerSnap.tone}`;
      }
      if (el.integrityBar) {
        el.integrityBar.style.width = `${state.integrity}%`;
        el.integrityBar.className = `hud-meter-fill ${playerSnap.meter}`;
      }

      const objSnap = this.getObjectiveSnapshot(state, player, startZone, exitZone);
      if (el.objective) {
        el.objective.textContent = objSnap.text;
      }
      if (el.objectiveBar) {
        el.objectiveBar.style.width = `${objSnap.pct}%`;
        el.objectiveBar.className = `hud-meter-fill ${objSnap.meter}`;
      }

      if (el.score) {
        el.score.textContent = String(state.score).padStart(4, "0");
      }

      if (el.status) {
        el.status.textContent = state.mode;
        el.status.className = "hud-value";
        if (state.mode === "ACTIVE") {
          el.status.classList.add("status-active");
        } else if (state.mode === "OBSERVE") {
          el.status.classList.add("status-observe");
        } else if (state.mode === "PAUSED") {
          el.status.classList.add("status-paused");
        } else if (state.mode === "COMPLETE") {
          el.status.classList.add("status-complete");
        } else if (state.mode === "ALERT") {
          el.status.classList.add("status-alert");
        } else {
          el.status.classList.add("status-standby");
        }
      }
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

      this.hud = new HUDController();
      this.hudElements = this.hud.elements;

      this.activeCodes = new Set();
      this.lastTimestamp = 0;
      this.scanOffset = this.bounds.top;

      this.state = {
        mode: "STANDBY", // STANDBY | OBSERVE | ACTIVE | PAUSED | COMPLETE | ALERT
        level: 1,
        maxLevels: GAME_CONFIG.maxLevels,
        score: 0,
        integrity: 100,
        shiftTime: 0,
        cycleNumber: 1,
        cycleProgress: 0,
        cyclePhase: "ALPHA",
        predictionOverlay: true,
        predictionLocked: false,
        predictionFeedback: "",
        predictionFeedbackTone: "success",
        predictionFeedbackTimer: 0,
        targetUnitId: "P-01",
        hasCheckpoint: false,
        step1Cleared: false,
        cycleGateX: 664,
        cycleNavigated: false,
        exitUnlocked: false,
        levelCompleted: false,
        completionSummary: null,
        exitPulse: 0,
        detected: false,
        detectionCount: 0,
        activeZoneLabel: "",
        alertLevel: "CLEAR",
        alertFlash: 0,
        collisionActive: false,
        atBoundary: false,
        obstacleContact: false,
        lastCollidedLabel: "",
        onWalkablePath: true
      };

      this.predictionButtons = [
        { x: 560, y: 486, width: 98, height: 26, keyLabel: "1", value: "DOWN" },
        { x: 668, y: 486, width: 98, height: 26, keyLabel: "2", value: "UP" }
      ];

      this.playerSpeed = 240;
      this.player = new Player({
        x: 0,
        y: 0,
        width: 32,
        height: 32,
        speed: this.playerSpeed
      });

      this.startZone = null;
      this.checkpointZone = null;
      this.exitZone = null;
      this.walkablePaths = [];
      this.guideLines = [];
      this.floorHints = [];
      this.obstacles = [];
      this.detectionZones = [];
      this.securityCycle = null;
      this.predictor = new SecurityPredictor();

      this.loadLevel(this.state.level);
      this.configureCanvas();
      this.bindEvents();
      this.syncHUD();
    }

    loadLevel(levelNumber) {
      const layout = LEVEL_LAYOUTS[levelNumber] || LEVEL_LAYOUTS[1];
      this.currentLayoutName = layout.name;
      this.state.cycleGateX = layout.cycleGateX || 664;
      this.walkablePaths = layout.walkablePaths.map((rect) => ({ ...rect }));
      this.guideLines = (layout.guideLines || []).map((line) => ({ ...line }));
      this.floorHints = (layout.floorHints || []).map((hint) => ({ ...hint }));

      this.startZone = new Sprite({
        ...layout.startZone,
        color: "rgba(56, 189, 248, 0.18)"
      });

      this.checkpointZone = layout.checkpointZone
        ? new Sprite({
            ...layout.checkpointZone,
            color: "rgba(56, 189, 248, 0.14)"
          })
        : null;
      this.state.hasCheckpoint = Boolean(this.checkpointZone);

      this.exitZone = new Sprite({
        ...layout.exitZone,
        color: "rgba(52, 211, 153, 0.2)"
      });

      this.obstacles = layout.obstacles.map((obs) => new Obstacle(obs));
      this.detectionZones = (layout.detectionZones || []).map(
        (zone) => new SecurityDetectionZone(zone)
      );
      this.securityCycle = new SecurityCycleSystem({
        cycleDuration: layout.cycleDuration || 6.0,
        patrols: layout.patrols || []
      });
      for (const zone of this.detectionZones) {
        zone.updateForCycle(0, 0);
      }
      this.resetPlayerToStart();
    }

    resetPlayerToStart() {
      const spawnX = this.startZone.x + (this.startZone.width - this.player.width) / 2;
      const spawnY = this.startZone.y + (this.startZone.height - this.player.height) / 2;
      this.player.reset(spawnX, spawnY);
      this.state.collisionActive = false;
      this.state.step1Cleared = false;
      this.state.cycleNavigated = false;
      this.state.exitUnlocked = false;
      this.state.levelCompleted = false;
      this.state.completionSummary = null;
      this.state.exitPulse = 0;
      this.state.atBoundary = false;
      this.state.obstacleContact = false;
      this.state.lastCollidedLabel = "";
      this.state.detected = false;
      this.state.activeZoneLabel = "";
      for (const obs of this.obstacles) {
        obs.contactFlash = 0;
      }
      for (const zone of this.detectionZones) {
        zone.detectionPulse = 0;
      }
    }

    restartShift() {
      this.state.shiftTime = 0;
      this.state.integrity = 100;
      this.state.alertFlash = 0;
      this.state.detectionCount = 0;
      this.state.alertLevel = "CLEAR";
      this.state.predictionLocked = false;
      this.state.predictionFeedback = "";
      this.state.predictionFeedbackTimer = 0;
      if (this.state.mode === "COMPLETE" || this.state.mode === "ALERT") {
        this.state.score = 0;
      }
      if (this.securityCycle) {
        this.securityCycle.reset();
        this.state.cycleNumber = this.securityCycle.getCycleNumber();
        this.state.cycleProgress = this.securityCycle.getCycleProgress();
        this.state.cyclePhase = this.securityCycle.getCyclePhase();
      }
      for (const zone of this.detectionZones) {
        zone.updateForCycle(0, 0);
      }
      this.resetPlayerToStart();
      this.state.mode = "OBSERVE";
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
        this.activeCodes.clear();
        this.player.setInputVector(0, 0);
      });

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          this.activeCodes.clear();
          this.player.setInputVector(0, 0);
        }
      });

      window.addEventListener("keydown", (event) => {
        const key = event.key.toLowerCase();
        const code = event.code;
        if (
          ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code) ||
          ["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)
        ) {
          event.preventDefault();
        }
        this.activeCodes.add(code);

        if (key === " " || key === "enter") {
          if (this.state.mode === "STANDBY") {
            this.startShift();
          } else if (this.state.mode === "COMPLETE" || this.state.mode === "ALERT") {
            this.restartShift();
          }
        } else if (key === "1" && this.state.mode === "OBSERVE") {
          this.submitPrediction("DOWN");
        } else if (key === "2" && this.state.mode === "OBSERVE") {
          this.submitPrediction("UP");
        } else if (key === "v") {
          this.state.predictionOverlay = !this.state.predictionOverlay;
        } else if (key === "p") {
          this.togglePause();
        } else if (key === "r") {
          this.restartShift();
        }
      });

      window.addEventListener("keyup", (event) => {
        this.activeCodes.delete(event.code);
      });

      this.canvas.addEventListener("click", (event) => {
        if (this.state.mode === "STANDBY") {
          this.startShift();
        } else if (this.state.mode === "OBSERVE") {
          const pos = this.screenToCanvas(event.clientX, event.clientY);
          for (const btn of this.predictionButtons) {
            if (
              pos.x >= btn.x &&
              pos.x <= btn.x + btn.width &&
              pos.y >= btn.y &&
              pos.y <= btn.y + btn.height
            ) {
              this.submitPrediction(btn.value);
              break;
            }
          }
        } else if (this.state.mode === "COMPLETE" || this.state.mode === "ALERT") {
          this.restartShift();
        }
      });
    }

    getTargetObservationUnit() {
      if (!this.securityCycle) return null;
      return (
        this.securityCycle.units.find((u) => u.id === this.state.targetUnitId) ||
        this.securityCycle.units[0] ||
        null
      );
    }

    submitPrediction(predictedDirection) {
      if (this.state.mode !== "OBSERVE" || !this.securityCycle) return;
      const targetUnit = this.getTargetObservationUnit();
      if (!targetUnit) {
        this.state.mode = "ACTIVE";
        this.syncHUD();
        return;
      }

      const expectedNext = targetUnit.getNextCycleDirection(this.securityCycle.elapsed);
      if (predictedDirection === expectedNext) {
        this.state.predictionLocked = true;
        this.state.score += 50;
        this.state.predictionFeedback = "PATTERN SYNCED (+50)";
        this.state.predictionFeedbackTone = "success";
        this.state.predictionFeedbackTimer = 2.2;
        this.state.mode = "ACTIVE";
      } else {
        this.state.predictionFeedback = "MISREAD CYCLE — WATCH GHOST PATH";
        this.state.predictionFeedbackTone = "warning";
        this.state.predictionFeedbackTimer = 1.8;
      }
      this.syncHUD();
    }

    startShift() {
      this.state.mode = "OBSERVE";
      this.state.predictionLocked = false;
      this.state.predictionFeedback = "";
      this.state.predictionFeedbackTimer = 0;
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
      this.hud.sync(this.state, {
        player: this.player,
        startZone: this.startZone,
        exitZone: this.exitZone
      });
    }

    handlePlayerInput() {
      let moveX = 0;
      let moveY = 0;

      if (this.activeCodes.has("ArrowLeft") || this.activeCodes.has("KeyA")) moveX -= 1;
      if (this.activeCodes.has("ArrowRight") || this.activeCodes.has("KeyD")) moveX += 1;
      if (this.activeCodes.has("ArrowUp") || this.activeCodes.has("KeyW")) moveY -= 1;
      if (this.activeCodes.has("ArrowDown") || this.activeCodes.has("KeyS")) moveY += 1;

      this.player.setInputVector(moveX, moveY);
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

      if (this.state.predictionFeedbackTimer > 0) {
        this.state.predictionFeedbackTimer = Math.max(
          0,
          this.state.predictionFeedbackTimer - dt
        );
      }

      if (this.state.mode !== "ACTIVE" && this.state.mode !== "OBSERVE") {
        return;
      }

      if (this.securityCycle) {
        this.securityCycle.update(dt);
        this.state.cycleNumber = this.securityCycle.getCycleNumber();
        this.state.cycleProgress = this.securityCycle.getCycleProgress();
        this.state.cyclePhase = this.securityCycle.getCyclePhase();
      }

      for (const zone of this.detectionZones) {
        zone.updateForCycle(this.state.cycleProgress, dt);
      }

      if (this.state.mode === "OBSERVE") {
        this.syncHUD();
        return;
      }

      this.state.shiftTime += dt;
      if (this.state.alertFlash > 0) {
        this.state.alertFlash = Math.max(0, this.state.alertFlash - dt);
      }
      this.state.exitPulse = (this.state.exitPulse + dt * 2.5) % (Math.PI * 2);

      for (const obs of this.obstacles) {
        obs.update(dt);
      }

      this.handlePlayerInput();
      this.player.update(dt, this.bounds, this.obstacles);

      this.state.atBoundary = this.player.touchingBoundary;
      this.state.obstacleContact = this.player.touchingObstacle;
      this.state.onWalkablePath = this.isPlayerOnWalkablePath();

      if (this.player.collidedObstacles.length > 0) {
        for (const obs of this.player.collidedObstacles) {
          obs.triggerContact();
        }
        this.state.lastCollidedLabel = this.player.collidedObstacles[0].label || "OBSTACLE";
      } else {
        this.state.lastCollidedLabel = "";
      }

      // Check sprite collision against active security detection zones and patrol sensors
      let detectedByZone = null;
      let detectedLabel = "";

      for (const zone of this.detectionZones) {
        if (zone.isActive && this.player.collidesWith(zone)) {
          detectedByZone = zone;
          detectedLabel = zone.label;
          break;
        }
      }

      if (!detectedLabel && this.securityCycle) {
        for (const unit of this.securityCycle.units) {
          const sensorBox = unit.getDetectionBounds();
          if (this.player.collidesWith(unit) || checkSpriteCollision(this.player, sensorBox)) {
            detectedLabel = this.player.collidesWith(unit) ? unit.label : sensorBox.label;
            break;
          }
        }
      }

      if (detectedLabel) {
        this.state.detected = true;
        this.state.activeZoneLabel = detectedLabel;

        if (this.player.invulnerableTimer <= 0) {
          this.state.detectionCount += 1;
          this.state.integrity = Math.max(0, this.state.integrity - 25);
          this.state.alertFlash = 0.55;
          this.player.invulnerableTimer = 1.2;
          if (detectedByZone) {
            detectedByZone.triggerDetection();
          }
          if (this.state.integrity <= 0) {
            this.state.mode = "ALERT";
          }
        }
        this.state.alertLevel = this.state.integrity <= 0 ? "LOCKDOWN" : "BREACH";
      } else {
        this.state.detected = false;
        this.state.activeZoneLabel = "";
        this.state.alertLevel = this.state.detectionCount > 0 ? "CAUTION" : "CLEAR";
      }

      this.updateLevelProgression();
      this.checkLevelCompletion();

      this.syncHUD();
    }

    isPlayerInsideZone(zone) {
      if (!zone || zone.active === false) return false;
      const centerX = this.player.x + this.player.width / 2;
      const centerY = this.player.y + this.player.height / 2;
      return (
        centerX >= zone.x &&
        centerX <= zone.x + zone.width &&
        centerY >= zone.y &&
        centerY <= zone.y + zone.height
      );
    }

    hasNavigatedSecurityCycle() {
      const step1Satisfied = !this.checkpointZone || this.state.step1Cleared;
      const passedPatrolLine = this.player.x >= this.state.cycleGateX;
      const cleanStatus = !this.state.detected && this.player.invulnerableTimer <= 0;
      return this.state.predictionLocked && step1Satisfied && passedPatrolLine && cleanStatus;
    }

    updateLevelProgression() {
      if (this.checkpointZone && !this.state.step1Cleared && this.player.collidesWith(this.checkpointZone)) {
        this.state.step1Cleared = true;
        this.state.score += 25;
        this.state.predictionFeedback = "STEP 1 COMPLETE (+25)";
        this.state.predictionFeedbackTone = "success";
        this.state.predictionFeedbackTimer = 1.6;
      }

      if (!this.state.cycleNavigated && this.hasNavigatedSecurityCycle()) {
        this.state.cycleNavigated = true;
        this.state.exitUnlocked = true;
        this.state.score += 25;
        this.state.predictionFeedback = "SECURITY CYCLE CLEARED · EXIT OPEN (+25)";
        this.state.predictionFeedbackTone = "success";
        this.state.predictionFeedbackTimer = 2.0;
      }
    }

    checkLevelCompletion() {
      if (this.state.mode !== "ACTIVE" || this.state.levelCompleted) {
        return false;
      }
      if (!this.isPlayerInsideZone(this.exitZone)) {
        return false;
      }

      if (!this.state.exitUnlocked) {
        if (this.state.predictionFeedbackTimer <= 0) {
          this.state.predictionFeedback = "CLEAR SECURITY CYCLE BEFORE EXTRACTION";
          this.state.predictionFeedbackTone = "warning";
          this.state.predictionFeedbackTimer = 1.4;
        }
        return false;
      }

      if (this.state.detected || this.player.invulnerableTimer > 0) {
        if (this.state.predictionFeedbackTimer <= 0) {
          this.state.predictionFeedback = "EVADE SENSOR LOCK TO COMPLETE EXTRACTION";
          this.state.predictionFeedbackTone = "warning";
          this.state.predictionFeedbackTimer = 1.4;
        }
        return false;
      }

      this.completeLevel();
      return true;
    }

    completeLevel() {
      this.state.levelCompleted = true;
      this.state.collisionActive = true;
      this.state.mode = "COMPLETE";
      this.player.setInputVector(0, 0);

      const baseBonus = 100;
      const stealthClear = this.state.detectionCount === 0;
      const stealthBonus = stealthClear ? 50 : 0;
      const integrityBonus = Math.round(this.state.integrity * 0.5);
      this.state.score += baseBonus + stealthBonus + integrityBonus;

      this.state.completionSummary = {
        level: this.state.level,
        time: this.state.shiftTime,
        cyclesUsed: this.state.cycleNumber,
        integrity: this.state.integrity,
        detections: this.state.detectionCount,
        stealthClear,
        baseBonus,
        stealthBonus,
        integrityBonus,
        totalScore: this.state.score
      };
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

      // Subtle dashed guide lines along the level's intended flow
      ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
      ctx.setLineDash([10, 10]);
      ctx.lineWidth = 1.5;
      for (const line of this.guideLines) {
        ctx.beginPath();
        ctx.moveTo(line.x1, line.y1);
        ctx.lineTo(line.x2, line.y2);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Floor teaching hints
      ctx.font = "700 11px Consolas, monospace";
      ctx.textAlign = "center";
      for (const hint of this.floorHints) {
        ctx.fillStyle = hint.color || "rgba(148, 163, 184, 0.7)";
        ctx.fillText(hint.text, hint.x, hint.y);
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

    drawExitZone(ctx) {
      const zone = this.exitZone;
      if (!zone) return;

      const unlocked = this.state.exitUnlocked || this.state.levelCompleted;
      const pulse = 0.5 + 0.5 * Math.sin(this.state.exitPulse);

      ctx.save();
      ctx.fillStyle = unlocked
        ? `rgba(52, 211, 153, ${0.18 + pulse * 0.14})`
        : "rgba(148, 163, 184, 0.1)";
      ctx.fillRect(zone.x, zone.y, zone.width, zone.height);

      ctx.strokeStyle = unlocked ? "#34d399" : "#fbbf24";
      ctx.lineWidth = unlocked ? 2.5 : 1.8;
      ctx.setLineDash(unlocked ? [8, 4] : [4, 4]);
      ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);
      ctx.setLineDash([]);

      const cx = zone.x + zone.width / 2;
      const cy = zone.y + zone.height / 2;

      if (unlocked) {
        ctx.strokeStyle = `rgba(52, 211, 153, ${0.45 + pulse * 0.45})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 14 + pulse * 6, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#34d399";
        ctx.beginPath();
        ctx.moveTo(cx + 8, cy);
        ctx.lineTo(cx - 4, cy - 7);
        ctx.lineTo(cx - 4, cy + 7);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - 8, cy - 5, 16, 12);
        ctx.beginPath();
        ctx.arc(cx, cy - 5, 5, Math.PI, 0);
        ctx.stroke();
      }

      ctx.fillStyle = unlocked ? "#34d399" : "#fbbf24";
      ctx.font = "700 11px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(unlocked ? "EXIT [OPEN]" : "EXIT [LOCKED]", cx, zone.y - 6);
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
        `${this.currentLayoutName} // CYCLE ${String(this.state.cycleNumber).padStart(2, "0")} [${this.state.cyclePhase}]`,
        this.bounds.left + 12,
        this.bounds.top + 18
      );

      // Cycle progress bar inside top bar
      const barWidth = 96;
      const barHeight = 5;
      const barX = this.width / 2 - barWidth / 2;
      const barY = this.bounds.top + 11;
      ctx.fillStyle = "rgba(30, 45, 74, 0.9)";
      ctx.fillRect(barX, barY, barWidth, barHeight);
      ctx.fillStyle = this.state.cyclePhase === "ALPHA" ? "#38bdf8" : "#fbbf24";
      ctx.fillRect(barX, barY, barWidth * this.state.cycleProgress, barHeight);

      ctx.textAlign = "right";
      if (this.state.predictionFeedbackTimer > 0 && this.state.predictionFeedback) {
        ctx.fillStyle = this.state.predictionFeedbackTone === "warning" ? "#fbbf24" : "#34d399";
        ctx.fillText(this.state.predictionFeedback, this.bounds.right - 12, this.bounds.top + 18);
      } else if (this.state.detected || this.state.alertFlash > 0) {
        ctx.fillStyle = "#f87171";
        const zoneTag = this.state.activeZoneLabel || "SECURITY ZONE";
        ctx.fillText(`DETECTED: ${zoneTag}`, this.bounds.right - 12, this.bounds.top + 18);
      } else if (this.state.collisionActive) {
        ctx.fillStyle = "#34d399";
        ctx.fillText("EXIT REACHED", this.bounds.right - 12, this.bounds.top + 18);
      } else if (this.state.obstacleContact) {
        ctx.fillStyle = "#fbbf24";
        const label = this.state.lastCollidedLabel || "OBSTACLE";
        ctx.fillText(`COLLISION: ${label}`, this.bounds.right - 12, this.bounds.top + 18);
      } else if (this.state.atBoundary) {
        ctx.fillStyle = "#fbbf24";
        ctx.fillText("PERIMETER BOUNDARY", this.bounds.right - 12, this.bounds.top + 18);
      } else if (this.state.mode === "ACTIVE") {
        ctx.fillStyle = this.state.predictionOverlay ? "#38bdf8" : "rgba(148, 163, 184, 0.7)";
        ctx.fillText(
          this.state.predictionOverlay ? "PREDICTOR: ON [V]" : "PREDICTOR: OFF [V]",
          this.bounds.right - 12,
          this.bounds.top + 18
        );
      }
      ctx.restore();
    }

    drawObservationBar(ctx) {
      const target = this.getTargetObservationUnit();
      const currentDir = target ? target.currentDirection : "DOWN";

      ctx.save();
      ctx.fillStyle = "rgba(7, 11, 20, 0.94)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, 160, 483, 640, 32, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.font = "700 12px Consolas, monospace";
      if (this.state.predictionFeedbackTimer > 0 && this.state.predictionFeedback) {
        ctx.fillStyle = "#fbbf24";
        ctx.fillText(this.state.predictionFeedback, 176, 503);
      } else {
        ctx.fillStyle = "#e2e8f0";
        ctx.fillText(`OBSERVE P-01 [${currentDir}] · PREDICT NEXT CYCLE:`, 176, 503);
      }

      for (const btn of this.predictionButtons) {
        ctx.fillStyle = "rgba(14, 22, 40, 0.95)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
        ctx.lineWidth = 1.5;
        drawRoundedRect(ctx, btn.x, btn.y, btn.width, btn.height, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#7dd3fc";
        ctx.font = "700 12px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(`[${btn.keyLabel}] ${btn.value}`, btn.x + btn.width / 2, btn.y + 17);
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

    drawCompletionOverlay(ctx) {
      const summary = this.state.completionSummary;
      const cx = this.width / 2;
      const cy = this.height / 2;
      const cardW = 540;
      const cardH = 236;
      const cardX = cx - cardW / 2;
      const cardY = cy - cardH / 2;

      ctx.save();
      ctx.fillStyle = "rgba(4, 7, 14, 0.84)";
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.fillStyle = "rgba(14, 22, 40, 0.96)";
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#34d399";
      ctx.font = "700 11px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        summary && summary.stealthClear
          ? "EXTRACTION CONFIRMED // GHOST CLEAR"
          : "EXTRACTION CONFIRMED // SECURITY CYCLE CLEARED",
        cx,
        cardY + 28
      );

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "700 30px 'Segoe UI', sans-serif";
      ctx.fillText(`LEVEL ${this.state.level} COMPLETE`, cx, cardY + 64);

      if (summary) {
        const metrics = [
          { label: "SHIFT TIME", value: `${summary.time.toFixed(1)}s` },
          { label: "CYCLES", value: `C${String(summary.cyclesUsed).padStart(2, "0")}` },
          { label: "INTEGRITY", value: `${summary.integrity}%` },
          { label: "SCORE", value: String(summary.totalScore).padStart(4, "0") }
        ];
        const boxW = 112;
        const gap = 12;
        const startX = cx - (metrics.length * boxW + (metrics.length - 1) * gap) / 2;
        const boxY = cardY + 90;

        for (let i = 0; i < metrics.length; i++) {
          const mx = startX + i * (boxW + gap);
          ctx.fillStyle = "rgba(7, 11, 20, 0.9)";
          ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
          ctx.lineWidth = 1;
          drawRoundedRect(ctx, mx, boxY, boxW, 56, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#94a3b8";
          ctx.font = "600 10px Consolas, monospace";
          ctx.fillText(metrics[i].label, mx + boxW / 2, boxY + 20);

          ctx.fillStyle = "#38bdf8";
          ctx.font = "700 16px Consolas, monospace";
          ctx.fillText(metrics[i].value, mx + boxW / 2, boxY + 42);
        }

        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 11px Consolas, monospace";
        ctx.fillText(
          `BONUSES: EXIT +${summary.baseBonus} · INTEGRITY +${summary.integrityBonus} · STEALTH +${summary.stealthBonus}`,
          cx,
          cardY + 174
        );
      }

      ctx.fillStyle = "#34d399";
      ctx.font = "700 13px Consolas, monospace";
      ctx.fillText("PRESS SPACE OR CLICK TO REPLAY LEVEL 1", cx, cardY + 208);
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
      if (this.checkpointZone) {
        const cpColor = this.state.step1Cleared ? "#34d399" : "#38bdf8";
        const cpLabel = this.state.step1Cleared ? "STEP 1 OK" : "STEP 2 GATE";
        this.drawZone(ctx, this.checkpointZone, cpColor, cpLabel);
      }
      this.drawExitZone(ctx);

      for (const zone of this.detectionZones) {
        zone.draw(ctx);
      }

      if (this.securityCycle) {
        this.securityCycle.drawTracks(ctx);
      }

      for (const obstacle of this.obstacles) {
        obstacle.draw(ctx);
      }

      this.drawBoundaries(ctx);

      if (
        this.securityCycle &&
        (this.state.mode === "OBSERVE" ||
          (this.state.mode === "ACTIVE" && this.state.predictionOverlay))
      ) {
        this.predictor.draw(ctx, this.securityCycle, {
          highlightUnitId: this.state.mode === "OBSERVE" ? this.state.targetUnitId : null
        });
      }

      if (this.securityCycle) {
        this.securityCycle.drawUnits(ctx);
      }

      this.player.draw(ctx);

      if (this.state.alertFlash > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(248, 113, 113, ${this.state.alertFlash * 0.35})`;
        ctx.fillRect(this.bounds.left, this.bounds.top, this.bounds.width, this.bounds.height);
        ctx.restore();
      }

      this.drawCanvasHUD(ctx);

      if (this.state.mode === "OBSERVE") {
        this.drawObservationBar(ctx);
      } else if (this.state.mode === "STANDBY") {
        this.drawOverlay(ctx, GAME_CONFIG.title, "PRESS SPACE OR CLICK TO BEGIN SHIFT");
      } else if (this.state.mode === "PAUSED") {
        this.drawOverlay(ctx, "SHIFT PAUSED", "PRESS P TO RESUME");
      } else if (this.state.mode === "COMPLETE") {
        this.drawCompletionOverlay(ctx);
      } else if (this.state.mode === "ALERT") {
        this.drawOverlay(ctx, "SHIFT COMPROMISED", "INTEGRITY LOST // PRESS SPACE OR R TO RETRY");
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
    Player,
    SecurityPatrol,
    SecurityCycleSystem,
    SecurityPredictor,
    SecurityDetectionZone,
    HUDController,
    checkSpriteCollision,
    getCollisionOverlap,
    resolveStaticCollisions,
    SecurityShiftGame
  };

  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) return;
    const game = new SecurityShiftGame(canvas);
    game.start();
  });
})();
