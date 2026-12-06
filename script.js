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
      ],
      predictionTargets: ["P-01"],
      hazards: []
    },
    2: {
      name: "SECTOR 02 // DUAL-CYCLE MATRIX",
      startZone: { x: 44, y: 230, width: 72, height: 80, label: "START" },
      checkpointZone: { x: 458, y: 198, width: 36, height: 144, label: "STEP 2 GATE" },
      exitZone: { x: 836, y: 230, width: 76, height: 80, label: "EXIT" },
      walkablePaths: [
        { x: 24, y: 52, width: 434, height: 436 },
        { x: 458, y: 198, width: 36, height: 144 },
        { x: 494, y: 52, width: 442, height: 436 }
      ],
      guideLines: [
        { x1: 120, y1: 270, x2: 230, y2: 270 },
        { x1: 282, y1: 140, x2: 450, y2: 250 },
        { x1: 282, y1: 400, x2: 450, y2: 290 },
        { x1: 498, y1: 270, x2: 540, y2: 110 },
        { x1: 498, y1: 270, x2: 540, y2: 430 },
        { x1: 770, y1: 110, x2: 832, y2: 250 },
        { x1: 770, y1: 430, x2: 832, y2: 290 }
      ],
      floorHints: [
        { x: 240, y: 74, text: "STEP 1 // SWEEP LASER & PING-PONG PATROL", color: "rgba(56, 189, 248, 0.74)" },
        { x: 654, y: 72, text: "STEP 2 // LOOP PATROL & PULSE HAZARDS", color: "rgba(251, 191, 36, 0.82)" },
        { x: 654, y: 474, text: "PREDICT BOTH P-01 & P-02 TO SYNC SHIFT", color: "rgba(148, 163, 184, 0.68)" }
      ],
      obstacles: [
        { x: 24, y: 24, width: 912, height: 28, kind: "wall", label: "NORTH WALL" },
        { x: 24, y: 488, width: 912, height: 28, kind: "wall", label: "SOUTH WALL" },
        { x: 458, y: 52, width: 36, height: 146, kind: "wall", label: "BULKHEAD NORTH" },
        { x: 458, y: 342, width: 36, height: 146, kind: "wall", label: "BULKHEAD SOUTH" },
        // Left chamber tactical cover
        { x: 176, y: 148, width: 54, height: 34, kind: "console", label: "TERMINAL A" },
        { x: 176, y: 358, width: 54, height: 34, kind: "console", label: "TERMINAL B" },
        { x: 240, y: 242, width: 42, height: 56, kind: "pillar", label: "SHIELD PILLAR" },
        // Right chamber central core & exit cover
        { x: 604, y: 210, width: 100, height: 100, kind: "server", label: "CORE MATRIX" },
        { x: 786, y: 124, width: 36, height: 36, kind: "pillar", label: "NORTH PILLAR" },
        { x: 786, y: 380, width: 36, height: 36, kind: "pillar", label: "SOUTH PILLAR" }
      ],
      cycleDuration: 6.0,
      cycleGateX: 790,
      predictionTargets: ["P-01", "P-02"],
      patrols: [
        {
          id: "P-01",
          label: "PATROL DRONE A",
          pattern: "pingpong",
          period: 6.0,
          phaseOffset: 0,
          width: 26,
          height: 26,
          waypoints: [
            { x: 382, y: 76 },
            { x: 382, y: 436 }
          ]
        },
        {
          id: "P-02",
          label: "CORE LOOP DRONE B",
          pattern: "loop",
          period: 6.0,
          phaseOffset: 0,
          width: 26,
          height: 26,
          waypoints: [
            { x: 544, y: 150 },
            { x: 764, y: 150 },
            { x: 764, y: 370 },
            { x: 544, y: 370 }
          ]
        }
      ],
      detectionZones: [
        {
          id: "D-01",
          label: "EXIT GATE SENSOR",
          x: 786,
          y: 230,
          width: 32,
          height: 80,
          activeWindow: [0.35, 0.72],
          warningLead: 0.08
        }
      ],
      hazards: [
        {
          id: "H-01",
          label: "SWEEP LASER RAIL",
          kind: "sweep_laser",
          width: 12,
          height: 92,
          period: 4.0,
          phaseOffset: 0.15,
          activeWindow: [0, 1],
          waypoints: [
            { x: 312, y: 62 },
            { x: 312, y: 334 }
          ]
        },
        {
          id: "H-02",
          label: "NORTH PULSE NODE",
          kind: "pulse_node",
          cx: 654,
          cy: 92,
          maxRadius: 42,
          period: 4.5,
          phaseOffset: 0,
          activeWindow: [0.45, 0.78],
          warningLead: 0.2
        },
        {
          id: "H-03",
          label: "SOUTH PULSE NODE",
          kind: "pulse_node",
          cx: 654,
          cy: 448,
          maxRadius: 42,
          period: 4.5,
          phaseOffset: 0.5,
          activeWindow: [0.45, 0.78],
          warningLead: 0.2
        }
      ]
    },
    3: {
      name: "SECTOR 03 // PHASE-SHIFT LABYRINTH",
      startZone: { x: 40, y: 230, width: 64, height: 80, label: "START" },
      checkpointZone: { x: 446, y: 210, width: 34, height: 120, label: "STEP 2 GATE" },
      exitZone: { x: 840, y: 230, width: 72, height: 80, label: "EXIT" },
      walkablePaths: [
        { x: 24, y: 52, width: 422, height: 436 },
        { x: 446, y: 210, width: 34, height: 120 },
        { x: 480, y: 52, width: 456, height: 436 }
      ],
      guideLines: [
        { x1: 108, y1: 270, x2: 148, y2: 270 },
        { x1: 180, y1: 250, x2: 204, y2: 86 },
        { x1: 180, y1: 290, x2: 204, y2: 454 },
        { x1: 244, y1: 86, x2: 440, y2: 255 },
        { x1: 244, y1: 454, x2: 440, y2: 285 },
        { x1: 484, y1: 270, x2: 520, y2: 100 },
        { x1: 484, y1: 270, x2: 520, y2: 440 },
        { x1: 710, y1: 100, x2: 794, y2: 270 },
        { x1: 710, y1: 440, x2: 794, y2: 270 }
      ],
      floorHints: [
        { x: 230, y: 274, text: "NARROW LANES · TIMED BARRIERS", color: "rgba(251, 191, 36, 0.8)" },
        { x: 610, y: 74, text: "MULTI-CYCLE LABYRINTH // ALTERNATING PATROLS", color: "rgba(56, 189, 248, 0.78)" },
        { x: 610, y: 472, text: "OBSERVE CYCLES & MOVING BLOCKS BEFORE CROSSING", color: "rgba(148, 163, 184, 0.68)" }
      ],
      obstacles: [
        { x: 24, y: 24, width: 912, height: 28, kind: "wall", label: "NORTH WALL" },
        { x: 24, y: 488, width: 912, height: 28, kind: "wall", label: "SOUTH WALL" },
        // Entry narrow doorway & central baffle forcing narrow North/South lanes
        { x: 136, y: 52, width: 32, height: 158, kind: "wall", label: "ENTRY WALL N" },
        { x: 136, y: 330, width: 32, height: 158, kind: "wall", label: "ENTRY WALL S" },
        { x: 204, y: 120, width: 36, height: 300, kind: "wall", label: "BAFFLE WALL" },
        // Midpoint bulkhead
        { x: 446, y: 52, width: 34, height: 158, kind: "wall", label: "BULKHEAD N" },
        { x: 446, y: 330, width: 34, height: 158, kind: "wall", label: "BULKHEAD S" },
        // Dual-cycle narrow labyrinth islands
        { x: 544, y: 120, width: 132, height: 34, kind: "server", label: "SUB-CORE NORTH" },
        { x: 544, y: 386, width: 132, height: 34, kind: "server", label: "SUB-CORE SOUTH" },
        { x: 586, y: 254, width: 34, height: 34, kind: "pillar", label: "NEXUS PILLAR" },
        // Final narrow exit gate bulkhead
        { x: 794, y: 52, width: 26, height: 176, kind: "wall", label: "EXIT GATE NORTH" },
        { x: 794, y: 312, width: 26, height: 176, kind: "wall", label: "EXIT GATE SOUTH" }
      ],
      movingObstacles: [
        {
          id: "M-01",
          label: "SLIDING BLOCK A",
          width: 36,
          height: 84,
          period: 5.0,
          phaseOffset: 0,
          waypoints: [
            { x: 364, y: 112 },
            { x: 364, y: 344 }
          ]
        },
        {
          id: "M-02",
          label: "SLIDING BLOCK B",
          width: 26,
          height: 84,
          period: 5.5,
          phaseOffset: 0.45,
          waypoints: [
            { x: 756, y: 92 },
            { x: 756, y: 364 }
          ]
        }
      ],
      cycleDuration: 6.0,
      secondaryCycleDuration: 4.5,
      cycleGateX: 744,
      predictionTargets: ["P-01", "P-02", "P-03"],
      patrols: [
        {
          id: "P-01",
          label: "ALTERNATING SHUTTLE A",
          pattern: "alternating",
          period: 4.5,
          phaseOffset: 0,
          width: 26,
          height: 26,
          waypoints: [
            { x: 290, y: 254 },
            { x: 290, y: 74 }
          ],
          altWaypoints: [
            { x: 290, y: 254 },
            { x: 290, y: 434 }
          ]
        },
        {
          id: "P-02",
          label: "NEXUS LOOP DRONE B",
          pattern: "loop",
          period: 6.0,
          phaseOffset: 0,
          width: 26,
          height: 26,
          waypoints: [
            { x: 516, y: 184 },
            { x: 670, y: 184 },
            { x: 670, y: 338 },
            { x: 516, y: 338 }
          ]
        },
        {
          id: "P-03",
          label: "ALTERNATING SENTINEL C",
          pattern: "alternating",
          period: 5.0,
          phaseOffset: 0.5,
          width: 26,
          height: 26,
          waypoints: [
            { x: 718, y: 254 },
            { x: 718, y: 72 }
          ],
          altWaypoints: [
            { x: 718, y: 254 },
            { x: 718, y: 434 }
          ]
        }
      ],
      detectionZones: [],
      hazards: [
        {
          id: "H-01",
          label: "NORTH LASER BARRIER",
          kind: "timed_laser",
          x: 215,
          y: 52,
          width: 14,
          height: 68,
          period: 4.0,
          phaseOffset: 0,
          activeWindow: [0.0, 0.45],
          warningLead: 0.16
        },
        {
          id: "H-02",
          label: "SOUTH LASER BARRIER",
          kind: "timed_laser",
          x: 215,
          y: 420,
          width: 14,
          height: 68,
          period: 4.0,
          phaseOffset: 0.5,
          activeWindow: [0.0, 0.45],
          warningLead: 0.16
        },
        {
          id: "H-03",
          label: "EXIT LASER BARRIER",
          kind: "timed_laser",
          x: 800,
          y: 228,
          width: 14,
          height: 84,
          period: 5.0,
          phaseOffset: 0,
          activeWindow: [0.42, 0.80],
          warningLead: 0.16
        }
      ]
    },
    4: {
      name: "SECTOR 04 // OMEGA CORE SANCTUM",
      startZone: { x: 40, y: 230, width: 60, height: 80, label: "START" },
      checkpointZone: { x: 454, y: 204, width: 34, height: 132, label: "OMEGA GATE" },
      exitZone: { x: 848, y: 230, width: 64, height: 80, label: "EXIT" },
      walkablePaths: [
        { x: 24, y: 52, width: 430, height: 436 },
        { x: 454, y: 204, width: 34, height: 132 },
        { x: 488, y: 52, width: 448, height: 436 }
      ],
      guideLines: [
        { x1: 104, y1: 270, x2: 170, y2: 140 },
        { x1: 104, y1: 270, x2: 170, y2: 400 },
        { x1: 204, y1: 140, x2: 450, y2: 260 },
        { x1: 204, y1: 400, x2: 450, y2: 280 },
        { x1: 492, y1: 270, x2: 534, y2: 120 },
        { x1: 492, y1: 270, x2: 534, y2: 420 },
        { x1: 720, y1: 120, x2: 786, y2: 270 },
        { x1: 720, y1: 420, x2: 786, y2: 270 }
      ],
      floorHints: [
        { x: 236, y: 74, text: "OMEGA SECTOR 1 // ROTATING RADAR & FAST PATROL", color: "rgba(56, 189, 248, 0.8)" },
        { x: 636, y: 72, text: "OMEGA CORE // SHIFTING HAZARDS & COUNTER-RADAR", color: "rgba(251, 191, 36, 0.85)" },
        { x: 636, y: 474, text: "FINAL SHIFT // ALL CYCLES ACCELERATED", color: "rgba(248, 113, 113, 0.78)" }
      ],
      obstacles: [
        { x: 24, y: 24, width: 912, height: 28, kind: "wall", label: "NORTH WALL" },
        { x: 24, y: 488, width: 912, height: 28, kind: "wall", label: "SOUTH WALL" },
        // Sector 1 cover pillars around rotating radar D-01
        { x: 180, y: 148, width: 32, height: 32, kind: "pillar", label: "RADAR PILLAR N" },
        { x: 180, y: 360, width: 32, height: 32, kind: "pillar", label: "RADAR PILLAR S" },
        // Midpoint Omega bulkhead
        { x: 454, y: 52, width: 34, height: 152, kind: "wall", label: "OMEGA WALL N" },
        { x: 454, y: 336, width: 34, height: 152, kind: "wall", label: "OMEGA WALL S" },
        // Sector 2 cover consoles & central Omega Core
        { x: 510, y: 80, width: 42, height: 28, kind: "console", label: "SHIELD CONSOLE N" },
        { x: 510, y: 432, width: 42, height: 28, kind: "console", label: "SHIELD CONSOLE S" },
        { x: 598, y: 232, width: 76, height: 76, kind: "server", label: "OMEGA CORE" },
        // Final Omega Exit bulkhead
        { x: 786, y: 52, width: 28, height: 178, kind: "wall", label: "EXIT WALL N" },
        { x: 786, y: 310, width: 28, height: 178, kind: "wall", label: "EXIT WALL S" }
      ],
      movingObstacles: [
        {
          id: "M-01",
          label: "OMEGA SLIDER",
          width: 34,
          height: 84,
          period: 3.8,
          phaseOffset: 0.25,
          waypoints: [
            { x: 376, y: 108 },
            { x: 376, y: 348 }
          ]
        }
      ],
      cycleDuration: 4.0,
      secondaryCycleDuration: 3.2,
      cycleGateX: 778,
      predictionTargets: ["P-01", "P-02", "P-03"],
      patrols: [
        {
          id: "P-01",
          label: "FAST INTERCEPTOR A",
          pattern: "alternating",
          period: 3.4,
          phaseOffset: 0,
          width: 26,
          height: 26,
          waypoints: [
            { x: 278, y: 254 },
            { x: 278, y: 72 }
          ],
          altWaypoints: [
            { x: 278, y: 254 },
            { x: 278, y: 436 }
          ]
        },
        {
          id: "P-02",
          label: "OMEGA LOOP DRONE B",
          pattern: "loop",
          period: 4.0,
          phaseOffset: 0,
          width: 26,
          height: 26,
          waypoints: [
            { x: 534, y: 168 },
            { x: 712, y: 168 },
            { x: 712, y: 346 },
            { x: 534, y: 346 }
          ]
        },
        {
          id: "P-03",
          label: "APEX SENTINEL C",
          pattern: "pingpong",
          period: 3.2,
          phaseOffset: 0.25,
          width: 26,
          height: 26,
          waypoints: [
            { x: 752, y: 74 },
            { x: 752, y: 436 }
          ]
        }
      ],
      detectionZones: [
        {
          id: "D-01",
          label: "SECTOR 1 RADAR",
          kind: "rotating",
          cx: 196,
          cy: 270,
          beamLength: 96,
          beamSpread: 0.44,
          period: 4.0,
          phaseOffset: 0,
          direction: 1,
          baseAngle: 0,
          activeWindow: [0, 1]
        },
        {
          id: "D-02",
          label: "OMEGA CORE RADAR",
          kind: "rotating",
          cx: 636,
          cy: 270,
          beamLength: 138,
          beamSpread: 0.42,
          period: 3.6,
          phaseOffset: 0.25,
          direction: -1,
          baseAngle: Math.PI,
          activeWindow: [0, 1]
        },
        {
          id: "D-03",
          label: "SHIFTING GATE SENSOR",
          kind: "floor",
          x: 786,
          y: 230,
          width: 28,
          height: 80,
          activeWindow: [0.0, 0.44],
          altActiveWindow: [0.52, 0.94],
          warningLead: 0.1
        }
      ],
      hazards: [
        {
          id: "H-01",
          label: "SHIFTING SWEEP LASER",
          kind: "sweep_laser",
          width: 12,
          height: 84,
          period: 3.2,
          phaseOffset: 0,
          activeWindow: [0.0, 0.72],
          altActiveWindow: [0.22, 0.94],
          warningLead: 0.14,
          waypoints: [
            { x: 332, y: 66 },
            { x: 332, y: 346 }
          ]
        },
        {
          id: "H-02",
          label: "OMEGA PULSE NORTH",
          kind: "pulse_node",
          cx: 636,
          cy: 90,
          maxRadius: 38,
          period: 3.6,
          phaseOffset: 0,
          activeWindow: [0.0, 0.42],
          altActiveWindow: [0.5, 0.92],
          warningLead: 0.18
        },
        {
          id: "H-03",
          label: "OMEGA PULSE SOUTH",
          kind: "pulse_node",
          cx: 636,
          cy: 450,
          maxRadius: 38,
          period: 3.6,
          phaseOffset: 0,
          activeWindow: [0.5, 0.92],
          altActiveWindow: [0.0, 0.42],
          warningLead: 0.18
        },
        {
          id: "H-04",
          label: "OMEGA EXIT BARRIER",
          kind: "timed_laser",
          x: 818,
          y: 228,
          width: 10,
          height: 84,
          period: 3.4,
          phaseOffset: 0,
          activeWindow: [0.35, 0.72],
          altActiveWindow: [0.05, 0.42],
          warningLead: 0.15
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
   * Liang-Barsky line segment vs AABB intersection for sensor occlusion checks.
   */
  function segmentIntersectsRect(x1, y1, x2, y2, rect) {
    if (!rect || rect.active === false) return false;
    const dx = x2 - x1;
    const dy = y2 - y1;
    let t0 = 0;
    let t1 = 1;

    const checks = [
      [-dx, x1 - rect.x],
      [dx, rect.x + rect.width - x1],
      [-dy, y1 - rect.y],
      [dy, rect.y + rect.height - y1]
    ];

    for (const [p, q] of checks) {
      if (p === 0) {
        if (q < 0) return false;
      } else {
        const r = q / p;
        if (p < 0) {
          if (r > t1) return false;
          if (r > t0) t0 = r;
        } else {
          if (r < t0) return false;
          if (r < t1) t1 = r;
        }
      }
    }
    return t0 <= t1;
  }

  function hasLineOfSight(x1, y1, x2, y2, obstacles = []) {
    for (const obs of obstacles) {
      if (!obs.solid) continue;
      if (segmentIntersectsRect(x1, y1, x2, y2, obs)) {
        return false;
      }
    }
    return true;
  }

  function hasRadarLineOfSight(cx, cy, px, py, obstacles = []) {
    for (const obs of obstacles) {
      if (!obs.solid) continue;
      const containsHub =
        cx >= obs.x && cx <= obs.x + obs.width &&
        cy >= obs.y && cy <= obs.y + obs.height;
      if (containsHub) continue;
      if (segmentIntersectsRect(cx, cy, px, py, obs)) {
        return false;
      }
    }
    return true;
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

  class MovingObstacle extends Obstacle {
    constructor({
      id = "M-00",
      label = "MOVING BLOCK",
      width = 36,
      height = 80,
      waypoints = [],
      period = 5.0,
      phaseOffset = 0
    } = {}) {
      const origin = waypoints[0] || { x: 0, y: 0 };
      super({
        x: origin.x,
        y: origin.y,
        width,
        height,
        kind: "pillar",
        label
      });
      this.id = id;
      this.color = "#1e293b";
      this.waypoints = waypoints.map((pt) => ({ ...pt }));
      this.period = Math.max(0.5, period);
      this.phaseOffset = phaseOffset;
      this.cycleU = 0;
      this.updateForCycle(0, 0);
    }

    sampleAtTime(elapsed) {
      if (this.waypoints.length < 2) {
        return { x: this.x, y: this.y, u: 0 };
      }
      const raw = elapsed / this.period + this.phaseOffset;
      const u = ((raw % 1) + 1) % 1;
      const linear = u < 0.5 ? u * 2 : (1 - u) * 2;
      const dwell = 0.08;
      const progress = linear <= dwell
        ? 0
        : (linear >= 1 - dwell ? 1 : (linear - dwell) / (1 - dwell * 2));
      const a = this.waypoints[0];
      const b = this.waypoints[1];
      return {
        x: a.x + (b.x - a.x) * progress,
        y: a.y + (b.y - a.y) * progress,
        u
      };
    }

    updateForCycle(elapsed, dt) {
      super.update(dt);
      const prevX = this.x;
      const prevY = this.y;
      const pos = this.sampleAtTime(elapsed);
      this.x = pos.x;
      this.y = pos.y;
      this.cycleU = pos.u;
      if (dt > 0) {
        this.vx = (this.x - prevX) / dt;
        this.vy = (this.y - prevY) / dt;
      } else {
        this.vx = 0;
        this.vy = 0;
      }
    }

    drawTrack(ctx) {
      if (this.waypoints.length < 2) return;
      const a = this.waypoints[0];
      const b = this.waypoints[1];
      const cxA = a.x + this.width / 2;
      const cyA = a.y + this.height / 2;
      const cxB = b.x + this.width / 2;
      const cyB = b.y + this.height / 2;

      ctx.save();
      ctx.strokeStyle = "rgba(251, 191, 36, 0.25)";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(cxA, cyA);
      ctx.lineTo(cxB, cyB);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(251, 191, 36, 0.5)";
      ctx.beginPath();
      ctx.arc(cxA, cyA, 3.5, 0, Math.PI * 2);
      ctx.arc(cxB, cyB, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    draw(ctx) {
      if (!this.active) return;
      ctx.save();

      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.fillRect(this.x + 3, this.y + 4, this.width, this.height);

      ctx.fillStyle = this.color;
      ctx.fillRect(this.x, this.y, this.width, this.height);

      const isFlashing = this.contactFlash > 0;
      ctx.strokeStyle = isFlashing ? "#fbbf24" : "#f59e0b";
      ctx.lineWidth = isFlashing ? 2.5 : 1.8;
      ctx.strokeRect(this.x, this.y, this.width, this.height);

      ctx.fillStyle = "rgba(251, 191, 36, 0.28)";
      ctx.fillRect(this.x + 4, this.y + 4, this.width - 8, 5);
      ctx.fillRect(this.x + 4, this.y + this.height - 9, this.width - 8, 5);

      ctx.fillStyle = "#fde68a";
      ctx.font = "700 8px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(this.id, this.x + this.width / 2, this.y + this.height / 2 + 3);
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
      altWaypoints = [],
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
      this.altWaypoints = altWaypoints.map((pt) => ({ ...pt }));
      this.period = Math.max(0.5, period);
      this.phaseOffset = phaseOffset;
      this.facingAngle = 0;
      this.pulsePhase = 0;
      this.cycleMode = "ALT-A";
      this.detectionFlash = 0;

      this.segments = [];
      this.totalLength = 0;
      this.altSegments = [];
      this.altTotalLength = 0;
      this.buildPathSegments();
      this.evaluateAtTime(0);
    }

    buildSegmentList(points, isLoop) {
      const segs = [];
      let total = 0;
      if (points.length < 2) return { segs, total };
      const count = isLoop ? points.length : points.length - 1;
      for (let i = 0; i < count; i++) {
        const start = points[i];
        const end = points[(i + 1) % points.length];
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const length = Math.hypot(dx, dy);
        if (length <= 0) continue;
        segs.push({
          start,
          end,
          dx,
          dy,
          length,
          angle: Math.atan2(dy, dx)
        });
        total += length;
      }
      return { segs, total };
    }

    buildPathSegments() {
      const primary = this.buildSegmentList(this.waypoints, this.pattern === "loop");
      this.segments = primary.segs;
      this.totalLength = primary.total;

      const alt = this.buildSegmentList(this.altWaypoints, false);
      this.altSegments = alt.segs;
      this.altTotalLength = alt.total;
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
      const cycleIndex = Math.floor(rawCycle);
      const u = ((rawCycle % 1) + 1) % 1;
      const useAlternate =
        this.pattern === "alternating" &&
        Math.abs(cycleIndex) % 2 === 1 &&
        this.altSegments.length > 0;
      const activeSegments = useAlternate ? this.altSegments : this.segments;
      const activeLength = useAlternate ? this.altTotalLength : this.totalLength;

      let progress = u;
      let reversed = false;

      if (this.pattern === "pingpong" || this.pattern === "alternating") {
        reversed = u >= 0.5;
        const linear = reversed ? (1 - u) * 2 : u * 2;
        progress = this.applyEndpointDwell(linear, 0.06);
      }

      const targetDist = progress * activeLength;
      let accumulated = 0;
      let x = this.x;
      let y = this.y;
      let facingAngle = this.facingAngle;

      for (const seg of activeSegments) {
        if (accumulated + seg.length > targetDist || seg === activeSegments[activeSegments.length - 1]) {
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
        cycleMode: useAlternate ? "ALT-B" : "ALT-A",
        directionLabel: this.getDirectionLabel(facingAngle)
      };
    }

    getNextCycleDirection(cycleTime) {
      const lookaheadFraction = this.pattern === "loop" ? 0.25 : 0.5;
      const nextSample = this.sampleAtTime(cycleTime + this.period * lookaheadFraction);
      return nextSample.directionLabel;
    }

    evaluateAtTime(cycleTime, dt = 0) {
      const sample = this.sampleAtTime(cycleTime);
      this.x = sample.x;
      this.y = sample.y;
      this.facingAngle = sample.facingAngle;
      this.pulsePhase = sample.u;
      this.cycleMode = sample.cycleMode;
      this.currentDirection = sample.directionLabel;
      if (dt > 0 && this.detectionFlash > 0) {
        this.detectionFlash = Math.max(0, this.detectionFlash - dt);
      }
    }

    triggerDetection() {
      this.detectionFlash = 0.55;
    }

    getDetectionBoundsFromSample(sample) {
      const reach = 20;
      return {
        x: sample.x + Math.cos(sample.facingAngle) * reach,
        y: sample.y + Math.sin(sample.facingAngle) * reach,
        width: this.width,
        height: this.height,
        active: this.active,
        label: `${this.id} SCANNER`
      };
    }

    /**
     * Forward-projected active scanner detection area for this patrol unit.
     */
    getDetectionBounds() {
      return this.getDetectionBoundsFromSample({
        x: this.x,
        y: this.y,
        facingAngle: this.facingAngle
      });
    }

    checkPlayerCollisionAtTime(playerBox, cycleTime, obstacles = []) {
      if (!this.active || !playerBox) return null;
      const sample = this.sampleAtTime(cycleTime);
      const bodyBox = {
        x: sample.x,
        y: sample.y,
        width: this.width,
        height: this.height,
        active: this.active
      };
      if (checkSpriteCollision(playerBox, bodyBox)) {
        return { entity: this, label: this.label, kind: "patrol_body" };
      }

      const sensorBox = this.getDetectionBoundsFromSample(sample);
      if (checkSpriteCollision(playerBox, sensorBox)) {
        const unitCx = sample.x + this.width / 2;
        const unitCy = sample.y + this.height / 2;
        const playerCx = playerBox.x + playerBox.width / 2;
        const playerCy = playerBox.y + playerBox.height / 2;
        if (hasLineOfSight(unitCx, unitCy, playerCx, playerCy, obstacles)) {
          return { entity: this, label: sensorBox.label, kind: "patrol_scanner" };
        }
      }
      return null;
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

      if (this.pattern === "alternating" && this.altWaypoints.length >= 2) {
        ctx.strokeStyle = "rgba(251, 191, 36, 0.28)";
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.moveTo(this.altWaypoints[0].x + halfW, this.altWaypoints[0].y + halfH);
        for (let i = 1; i < this.altWaypoints.length; i++) {
          ctx.lineTo(this.altWaypoints[i].x + halfW, this.altWaypoints[i].y + halfH);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "rgba(251, 191, 36, 0.55)";
        for (const pt of this.altWaypoints) {
          ctx.beginPath();
          ctx.arc(pt.x + halfW, pt.y + halfH, 3, 0, Math.PI * 2);
          ctx.fill();
        }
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

      // Threat aura ring (brightens on detection flash)
      ctx.strokeStyle = this.detectionFlash > 0
        ? `rgba(252, 165, 165, ${0.55 + this.detectionFlash * 0.8})`
        : `rgba(248, 113, 113, ${0.22 + beaconAlpha * 0.25})`;
      ctx.lineWidth = this.detectionFlash > 0 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, this.width * (this.detectionFlash > 0 ? 0.92 : 0.72), 0, Math.PI * 2);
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
    constructor({ cycleDuration = 6.0, secondaryCycleDuration = null, patrols = [] } = {}) {
      this.cycleDuration = Math.max(1, cycleDuration);
      this.secondaryCycleDuration = secondaryCycleDuration ? Math.max(1, secondaryCycleDuration) : null;
      this.elapsed = 0;
      this.units = patrols.map((cfg) => new SecurityPatrol(cfg));
    }

    reset() {
      this.elapsed = 0;
      for (const unit of this.units) {
        unit.detectionFlash = 0;
        unit.evaluateAtTime(0, 0);
      }
    }

    update(dt) {
      this.elapsed += dt;
      for (const unit of this.units) {
        unit.evaluateAtTime(this.elapsed, dt);
      }
    }

    getUnitById(id) {
      return this.units.find((unit) => unit.id === id) || null;
    }

    getActivePatternSummary() {
      return this.units.map((unit) => ({
        id: unit.id,
        pattern: unit.pattern,
        cycleMode: unit.cycleMode,
        direction: unit.currentDirection,
        phase: Number(unit.pulsePhase.toFixed(3))
      }));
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

    getCyclePolarity() {
      return this.getCycleNumber() % 2 === 1 ? "PHASE-A" : "PHASE-B";
    }

    getSecondaryCycleNumber() {
      if (!this.secondaryCycleDuration) return null;
      return Math.floor(this.elapsed / this.secondaryCycleDuration) + 1;
    }

    getSecondaryCycleProgress() {
      if (!this.secondaryCycleDuration) return 0;
      return (this.elapsed % this.secondaryCycleDuration) / this.secondaryCycleDuration;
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
          const isAltB = unit.pattern === "alternating" && future.cycleMode === "ALT-B";
          const rgb = isAltB ? "251, 191, 36" : "56, 189, 248";
          const textRgb = isAltB ? "253, 230, 138" : "125, 211, 252";

          // Trajectory link from current/previous sample to future ghost
          ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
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
          ctx.strokeStyle = `rgba(${rgb}, ${alpha + 0.15})`;
          ctx.fillStyle = `rgba(${rgb}, ${alpha * 0.25})`;
          ctx.lineWidth = 1.5;
          drawRoundedRect(ctx, -10, -10, 20, 20, 4);
          ctx.fill();
          ctx.stroke();

          // Predicted heading chevron
          ctx.fillStyle = `rgba(${textRgb}, ${alpha + 0.25})`;
          ctx.beginPath();
          ctx.moveTo(8, 0);
          ctx.lineTo(2, -4);
          ctx.lineTo(2, 4);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // Lookahead timestamp badge on first ghost
          if (i === 0) {
            ctx.fillStyle = `rgba(${textRgb}, 0.85)`;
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
          const modeTag = unit.pattern === "alternating" ? ` [${unit.cycleMode}]` : "";
          ctx.fillText(
            `${unit.id}${modeTag}: ${unit.currentDirection}`,
            nowCx,
            unit.y - 10
          );
        }
      }
      ctx.restore();
    }

    drawHazards(ctx, hazards = [], elapsed = 0) {
      if (!hazards || hazards.length === 0) return;
      ctx.save();
      for (const hazard of hazards) {
        if (hazard.kind === "sweep_laser") {
          const future = hazard.sampleAtTime(elapsed + 0.75);
          ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
          ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 3]);
          ctx.fillRect(future.x, future.y, hazard.width, hazard.height);
          ctx.strokeRect(future.x, future.y, hazard.width, hazard.height);
          ctx.setLineDash([]);
        } else if (hazard.kind === "pulse_node") {
          const u = ((elapsed / hazard.period + hazard.phaseOffset) % 1 + 1) % 1;
          ctx.strokeStyle = hazard.isActive
            ? "rgba(248, 113, 113, 0.5)"
            : (hazard.isArming ? "rgba(251, 191, 36, 0.7)" : "rgba(56, 189, 248, 0.45)");
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(hazard.cx, hazard.cy, 15, -Math.PI / 2, -Math.PI / 2 + u * Math.PI * 2);
          ctx.stroke();
        } else if (hazard.kind === "timed_laser") {
          const u = ((elapsed / hazard.period + hazard.phaseOffset) % 1 + 1) % 1;
          const [start, end] = hazard.getWindowForTime(elapsed);
          const nextEdge = hazard.isActive ? end : start;
          const deltaU = nextEdge >= u ? nextEdge - u : 1 - u + nextEdge;
          const secLeft = (deltaU * hazard.period).toFixed(1);
          const barW = 28;
          const barX = hazard.x + hazard.width / 2 - barW / 2;
          const barY = hazard.y - 8;
          ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
          ctx.fillRect(barX, barY, barW, 4);
          ctx.fillStyle = hazard.isActive ? "#f43f5e" : (hazard.isArming ? "#fbbf24" : "#38bdf8");
          ctx.fillRect(barX, barY, barW * u, 4);

          ctx.font = "700 8px Consolas, monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = hazard.isActive ? "#fda4af" : (hazard.isArming ? "#fde68a" : "#7dd3fc");
          const shiftTag = hazard.altActiveWindow ? ` ${hazard.cycleMode}` : "";
          ctx.fillText(`${secLeft}s${shiftTag}`, hazard.x + hazard.width / 2, barY - 3);
        }
      }
      ctx.restore();
    }

    drawMovingObstacles(ctx, movingObstacles = [], elapsed = 0) {
      if (!movingObstacles || movingObstacles.length === 0) return;
      ctx.save();
      for (const mob of movingObstacles) {
        const future = mob.sampleAtTime(elapsed + 0.75);
        ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
        ctx.fillStyle = "rgba(251, 191, 36, 0.08)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 3]);
        ctx.fillRect(future.x, future.y, mob.width, mob.height);
        ctx.strokeRect(future.x, future.y, mob.width, mob.height);
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    drawDetectionZones(ctx, zones = [], elapsed = 0) {
      if (!zones || zones.length === 0) return;
      ctx.save();
      for (const zone of zones) {
        if (zone.kind !== "rotating") continue;
        const futureAngle = zone.getAngleAtTime(elapsed + 0.6);
        const halfSpread = zone.beamSpread / 2;
        ctx.strokeStyle = "rgba(56, 189, 248, 0.42)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(zone.cx, zone.cy);
        ctx.arc(zone.cx, zone.cy, zone.beamLength, futureAngle - halfSpread, futureAngle + halfSpread);
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
  }

  class DynamicHazard extends Sprite {
    constructor({
      id = "H-00",
      label = "DYNAMIC HAZARD",
      kind = "sweep_laser",
      x = 0,
      y = 0,
      width = 12,
      height = 80,
      cx = 0,
      cy = 0,
      maxRadius = 40,
      waypoints = [],
      period = 4.0,
      phaseOffset = 0,
      activeWindow = [0, 1],
      altActiveWindow = null,
      warningLead = 0.18
    } = {}) {
      const initX = kind === "pulse_node" ? cx - maxRadius : (waypoints[0] ? waypoints[0].x : x);
      const initY = kind === "pulse_node" ? cy - maxRadius : (waypoints[0] ? waypoints[0].y : y);
      const initW = kind === "pulse_node" ? maxRadius * 2 : width;
      const initH = kind === "pulse_node" ? maxRadius * 2 : height;

      super({
        x: initX,
        y: initY,
        width: initW,
        height: initH,
        color: "#f43f5e",
        label
      });

      this.id = id;
      this.kind = kind;
      this.cx = cx;
      this.cy = cy;
      this.maxRadius = maxRadius;
      this.waypoints = waypoints.map((pt) => ({ ...pt }));
      this.period = Math.max(0.5, period);
      this.phaseOffset = phaseOffset;
      this.activeWindow = activeWindow;
      this.altActiveWindow = altActiveWindow;
      this.warningLead = warningLead;
      this.isActive = true;
      this.isArming = false;
      this.armProgress = 0;
      this.cycleMode = "A";
      this.cycleU = 0;
      this.pulseTimer = 0;
      this.hitFlash = 0;
      this.updateForCycle(0, 0);
    }

    isInWindow(u, start, end) {
      if (start <= end) {
        return u >= start && u <= end;
      }
      return u >= start || u <= end;
    }

    sampleAtTime(elapsed) {
      if (this.waypoints.length < 2) {
        return { x: this.x, y: this.y };
      }
      const raw = elapsed / this.period + this.phaseOffset;
      const u = ((raw % 1) + 1) % 1;
      const ping = u < 0.5 ? u * 2 : (1 - u) * 2;
      const a = this.waypoints[0];
      const b = this.waypoints[1];
      return {
        x: a.x + (b.x - a.x) * ping,
        y: a.y + (b.y - a.y) * ping
      };
    }

    getWindowForTime(elapsed) {
      if (!this.altActiveWindow) return this.activeWindow;
      const cycleIdx = Math.floor(elapsed / this.period + this.phaseOffset);
      return Math.abs(cycleIdx) % 2 === 1 ? this.altActiveWindow : this.activeWindow;
    }

    updateForCycle(elapsed, dt) {
      const raw = elapsed / this.period + this.phaseOffset;
      const u = ((raw % 1) + 1) % 1;
      this.cycleU = u;
      this.cycleMode =
        this.altActiveWindow && Math.abs(Math.floor(raw)) % 2 === 1 ? "B" : "A";

      const [start, end] = this.getWindowForTime(elapsed);
      this.currentWindow = [start, end];
      if (start <= 0 && end >= 1) {
        this.isActive = true;
        this.isArming = false;
        this.armProgress = 0;
      } else {
        this.isActive = this.isInWindow(u, start, end);
        const warnStart = ((start - this.warningLead) % 1 + 1) % 1;
        this.isArming = !this.isActive && this.isInWindow(u, warnStart, start);
        if (this.isArming && this.warningLead > 0) {
          const dist = start >= warnStart ? u - warnStart : (u >= warnStart ? u - warnStart : 1 - warnStart + u);
          this.armProgress = clamp(dist / this.warningLead, 0, 1);
        } else {
          this.armProgress = 0;
        }
      }

      if (this.kind === "sweep_laser") {
        const pos = this.sampleAtTime(elapsed);
        this.x = pos.x;
        this.y = pos.y;
      }

      this.pulseTimer = (this.pulseTimer + dt * 4) % (Math.PI * 2);
      if (this.hitFlash > 0) {
        this.hitFlash = Math.max(0, this.hitFlash - dt);
      }
    }

    triggerDetection() {
      this.hitFlash = 0.55;
    }

    isActiveAtTime(elapsed) {
      const [start, end] = this.getWindowForTime(elapsed);
      if (start <= 0 && end >= 1) return true;
      const raw = elapsed / this.period + this.phaseOffset;
      const u = ((raw % 1) + 1) % 1;
      return this.isInWindow(u, start, end);
    }

    checkPlayerCollisionAtTime(playerBox, elapsed) {
      if (!this.active || !playerBox || !this.isActiveAtTime(elapsed)) return false;
      if (this.kind === "pulse_node") {
        const closestX = clamp(this.cx, playerBox.x, playerBox.x + playerBox.width);
        const closestY = clamp(this.cy, playerBox.y, playerBox.y + playerBox.height);
        const dx = this.cx - closestX;
        const dy = this.cy - closestY;
        return dx * dx + dy * dy <= this.maxRadius * this.maxRadius;
      }
      const pos = this.kind === "sweep_laser" ? this.sampleAtTime(elapsed) : { x: this.x, y: this.y };
      return checkSpriteCollision(playerBox, {
        x: pos.x,
        y: pos.y,
        width: this.width,
        height: this.height,
        active: this.active
      });
    }

    checkPlayerCollision(player) {
      if (!this.active || !this.isActive || !player) return false;
      if (this.kind === "pulse_node") {
        const closestX = clamp(this.cx, player.x, player.x + player.width);
        const closestY = clamp(this.cy, player.y, player.y + player.height);
        const dx = this.cx - closestX;
        const dy = this.cy - closestY;
        return dx * dx + dy * dy <= this.maxRadius * this.maxRadius;
      }
      return checkSpriteCollision(player, this);
    }

    drawTrack(ctx) {
      if (this.kind !== "sweep_laser" || this.waypoints.length < 2) return;
      ctx.save();
      const halfW = this.width / 2;
      const a = this.waypoints[0];
      const b = this.waypoints[1];
      ctx.strokeStyle = "rgba(244, 63, 94, 0.25)";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(a.x + halfW, a.y);
      ctx.lineTo(b.x + halfW, b.y + this.height);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(244, 63, 94, 0.55)";
      ctx.beginPath();
      ctx.arc(a.x + halfW, a.y, 4, 0, Math.PI * 2);
      ctx.arc(b.x + halfW, b.y + this.height, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    draw(ctx) {
      if (!this.active) return;
      const pulse = 0.5 + 0.5 * Math.sin(this.pulseTimer);

      if (this.kind === "sweep_laser") {
        ctx.save();
        if (this.isActive) {
          ctx.fillStyle = this.hitFlash > 0
            ? "rgba(251, 113, 133, 0.72)"
            : `rgba(244, 63, 94, ${0.34 + pulse * 0.22})`;
          ctx.fillRect(this.x, this.y, this.width, this.height);

          // Hot inner laser core
          ctx.fillStyle = "#fda4af";
          ctx.fillRect(this.x + this.width / 2 - 1.5, this.y + 4, 3, this.height - 8);

          ctx.strokeStyle = "#fb7185";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(this.x, this.y, this.width, this.height);
        } else if (this.isArming) {
          ctx.fillStyle = `rgba(251, 191, 36, ${0.14 + this.armProgress * 0.16})`;
          ctx.fillRect(this.x, this.y, this.width, this.height);
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 3]);
          ctx.strokeRect(this.x, this.y, this.width, this.height);
          ctx.setLineDash([]);
        } else {
          ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
          ctx.fillRect(this.x, this.y, this.width, this.height);
          ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 4]);
          ctx.strokeRect(this.x, this.y, this.width, this.height);
          ctx.setLineDash([]);
        }

        // Emitter caps
        const capStroke = this.isActive ? "#f43f5e" : (this.isArming ? "#fbbf24" : "#38bdf8");
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = capStroke;
        ctx.fillRect(this.x - 2, this.y - 3, this.width + 4, 6);
        ctx.strokeRect(this.x - 2, this.y - 3, this.width + 4, 6);
        ctx.fillRect(this.x - 2, this.y + this.height - 3, this.width + 4, 6);
        ctx.strokeRect(this.x - 2, this.y + this.height - 3, this.width + 4, 6);
        ctx.restore();
        return;
      }

      if (this.kind === "timed_laser") {
        ctx.save();
        const cx = this.x + this.width / 2;
        if (this.isActive) {
          ctx.fillStyle = this.hitFlash > 0
            ? "rgba(251, 113, 133, 0.78)"
            : `rgba(244, 63, 94, ${0.34 + pulse * 0.24})`;
          ctx.fillRect(this.x, this.y, this.width, this.height);

          ctx.fillStyle = "#fda4af";
          ctx.fillRect(cx - 2, this.y + 4, 4, this.height - 8);

          ctx.strokeStyle = "#fb7185";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(this.x, this.y, this.width, this.height);
        } else if (this.isArming) {
          ctx.fillStyle = `rgba(251, 191, 36, ${0.14 + this.armProgress * 0.16})`;
          ctx.fillRect(this.x, this.y, this.width, this.height);
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 3]);
          ctx.strokeRect(this.x, this.y, this.width, this.height);
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 5]);
          ctx.beginPath();
          ctx.moveTo(cx, this.y + 4);
          ctx.lineTo(cx, this.y + this.height - 4);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        const emitterColor = this.isActive ? "#f43f5e" : (this.isArming ? "#fbbf24" : "#38bdf8");
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = emitterColor;
        ctx.lineWidth = 1.6;
        ctx.fillRect(this.x - 2, this.y, this.width + 4, 6);
        ctx.strokeRect(this.x - 2, this.y, this.width + 4, 6);
        ctx.fillRect(this.x - 2, this.y + this.height - 6, this.width + 4, 6);
        ctx.strokeRect(this.x - 2, this.y + this.height - 6, this.width + 4, 6);
        ctx.restore();
        return;
      }

      if (this.kind === "pulse_node") {
        ctx.save();
        // Outer perimeter ring
        ctx.strokeStyle = this.hitFlash > 0
          ? "#fda4af"
          : (this.isActive
              ? "rgba(244, 63, 94, 0.85)"
              : (this.isArming ? "rgba(251, 191, 36, 0.65)" : "rgba(56, 189, 248, 0.24)"));
        ctx.lineWidth = this.hitFlash > 0 ? 2.8 : (this.isActive ? 2 : 1.2);
        ctx.setLineDash(this.isActive ? [] : [5, 4]);
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, this.maxRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        if (this.isActive) {
          const grad = ctx.createRadialGradient(
            this.cx,
            this.cy,
            4,
            this.cx,
            this.cy,
            this.maxRadius
          );
          grad.addColorStop(0, `rgba(251, 113, 133, ${0.52 + pulse * 0.2})`);
          grad.addColorStop(1, "rgba(244, 63, 94, 0.08)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(this.cx, this.cy, this.maxRadius, 0, Math.PI * 2);
          ctx.fill();
        } else if (this.isArming) {
          ctx.strokeStyle = "rgba(251, 191, 36, 0.8)";
          ctx.fillStyle = "rgba(251, 191, 36, 0.14)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(this.cx, this.cy, Math.max(8, this.maxRadius * this.armProgress), 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = "rgba(56, 189, 248, 0.05)";
          ctx.beginPath();
          ctx.arc(this.cx, this.cy, this.maxRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Emitter hub
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = this.isActive ? "#f43f5e" : (this.isArming ? "#fbbf24" : "#38bdf8");
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = "700 8px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = this.isActive ? "#fda4af" : (this.isArming ? "#fde68a" : "#7dd3fc");
        ctx.fillText(
          this.isActive
            ? `${this.id} HOT${this.altActiveWindow ? `·${this.cycleMode}` : ""}`
            : (this.isArming ? `${this.id} ARM` : `${this.id}${this.altActiveWindow ? `·${this.cycleMode}` : ""}`),
          this.cx,
          this.cy + 22
        );
        ctx.restore();
      }
    }
  }

  class SecurityDetectionZone extends Sprite {
    constructor({
      id = "D-00",
      label = "DETECTION ZONE",
      kind = "floor",
      x = 0,
      y = 0,
      width = 64,
      height = 64,
      cx = 0,
      cy = 0,
      beamLength = 100,
      beamSpread = 0.42,
      period = 4.0,
      phaseOffset = 0,
      direction = 1,
      baseAngle = 0,
      activeWindow = [0, 0.5],
      altActiveWindow = null,
      warningLead = 0.06
    } = {}) {
      const initX = kind === "rotating" ? cx - beamLength : x;
      const initY = kind === "rotating" ? cy - beamLength : y;
      const initW = kind === "rotating" ? beamLength * 2 : width;
      const initH = kind === "rotating" ? beamLength * 2 : height;

      super({
        x: initX,
        y: initY,
        width: initW,
        height: initH,
        color: "rgba(248, 113, 113, 0.22)",
        label
      });
      this.id = id;
      this.kind = kind;
      this.cx = cx;
      this.cy = cy;
      this.beamLength = beamLength;
      this.beamSpread = beamSpread;
      this.period = Math.max(0.5, period);
      this.phaseOffset = phaseOffset;
      this.direction = direction >= 0 ? 1 : -1;
      this.baseAngle = baseAngle;
      this.currentAngle = baseAngle;
      this.activeWindow = activeWindow;
      this.altActiveWindow = altActiveWindow;
      this.warningLead = warningLead;
      this.isActive = false;
      this.isArming = false;
      this.cycleMode = "A";
      this.detectionPulse = 0;
      this.scanPhase = 0;
    }

    isInCycleWindow(u, start, end) {
      if (start <= end) {
        return u >= start && u <= end;
      }
      return u >= start || u <= end;
    }

    getWindowForCycle(cycleNumber = 1) {
      if (!this.altActiveWindow) return this.activeWindow;
      return cycleNumber % 2 === 0 ? this.altActiveWindow : this.activeWindow;
    }

    getAngleAtTime(elapsed) {
      const raw = elapsed / this.period + this.phaseOffset;
      const u = ((raw % 1) + 1) % 1;
      return this.baseAngle + this.direction * u * Math.PI * 2;
    }

    isActiveAtCycleProgress(cycleProgress, cycleNumber = 1) {
      const [start, end] = this.getWindowForCycle(cycleNumber);
      if (start <= 0 && end >= 1) return true;
      return this.isInCycleWindow(cycleProgress, start, end);
    }

    checkPlayerCollisionAtTime(playerBox, elapsed, cycleProgress, cycleNumber = 1, obstacles = []) {
      if (!this.active || !playerBox) return false;
      if (!this.isActiveAtCycleProgress(cycleProgress, cycleNumber)) return false;

      if (this.kind === "rotating") {
        const px = playerBox.x + playerBox.width / 2;
        const py = playerBox.y + playerBox.height / 2;
        const dx = px - this.cx;
        const dy = py - this.cy;
        const dist = Math.hypot(dx, dy);
        if (dist > this.beamLength + Math.min(playerBox.width, playerBox.height) * 0.42) {
          return false;
        }
        const angle = this.getAngleAtTime(elapsed);
        const pointAngle = Math.atan2(dy, dx);
        let diff = ((pointAngle - angle + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        const angularPadding = dist > 16 ? Math.atan2(12, dist) : Math.PI;
        if (Math.abs(diff) > this.beamSpread / 2 + angularPadding) {
          return false;
        }
        return hasRadarLineOfSight(this.cx, this.cy, px, py, obstacles);
      }

      return checkSpriteCollision(playerBox, this);
    }

    updateForCycle(cycleProgress, dt, elapsed = 0, cycleNumber = 1) {
      this.cycleMode = this.altActiveWindow && cycleNumber % 2 === 0 ? "B" : "A";
      const [start, end] = this.getWindowForCycle(cycleNumber);
      if (start <= 0 && end >= 1) {
        this.isActive = true;
        this.isArming = false;
      } else {
        this.isActive = this.isInCycleWindow(cycleProgress, start, end);
        const warnStart = ((start - this.warningLead) % 1 + 1) % 1;
        this.isArming = !this.isActive && this.isInCycleWindow(cycleProgress, warnStart, start);
      }

      if (this.kind === "rotating") {
        this.currentAngle = this.getAngleAtTime(elapsed);
      }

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

      if (this.kind === "rotating") {
        const halfSpread = this.beamSpread / 2;
        const startA = this.currentAngle - halfSpread;
        const endA = this.currentAngle + halfSpread;
        const pulse = 0.6 + 0.4 * Math.sin(this.scanPhase * Math.PI * 2);

        ctx.save();
        // Outer radar perimeter
        ctx.strokeStyle = "rgba(248, 113, 113, 0.2)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, this.beamLength, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        if (this.isActive) {
          const grad = ctx.createRadialGradient(
            this.cx,
            this.cy,
            6,
            this.cx,
            this.cy,
            this.beamLength
          );
          grad.addColorStop(0, `rgba(248, 113, 113, ${this.detectionPulse > 0 ? 0.65 : 0.42})`);
          grad.addColorStop(1, `rgba(248, 113, 113, ${0.08 + 0.06 * pulse})`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(this.cx, this.cy);
          ctx.arc(this.cx, this.cy, this.beamLength, startA, endA);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = this.detectionPulse > 0 ? "#fca5a5" : "rgba(248, 113, 113, 0.78)";
          ctx.lineWidth = this.detectionPulse > 0 ? 2.5 : 1.5;
          ctx.stroke();
        }

        // Radar emitter hub
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = this.detectionPulse > 0 ? "#fca5a5" : "#f87171";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fca5a5";
        ctx.font = "700 8px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(this.id, this.cx, this.cy + 20);
        ctx.restore();
        return;
      }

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
      const shiftSuffix = this.altActiveWindow ? `·${this.cycleMode}` : "";
      const tag = this.isActive
        ? `${this.id}${shiftSuffix} ACTIVE`
        : (this.isArming ? `${this.id}${shiftSuffix} ARM` : `${this.id}${shiftSuffix} SAFE`);
      ctx.fillText(tag, this.x + this.width / 2, this.y + this.height / 2 + 3);
      ctx.restore();
    }
  }

  class HUDController {
    constructor() {
      this.elements = {
        badge: document.getElementById("hud-badge"),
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
      this.cache = {};
    }

    setText(key, el, value) {
      if (!el || this.cache[key] === value) return;
      this.cache[key] = value;
      el.textContent = value;
    }

    setClass(key, el, value) {
      if (!el || this.cache[key] === value) return;
      this.cache[key] = value;
      el.className = value;
    }

    setWidth(key, el, pct) {
      const value = `${pct}%`;
      if (!el || this.cache[key] === value) return;
      this.cache[key] = value;
      el.style.width = value;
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
        const total = state.predictionTargets ? state.predictionTargets.length : 1;
        const done = Math.min(state.predictionIndex || 0, total);
        return {
          text: `${done}/${total} · PREDICT ${state.targetUnitId}`,
          pct: Math.round(8 + (done / Math.max(1, total)) * 16),
          meter: "meter-cyan"
        };
      }
      if (state.hasCheckpoint && !state.step1Cleared) {
        return { text: "1/4 · STEP 1 GATE", pct: 35, meter: "meter-cyan" };
      }
      if (!state.exitUnlocked && !state.levelCompleted) {
        const patrolTotal = state.totalPatrols || 1;
        const hazardTotal = state.totalHazards || 0;
        const label = hazardTotal > 0
          ? `2/4 · EVADE ${state.clearedPatrolIds.length}/${patrolTotal}T · ${state.clearedHazardIds.length}/${hazardTotal}H`
          : "2/4 · NAVIGATE CYCLE";
        return { text: label, pct: 60, meter: "meter-amber" };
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
      if (state.level >= state.maxLevels && state.levelCompleted) {
        return { text: "4/4 · SHIFT COMPLETE", pct: 100, meter: "meter-emerald" };
      }
      return { text: `4/4 · LEVEL ${state.level} CLEAR`, pct: 100, meter: "meter-emerald" };
    }

    sync(state, { player, startZone, exitZone } = {}) {
      const el = this.elements;
      this.setText("badge", el.badge, `SYS-${String(state.level).padStart(2, "0")}`);
      this.setText("level", el.level, `${state.level} / ${state.maxLevels}`);

      const cycleStr = String(state.cycleNumber).padStart(2, "0");
      const subStr = state.secondaryCycleNumber
        ? ` · S${String(state.secondaryCycleNumber).padStart(2, "0")}`
        : "";
      const cycleText =
        state.mode === "STANDBY"
          ? `C${cycleStr} · STANDBY`
          : `C${cycleStr} · ${state.cyclePhase}${subStr}`;
      this.setText("cycle", el.cycle, cycleText);
      this.setWidth("cycleBarW", el.cycleBar, Math.round(state.cycleProgress * 100));
      this.setClass(
        "cycleBarC",
        el.cycleBar,
        `hud-meter-fill ${state.cyclePhase === "ALPHA" ? "meter-cyan" : "meter-amber"}`
      );

      const playerSnap = this.getPlayerSnapshot(state, player);
      this.setText("player", el.player, playerSnap.text);
      this.setClass("playerC", el.player, `hud-value ${playerSnap.tone}`);
      this.setWidth("integrityW", el.integrityBar, state.integrity);
      this.setClass("integrityC", el.integrityBar, `hud-meter-fill ${playerSnap.meter}`);

      const objSnap = this.getObjectiveSnapshot(state, player, startZone, exitZone);
      this.setText("objective", el.objective, objSnap.text);
      this.setWidth("objectiveW", el.objectiveBar, objSnap.pct);
      this.setClass("objectiveC", el.objectiveBar, `hud-meter-fill ${objSnap.meter}`);

      this.setText("score", el.score, String(state.score).padStart(4, "0"));

      const statusClassMap = {
        ACTIVE: "status-active",
        OBSERVE: "status-observe",
        PAUSED: "status-paused",
        COMPLETE: "status-complete",
        ALERT: "status-alert"
      };
      this.setText("status", el.status, state.mode);
      this.setClass(
        "statusC",
        el.status,
        `hud-value ${statusClassMap[state.mode] || "status-standby"}`
      );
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
        maxLevels: Object.keys(LEVEL_LAYOUTS).length || GAME_CONFIG.maxLevels,
        score: 0,
        levelStartScore: 0,
        campaignCompleted: false,
        campaignStats: {
          levelsCleared: 0,
          totalTime: 0,
          totalDetections: 0
        },
        integrity: 100,
        shiftTime: 0,
        cycleNumber: 1,
        cycleProgress: 0,
        cyclePhase: "ALPHA",
        secondaryCycleNumber: null,
        secondaryCycleProgress: 0,
        predictionOverlay: true,
        predictionLocked: false,
        predictionTargets: ["P-01"],
        predictionIndex: 0,
        predictionMistakes: 0,
        predictionCooldown: 0,
        predictionFeedback: "",
        predictionFeedbackTone: "success",
        predictionFeedbackTimer: 0,
        targetUnitId: "P-01",
        hasCheckpoint: false,
        step1Cleared: false,
        cycleGateX: 664,
        cycleNavigated: false,
        clearedPatrolIds: [],
        clearedHazardIds: [],
        totalPatrols: 1,
        totalHazards: 0,
        exitBlockedByBreach: false,
        exitUnlocked: false,
        levelCompleted: false,
        completionSummary: null,
        exitPulse: 0,
        detected: false,
        detectionCount: 0,
        activeZoneLabel: "",
        activeThreats: [],
        alertLevel: "CLEAR",
        alertFlash: 0,
        collisionActive: false,
        atBoundary: false,
        obstacleContact: false,
        lastCollidedLabel: "",
        onWalkablePath: true
      };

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
      this.movingObstacles = [];
      this.detectionZones = [];
      this.hazards = [];
      this.securityCycle = null;
      this.predictor = new SecurityPredictor();
      this.staticLayerCanvas = typeof document !== "undefined" && typeof document.createElement === "function"
        ? document.createElement("canvas")
        : null;
      this.staticLayerDirty = true;
      this.scannerGradient = null;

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
      this.movingObstacles = (layout.movingObstacles || []).map((obs) => new MovingObstacle(obs));
      this.detectionZones = (layout.detectionZones || []).map(
        (zone) => new SecurityDetectionZone(zone)
      );
      this.hazards = (layout.hazards || []).map((hazard) => new DynamicHazard(hazard));
      this.securityCycle = new SecurityCycleSystem({
        cycleDuration: layout.cycleDuration || 6.0,
        secondaryCycleDuration: layout.secondaryCycleDuration || null,
        patrols: layout.patrols || []
      });
      this.state.secondaryCycleNumber = this.securityCycle.getSecondaryCycleNumber();
      this.state.secondaryCycleProgress = this.securityCycle.getSecondaryCycleProgress();
      this.state.predictionTargets = (
        layout.predictionTargets || this.securityCycle.units.map((u) => u.id)
      ).slice();
      this.state.totalPatrols = this.securityCycle.units.length;
      this.state.totalHazards = this.hazards.length;
      this.state.predictionIndex = 0;
      this.state.targetUnitId = this.state.predictionTargets[0] || "P-01";
      for (const zone of this.detectionZones) {
        zone.updateForCycle(0, 0);
      }
      for (const hazard of this.hazards) {
        hazard.updateForCycle(0, 0);
      }
      for (const mob of this.movingObstacles) {
        mob.updateForCycle(0, 0);
      }
      this.staticLayerDirty = true;
      this.resetPlayerToStart();
    }

    resetPlayerToStart() {
      const spawnX = this.startZone.x + (this.startZone.width - this.player.width) / 2;
      const spawnY = this.startZone.y + (this.startZone.height - this.player.height) / 2;
      this.player.reset(spawnX, spawnY);
      this.state.collisionActive = false;
      this.state.step1Cleared = false;
      this.state.cycleNavigated = false;
      this.state.clearedPatrolIds = [];
      this.state.clearedHazardIds = [];
      this.state.exitBlockedByBreach = false;
      this.state.exitUnlocked = false;
      this.state.levelCompleted = false;
      this.state.completionSummary = null;
      this.state.exitPulse = 0;
      this.state.atBoundary = false;
      this.state.obstacleContact = false;
      this.state.lastCollidedLabel = "";
      this.state.detected = false;
      this.state.activeZoneLabel = "";
      this.state.activeThreats = [];
      for (const obs of this.obstacles) {
        obs.contactFlash = 0;
      }
      for (const mob of this.movingObstacles) {
        mob.contactFlash = 0;
      }
      for (const zone of this.detectionZones) {
        zone.detectionPulse = 0;
      }
      for (const hazard of this.hazards) {
        hazard.hitFlash = 0;
      }
      if (this.securityCycle) {
        for (const unit of this.securityCycle.units) {
          unit.detectionFlash = 0;
        }
      }
    }

    restartShift({ forceRetryLevel = false } = {}) {
      this.state.shiftTime = 0;
      this.state.integrity = 100;
      this.state.alertFlash = 0;
      this.state.detectionCount = 0;
      this.state.alertLevel = "CLEAR";
      this.state.predictionLocked = false;
      this.state.predictionIndex = 0;
      this.state.predictionMistakes = 0;
      this.state.predictionCooldown = 0;
      this.state.targetUnitId = this.state.predictionTargets[0] || "P-01";
      this.state.predictionFeedback = "";
      this.state.predictionFeedbackTimer = 0;
      this.state.campaignCompleted = false;
      if (this.state.mode === "ALERT" && !forceRetryLevel) {
        this.restartCampaign();
        return;
      }
      this.state.score = this.state.levelStartScore;
      if (this.securityCycle) {
        this.securityCycle.reset();
        this.state.cycleNumber = this.securityCycle.getCycleNumber();
        this.state.cycleProgress = this.securityCycle.getCycleProgress();
        this.state.cyclePhase = this.securityCycle.getCyclePhase();
        this.state.secondaryCycleNumber = this.securityCycle.getSecondaryCycleNumber();
        this.state.secondaryCycleProgress = this.securityCycle.getSecondaryCycleProgress();
      }
      for (const zone of this.detectionZones) {
        zone.updateForCycle(0, 0);
      }
      for (const hazard of this.hazards) {
        hazard.updateForCycle(0, 0);
      }
      for (const mob of this.movingObstacles) {
        mob.updateForCycle(0, 0);
      }
      this.resetPlayerToStart();
      this.state.mode = "OBSERVE";
      this.syncHUD();
    }

    restartCampaign() {
      this.state.level = 1;
      this.state.score = 0;
      this.state.levelStartScore = 0;
      this.state.campaignCompleted = false;
      this.state.campaignStats = {
        levelsCleared: 0,
        totalTime: 0,
        totalDetections: 0
      };
      this.loadLevel(1);
      this.restartShift({ forceRetryLevel: true });
    }

    jumpToLevel(levelNumber) {
      if (!LEVEL_LAYOUTS[levelNumber]) return false;
      this.state.level = levelNumber;
      this.state.levelStartScore = this.state.score;
      this.state.campaignCompleted = false;
      this.loadLevel(levelNumber);
      this.restartShift({ forceRetryLevel: true });
      return true;
    }

    advanceToNextLevel() {
      const nextLevel = this.state.level + 1;
      if (!LEVEL_LAYOUTS[nextLevel]) {
        this.restartCampaign();
        return;
      }
      this.state.level = nextLevel;
      this.state.levelStartScore = this.state.score;
      this.state.campaignCompleted = false;
      this.state.shiftTime = 0;
      this.state.integrity = 100;
      this.state.alertFlash = 0;
      this.state.detectionCount = 0;
      this.state.alertLevel = "CLEAR";
      this.state.predictionLocked = false;
      this.state.predictionMistakes = 0;
      this.state.predictionCooldown = 0;
      this.state.predictionFeedback = "";
      this.state.predictionFeedbackTimer = 0;
      this.loadLevel(nextLevel);
      if (this.securityCycle) {
        this.securityCycle.reset();
        this.state.cycleNumber = this.securityCycle.getCycleNumber();
        this.state.cycleProgress = this.securityCycle.getCycleProgress();
        this.state.cyclePhase = this.securityCycle.getCyclePhase();
        this.state.secondaryCycleNumber = this.securityCycle.getSecondaryCycleNumber();
        this.state.secondaryCycleProgress = this.securityCycle.getSecondaryCycleProgress();
      }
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
      this.staticLayerDirty = true;
      this.scannerGradient = null;

      if (this.hudElements.viewportInfo) {
        this.hudElements.viewportInfo.textContent =
          `${targetWidth}×${targetHeight} (${this.displayScale.toFixed(2)}x | DPR ${this.dpr.toFixed(1)})`;
      }
    }

    rebuildStaticLayer() {
      if (!this.staticLayerCanvas) return;
      const bw = Math.round(this.width * this.dpr);
      const bh = Math.round(this.height * this.dpr);
      if (this.staticLayerCanvas.width !== bw || this.staticLayerCanvas.height !== bh) {
        this.staticLayerCanvas.width = bw;
        this.staticLayerCanvas.height = bh;
      }
      const sctx = this.staticLayerCanvas.getContext("2d", { alpha: false });
      if (!sctx) return;
      sctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      sctx.clearRect(0, 0, this.width, this.height);
      this.drawBackground(sctx);
      this.drawWalkablePaths(sctx);
      this.drawGrid(sctx);
      this.staticLayerDirty = false;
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
          } else if (this.state.mode === "COMPLETE") {
            if (LEVEL_LAYOUTS[this.state.level + 1]) {
              this.advanceToNextLevel();
            } else {
              this.restartShift();
            }
          } else if (this.state.mode === "ALERT") {
            this.restartShift();
          }
        } else if (["1", "2", "3", "4"].includes(key) && this.state.mode === "OBSERVE") {
          const btn = this.getPredictionButtons().find((item) => item.keyLabel === key);
          if (btn) {
            this.submitPrediction(btn.value);
          }
        } else if (key === "v") {
          this.state.predictionOverlay = !this.state.predictionOverlay;
        } else if (key === "p") {
          this.togglePause();
        } else if (key === "r") {
          this.restartShift({ forceRetryLevel: true });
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
          for (const btn of this.getPredictionButtons()) {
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
        } else if (this.state.mode === "COMPLETE") {
          if (LEVEL_LAYOUTS[this.state.level + 1]) {
            this.advanceToNextLevel();
          } else {
            this.restartShift();
          }
        } else if (this.state.mode === "ALERT") {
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

    getPredictionButtons() {
      const target = this.getTargetObservationUnit();
      if (target && target.pattern === "loop") {
        return [
          { x: 472, y: 486, width: 86, height: 26, keyLabel: "1", value: "DOWN" },
          { x: 564, y: 486, width: 86, height: 26, keyLabel: "2", value: "UP" },
          { x: 656, y: 486, width: 86, height: 26, keyLabel: "3", value: "LEFT" },
          { x: 748, y: 486, width: 86, height: 26, keyLabel: "4", value: "RIGHT" }
        ];
      }
      if (target && target.waypoints && target.waypoints.length >= 2) {
        const dx = Math.abs(target.waypoints[1].x - target.waypoints[0].x);
        const dy = Math.abs(target.waypoints[1].y - target.waypoints[0].y);
        if (dx > dy) {
          return [
            { x: 642, y: 486, width: 92, height: 26, keyLabel: "1", value: "RIGHT" },
            { x: 744, y: 486, width: 92, height: 26, keyLabel: "2", value: "LEFT" }
          ];
        }
      }
      return [
        { x: 642, y: 486, width: 92, height: 26, keyLabel: "1", value: "DOWN" },
        { x: 744, y: 486, width: 92, height: 26, keyLabel: "2", value: "UP" }
      ];
    }

    submitPrediction(predictedDirection) {
      if (this.state.mode !== "OBSERVE" || !this.securityCycle) return;
      if (this.state.predictionCooldown > 0) return;

      const targetUnit = this.getTargetObservationUnit();
      if (!targetUnit) {
        this.state.mode = "ACTIVE";
        this.syncHUD();
        return;
      }

      const expectedNext = targetUnit.getNextCycleDirection(this.securityCycle.elapsed);
      if (predictedDirection === expectedNext) {
        this.state.score += 50;
        const nextIndex = this.state.predictionIndex + 1;
        if (nextIndex < this.state.predictionTargets.length) {
          this.state.predictionIndex = nextIndex;
          this.state.targetUnitId = this.state.predictionTargets[nextIndex];
          this.state.predictionFeedback = `${targetUnit.id} SYNCED (+50) · NOW PREDICT ${this.state.targetUnitId}`;
          this.state.predictionFeedbackTone = "success";
          this.state.predictionFeedbackTimer = 2.0;
        } else {
          this.state.predictionLocked = true;
          this.state.predictionFeedback =
            this.state.predictionTargets.length >= 3
              ? "ALL PATTERNS SYNCED (+50)"
              : (this.state.predictionTargets.length > 1
                  ? "DUAL PATTERN SYNCED (+50)"
                  : "PATTERN SYNCED (+50)");
          this.state.predictionFeedbackTone = "success";
          this.state.predictionFeedbackTimer = 2.2;
          this.state.mode = "ACTIVE";
        }
      } else {
        this.state.predictionMistakes += 1;
        this.state.predictionCooldown = 0.9;
        this.state.predictionIndex = 0;
        this.state.targetUnitId = this.state.predictionTargets[0] || "P-01";
        this.state.predictionFeedback = `MISREAD ${targetUnit.id} — RE-OBSERVE CYCLE`;
        this.state.predictionFeedbackTone = "warning";
        this.state.predictionFeedbackTimer = 1.6;
      }
      this.syncHUD();
    }

    startShift() {
      this.state.mode = "OBSERVE";
      this.state.predictionLocked = false;
      this.state.predictionIndex = 0;
      this.state.predictionMistakes = 0;
      this.state.predictionCooldown = 0;
      this.state.targetUnitId = this.state.predictionTargets[0] || "P-01";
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

      if (this.state.predictionCooldown > 0) {
        this.state.predictionCooldown = Math.max(0, this.state.predictionCooldown - dt);
      }

      if (this.state.mode !== "ACTIVE" && this.state.mode !== "OBSERVE") {
        return;
      }

      const prevElapsed = this.securityCycle ? this.securityCycle.elapsed : 0;

      if (this.securityCycle) {
        this.securityCycle.update(dt);
        this.state.cycleNumber = this.securityCycle.getCycleNumber();
        this.state.cycleProgress = this.securityCycle.getCycleProgress();
        this.state.cyclePhase = this.securityCycle.getCyclePhase();
        this.state.secondaryCycleNumber = this.securityCycle.getSecondaryCycleNumber();
        this.state.secondaryCycleProgress = this.securityCycle.getSecondaryCycleProgress();
      }

      const cycleElapsed = this.securityCycle ? this.securityCycle.elapsed : 0;
      for (const zone of this.detectionZones) {
        zone.updateForCycle(this.state.cycleProgress, dt, cycleElapsed, this.state.cycleNumber);
      }

      for (const hazard of this.hazards) {
        hazard.updateForCycle(cycleElapsed, dt);
      }

      for (const mob of this.movingObstacles) {
        mob.updateForCycle(cycleElapsed, dt);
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

      const prevPlayerX = this.player.x;
      const prevPlayerY = this.player.y;
      const allObstacles = this.movingObstacles.length > 0
        ? [...this.obstacles, ...this.movingObstacles]
        : this.obstacles;

      const movingHitSet = new Set();
      if (this.movingObstacles.length > 0) {
        for (let pass = 0; pass < 2; pass++) {
          resolveStaticCollisions(this.player, this.movingObstacles, this.bounds, movingHitSet);
          resolveStaticCollisions(this.player, this.obstacles, this.bounds);
        }
        for (const mob of movingHitSet) {
          mob.triggerContact();
        }
      }

      this.handlePlayerInput();
      this.player.update(dt, this.bounds, allObstacles);

      const touchedAnyObstacle = this.player.touchingObstacle || movingHitSet.size > 0;
      this.state.atBoundary = this.player.touchingBoundary;
      this.state.obstacleContact = touchedAnyObstacle;
      this.state.onWalkablePath = this.isPlayerOnWalkablePath();

      if (this.player.collidedObstacles.length > 0) {
        for (const obs of this.player.collidedObstacles) {
          obs.triggerContact();
        }
        this.state.lastCollidedLabel = this.player.collidedObstacles[0].label || "OBSTACLE";
      } else if (movingHitSet.size > 0) {
        const firstMob = Array.from(movingHitSet)[0];
        this.state.lastCollidedLabel = firstMob.label || "MOVING BLOCK";
      } else {
        this.state.lastCollidedLabel = "";
      }

      this.evaluateThreatDetections(prevPlayerX, prevPlayerY, prevElapsed, cycleElapsed, allObstacles);

      this.updateLevelProgression();
      this.checkLevelCompletion();

      this.syncHUD();
    }

    /**
     * Sub-stepped simultaneous collision and sensor detection across detection zones,
     * dynamic hazards, and all security patrol targets using the unified cycle clock.
     */
    evaluateThreatDetections(prevPlayerX, prevPlayerY, prevElapsed, cycleElapsed, allObstacles = this.obstacles) {
      const playerMove = Math.hypot(this.player.x - prevPlayerX, this.player.y - prevPlayerY);
      const threatMove = Math.max(0, cycleElapsed - prevElapsed) * 180;
      const subSteps = clamp(Math.ceil(Math.max(playerMove, threatMove, 1) / 6), 1, 6);
      const cycleDuration = this.securityCycle ? this.securityCycle.cycleDuration : 6.0;

      const hitMap = new Map();

      for (let step = 1; step <= subSteps; step++) {
        const alpha = step / subSteps;
        const sampleTime = prevElapsed + (cycleElapsed - prevElapsed) * alpha;
        const sampleProgress = (sampleTime % cycleDuration) / cycleDuration;
        const playerBox = {
          x: prevPlayerX + (this.player.x - prevPlayerX) * alpha,
          y: prevPlayerY + (this.player.y - prevPlayerY) * alpha,
          width: this.player.width,
          height: this.player.height,
          active: this.player.active
        };

        const sampleCycleNum = Math.floor(sampleTime / cycleDuration) + 1;

        for (const zone of this.detectionZones) {
          if (zone.checkPlayerCollisionAtTime(playerBox, sampleTime, sampleProgress, sampleCycleNum, allObstacles)) {
            if (!hitMap.has(zone.id)) {
              hitMap.set(zone.id, { entity: zone, label: zone.label, id: zone.id });
            }
          }
        }

        for (const hazard of this.hazards) {
          if (hazard.checkPlayerCollisionAtTime(playerBox, sampleTime)) {
            if (!hitMap.has(hazard.id)) {
              hitMap.set(hazard.id, { entity: hazard, label: hazard.label, id: hazard.id });
            }
          }
        }

        if (this.securityCycle) {
          for (const unit of this.securityCycle.units) {
            const patrolHit = unit.checkPlayerCollisionAtTime(playerBox, sampleTime, allObstacles);
            if (patrolHit && !hitMap.has(unit.id)) {
              hitMap.set(unit.id, { entity: unit, label: patrolHit.label, id: unit.id });
            }
          }
        }
      }

      const activeHits = Array.from(hitMap.values());
      this.state.activeThreats = activeHits.map((h) => h.id);

      if (activeHits.length > 0) {
        this.state.detected = true;
        this.state.activeZoneLabel = activeHits.length > 1
          ? `${activeHits[0].label} +${activeHits.length - 1}`
          : activeHits[0].label;

        if (this.player.invulnerableTimer <= 0) {
          this.state.detectionCount += 1;
          this.state.integrity = Math.max(0, this.state.integrity - 25);
          this.state.alertFlash = 0.55;
          this.player.invulnerableTimer = 1.2;
          for (const hit of activeHits) {
            if (hit.entity && typeof hit.entity.triggerDetection === "function") {
              hit.entity.triggerDetection();
            }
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

    getPatrolClearanceX(unit) {
      if (!unit) return this.state.cycleGateX;
      const allPts = [
        ...(unit.waypoints || []),
        ...(unit.altWaypoints || [])
      ];
      const maxWaypointX = allPts.length > 0
        ? Math.max(...allPts.map((pt) => pt.x))
        : unit.x;
      return maxWaypointX + unit.width;
    }

    getHazardClearanceX(hazard) {
      if (!hazard) return this.state.cycleGateX;
      if (hazard.kind === "pulse_node") {
        return hazard.cx + hazard.maxRadius;
      }
      const maxWaypointX = hazard.waypoints && hazard.waypoints.length > 0
        ? Math.max(...hazard.waypoints.map((pt) => pt.x))
        : hazard.x;
      return maxWaypointX + hazard.width;
    }

    hasNavigatedSecurityCycle() {
      const step1Satisfied = !this.checkpointZone || this.state.step1Cleared;
      const patrolsSatisfied = !this.securityCycle ||
        this.state.clearedPatrolIds.length >= this.securityCycle.units.length;
      const hazardsSatisfied = this.state.clearedHazardIds.length >= this.hazards.length;
      const passedPatrolLine = this.player.x >= this.state.cycleGateX;
      const cleanStatus = !this.state.detected && this.player.invulnerableTimer <= 0;
      return (
        this.state.predictionLocked &&
        step1Satisfied &&
        patrolsSatisfied &&
        hazardsSatisfied &&
        passedPatrolLine &&
        cleanStatus &&
        !this.state.exitBlockedByBreach
      );
    }

    updateLevelProgression() {
      const cleanStatus = !this.state.detected && this.player.invulnerableTimer <= 0;
      const insideExit = this.isPlayerInsideZone(this.exitZone);

      if (!insideExit && cleanStatus) {
        this.state.exitBlockedByBreach = false;
      } else if (insideExit && !this.state.exitUnlocked && !cleanStatus) {
        this.state.exitBlockedByBreach = true;
      }

      if (
        this.checkpointZone &&
        !this.state.step1Cleared &&
        cleanStatus &&
        this.player.collidesWith(this.checkpointZone)
      ) {
        this.state.step1Cleared = true;
        this.state.score += 25;
        this.state.predictionFeedback = "STEP 1 COMPLETE (+25)";
        this.state.predictionFeedbackTone = "success";
        this.state.predictionFeedbackTimer = 1.6;
      }

      if (cleanStatus && (!this.checkpointZone || this.state.step1Cleared || this.player.x < (this.checkpointZone ? this.checkpointZone.x : Infinity))) {
        if (this.securityCycle) {
          for (const unit of this.securityCycle.units) {
            if (!this.state.clearedPatrolIds.includes(unit.id) && this.player.x >= this.getPatrolClearanceX(unit)) {
              this.state.clearedPatrolIds.push(unit.id);
            }
          }
        }
        for (const hazard of this.hazards) {
          if (!this.state.clearedHazardIds.includes(hazard.id) && this.player.x >= this.getHazardClearanceX(hazard)) {
            this.state.clearedHazardIds.push(hazard.id);
          }
        }
      }

      if (!this.state.cycleNavigated && this.hasNavigatedSecurityCycle()) {
        this.state.cycleNavigated = true;
        this.state.exitUnlocked = true;
        this.state.score += 25;
        this.state.predictionFeedback = this.hazards.length > 0
          ? "TARGETS & HAZARDS EVADED · EXIT OPEN (+25)"
          : "SECURITY CYCLE CLEARED · EXIT OPEN (+25)";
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

      if (this.state.exitBlockedByBreach) {
        if (this.state.predictionFeedbackTimer <= 0) {
          this.state.predictionFeedback = "STEP CLEAR OF EXIT TO CONFIRM EVASION";
          this.state.predictionFeedbackTone = "warning";
          this.state.predictionFeedbackTimer = 1.4;
        }
        return false;
      }

      if (!this.state.exitUnlocked) {
        if (this.state.predictionFeedbackTimer <= 0) {
          this.state.predictionFeedback = this.hazards.length > 0
            ? "EVADE ALL TARGETS & HAZARDS BEFORE EXIT"
            : "CLEAR SECURITY CYCLE BEFORE EXTRACTION";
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

      const baseBonus = 100 * this.state.level;
      const stealthClear = this.state.detectionCount === 0;
      const stealthBonus = stealthClear ? 50 : 0;
      const accuracyBonus = this.state.predictionMistakes === 0 ? 50 : 0;
      const integrityBonus = Math.round(this.state.integrity * 0.5);
      this.state.score += baseBonus + stealthBonus + accuracyBonus + integrityBonus;

      this.state.campaignStats.levelsCleared = Math.max(
        this.state.campaignStats.levelsCleared,
        this.state.level
      );
      this.state.campaignStats.totalTime += this.state.shiftTime;
      this.state.campaignStats.totalDetections += this.state.detectionCount;
      this.state.campaignCompleted = this.state.level >= this.state.maxLevels;

      this.state.completionSummary = {
        level: this.state.level,
        time: this.state.shiftTime,
        cyclesUsed: this.state.cycleNumber,
        integrity: this.state.integrity,
        detections: this.state.detectionCount,
        patrolsCleared: this.state.clearedPatrolIds.length,
        totalPatrols: this.securityCycle ? this.securityCycle.units.length : 0,
        hazardsCleared: this.state.clearedHazardIds.length,
        totalHazards: this.hazards.length,
        campaignCompleted: this.state.campaignCompleted,
        campaignTotalTime: this.state.campaignStats.totalTime,
        campaignTotalDetections: this.state.campaignStats.totalDetections,
        stealthClear,
        baseBonus,
        stealthBonus,
        accuracyBonus,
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

      if (!this.scannerGradient) {
        this.scannerGradient = ctx.createLinearGradient(0, 0, 0, 24);
        this.scannerGradient.addColorStop(0, "rgba(56, 189, 248, 0)");
        this.scannerGradient.addColorStop(1, "rgba(56, 189, 248, 0.08)");
      }
      ctx.translate(0, this.scanOffset - 22);
      ctx.fillStyle = this.scannerGradient;
      ctx.fillRect(this.bounds.left, 0, this.bounds.width, 24);
      ctx.restore();
    }

    drawCanvasHUD(ctx) {
      ctx.save();
      ctx.fillStyle = "rgba(148, 163, 184, 0.88)";
      ctx.font = "600 12px Consolas, monospace";
      ctx.textAlign = "left";
      const subLabel = this.state.secondaryCycleNumber
        ? ` · S${String(this.state.secondaryCycleNumber).padStart(2, "0")}`
        : "";
      ctx.fillText(
        `${this.currentLayoutName} // C${String(this.state.cycleNumber).padStart(2, "0")} [${this.state.cyclePhase}]${subLabel}`,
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
      const totalTargets = Math.max(1, this.state.predictionTargets.length);
      const stepNum = Math.min(this.state.predictionIndex + 1, totalTargets);
      const buttons = this.getPredictionButtons();
      const lookaheadSec = target
        ? (target.pattern === "loop" ? target.period * 0.25 : target.period * 0.5).toFixed(1)
        : "2.5";

      ctx.save();
      ctx.fillStyle = "rgba(7, 11, 20, 0.94)";
      ctx.strokeStyle = this.state.predictionCooldown > 0 ? "#fbbf24" : "#38bdf8";
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, 110, 483, 740, 32, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.font = "700 11.5px Consolas, monospace";
      if (this.state.predictionFeedbackTimer > 0 && this.state.predictionFeedback) {
        ctx.fillStyle =
          this.state.predictionFeedbackTone === "warning" ? "#fbbf24" : "#34d399";
        ctx.fillText(this.state.predictionFeedback, 124, 503);
      } else {
        ctx.fillStyle = "#e2e8f0";
        const targetLabel = target ? target.id : "P-01";
        ctx.fillText(
          `TARGET ${stepNum}/${totalTargets} · ${targetLabel} [${currentDir}] · NEXT (+${lookaheadSec}s):`,
          124,
          503
        );
      }

      for (const btn of buttons) {
        const disabled = this.state.predictionCooldown > 0;
        ctx.fillStyle = disabled ? "rgba(30, 41, 59, 0.75)" : "rgba(14, 22, 40, 0.95)";
        ctx.strokeStyle = disabled ? "rgba(148, 163, 184, 0.4)" : "rgba(56, 189, 248, 0.7)";
        ctx.lineWidth = 1.5;
        drawRoundedRect(ctx, btn.x, btn.y, btn.width, btn.height, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = disabled ? "#94a3b8" : "#7dd3fc";
        ctx.font = "700 11.5px Consolas, monospace";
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
      const cardW = 560;
      const cardH = 256;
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

      const isFinalVictory = Boolean(summary && summary.campaignCompleted);
      ctx.fillStyle = "#34d399";
      ctx.font = "700 11px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        isFinalVictory
          ? "ALL 4 SECTORS CLEARED // FINAL EXTRACTION CONFIRMED"
          : (summary && summary.stealthClear
              ? "EXTRACTION CONFIRMED // GHOST CLEAR"
              : "EXTRACTION CONFIRMED // SECURITY CYCLE CLEARED"),
        cx,
        cardY + 28
      );

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "700 30px 'Segoe UI', sans-serif";
      ctx.fillText(
        isFinalVictory ? "SECURITY SHIFT COMPLETE" : `LEVEL ${this.state.level} COMPLETE`,
        cx,
        cardY + 64
      );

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

        ctx.fillStyle = "#7dd3fc";
        ctx.font = "600 11px Consolas, monospace";
        ctx.fillText(
          `TARGETS EVADED: ${summary.patrolsCleared}/${summary.totalPatrols} · HAZARDS CLEARED: ${summary.hazardsCleared}/${summary.totalHazards} · BREACHES: ${summary.detections}`,
          cx,
          cardY + 170
        );

        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 11px Consolas, monospace";
        ctx.fillText(
          `BONUSES: EXIT +${summary.baseBonus} · INTEGRITY +${summary.integrityBonus} · STEALTH +${summary.stealthBonus} · SYNC +${summary.accuracyBonus}`,
          cx,
          cardY + 190
        );
      }

      const hasNextLevel = Boolean(LEVEL_LAYOUTS[this.state.level + 1]);
      ctx.fillStyle = "#34d399";
      ctx.font = "700 13px Consolas, monospace";
      ctx.fillText(
        hasNextLevel
          ? `PRESS SPACE OR CLICK FOR LEVEL ${this.state.level + 1} · [R] REPLAY`
          : `PRESS SPACE OR CLICK FOR NEW SHIFT (L1) · [R] REPLAY L${this.state.level}`,
        cx,
        cardY + 226
      );
      ctx.restore();
    }

    render() {
      const ctx = this.ctx;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      if (this.staticLayerCanvas) {
        if (this.staticLayerDirty) {
          this.rebuildStaticLayer();
        }
        ctx.drawImage(this.staticLayerCanvas, 0, 0, this.width, this.height);
      } else {
        ctx.clearRect(0, 0, this.width, this.height);
        this.drawBackground(ctx);
        this.drawWalkablePaths(ctx);
        this.drawGrid(ctx);
      }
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

      for (const hazard of this.hazards) {
        hazard.drawTrack(ctx);
      }

      for (const mob of this.movingObstacles) {
        mob.drawTrack(ctx);
      }

      if (this.securityCycle) {
        this.securityCycle.drawTracks(ctx);
      }

      for (const obstacle of this.obstacles) {
        obstacle.draw(ctx);
      }

      for (const mob of this.movingObstacles) {
        mob.draw(ctx);
      }

      for (const hazard of this.hazards) {
        hazard.draw(ctx);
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
        this.predictor.drawHazards(ctx, this.hazards, this.securityCycle.elapsed);
        this.predictor.drawMovingObstacles(ctx, this.movingObstacles, this.securityCycle.elapsed);
        this.predictor.drawDetectionZones(ctx, this.detectionZones, this.securityCycle.elapsed);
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
        this.drawOverlay(
          ctx,
          "SHIFT COMPROMISED",
          `PRESS SPACE FOR NEW SHIFT (L1) · [R] RETRY LEVEL ${this.state.level}`
        );
      }
    }

    loop = (timestamp) => {
      if (!this.lastTimestamp) {
        this.lastTimestamp = timestamp;
      }
      const rawDt = (timestamp - this.lastTimestamp) / 1000;
      const dt = Math.max(0, Math.min(rawDt, GAME_CONFIG.maxDeltaSeconds));
      this.lastTimestamp = timestamp;

      if (dt > 0) {
        this.update(dt);
      }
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
    MovingObstacle,
    Player,
    SecurityPatrol,
    SecurityCycleSystem,
    SecurityPredictor,
    SecurityDetectionZone,
    DynamicHazard,
    HUDController,
    checkSpriteCollision,
    segmentIntersectsRect,
    hasLineOfSight,
    hasRadarLineOfSight,
    getCollisionOverlap,
    resolveStaticCollisions,
    SecurityShiftGame
  };

  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) return;
    const game = new SecurityShiftGame(canvas);
    window.__securityShiftGame = game;
    game.start();
  });
})();
