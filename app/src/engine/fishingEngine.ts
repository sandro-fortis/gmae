import { gameConfig } from "../../../scripts/gameConfig";
import type { GameState, ActiveCreature, CreatureType, CaughtCreature } from "./types";

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function randomInRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

const RARITY_WEIGHTS: Record<string, number> = {
  common: 3,
  uncommon: 2,
  rare: 1,
};

export function createGameState(sw: number, sh: number): GameState {
  const startingCameraY = -sh * 0.85;
  return {
    phase: "starting",
    phaseTime: 0,
    cameraY: startingCameraY,
    startingCameraY,
    fishingCameraY: startingCameraY + gameConfig.divingDepth * sh,
    hookX: sw * 0.15,
    hookY: 0,
    hookVy: 0,
    hookDriftDirection: 1,
    hookDriftTimer: 2 + Math.random() * 3,
    creatures: [],
    nextCreatureId: 0,
    spawnTimer: 0,
    bitingCreatureId: null,
    biteTimeRemaining: 0,
    biteWindowTotal: 0,
    biteButtonX: 0.5,
    biteButtonY: 0.5,
    currentCatch: [],
    reelingHookScreenX: sw / 2,
    reelingSpeedMultiplier: 1,
    isPressed: false,
    pointerX: sw / 2,
    sw,
    sh,
    rodX: sw * 0.16,
    rodY: -sw * 0.02,
  };
}

export function resizeState(state: GameState, sw: number, sh: number) {
  const xRatio = sw / state.sw;
  const yRatio = sh / state.sh;
  state.sw = sw;
  state.sh = sh;
  state.startingCameraY = -sh * 0.85;
  state.fishingCameraY = state.startingCameraY + gameConfig.divingDepth * sh;
  state.hookX *= xRatio;
  state.hookY *= yRatio;
  state.rodX = sw * 0.15;
  state.rodY = -sh * 0.08;
  state.reelingHookScreenX = sw / 2;
}

export function startCasting(state: GameState) {
  if (state.phase !== "starting") return;
  state.phase = "casting";
  state.phaseTime = 0;
  state.currentCatch = [];
  state.creatures = [];
  state.reelingSpeedMultiplier = 1;
}

export function handlePointerDown(state: GameState, x: number) {
  state.isPressed = true;
  state.pointerX = x;

  if (state.phase === "biting" && state.bitingCreatureId !== null) {
    const creature = state.creatures.find(
      (c) => c.id === state.bitingCreatureId
    );
    if (creature) {
      state.currentCatch.push({ typeIndex: creature.typeIndex });
      state.creatures = state.creatures.filter(
        (c) => c.id !== state.bitingCreatureId
      );
    }
    state.bitingCreatureId = null;
    state.phase = "reeling";
    state.phaseTime = 0;
    state.reelingHookScreenX = state.hookX;
    spawnReelingCreatures(state);
  }
}

export function handlePointerUp(state: GameState) {
  state.isPressed = false;
}

export function handlePointerMove(state: GameState, x: number) {
  state.pointerX = x;
  if (state.phase === "reeling" && state.isPressed) {
    state.reelingHookScreenX = Math.max(0, Math.min(state.sw, x));
  }
}

export function handleResultsDone(state: GameState): CaughtCreature[] {
  const caught = [...state.currentCatch];
  state.phase = "starting";
  state.phaseTime = 0;
  state.cameraY = state.startingCameraY;
  state.hookX = state.rodX;
  state.hookY = state.rodY;
  state.hookVy = 0;
  state.creatures = [];
  state.currentCatch = [];
  return caught;
}

export function updateGame(
  state: GameState,
  dt: number,
  creatureTypes: CreatureType[]
) {
  state.phaseTime += dt;

  switch (state.phase) {
    case "starting":
      break;
    case "casting":
      updateCasting(state);
      break;
    case "diving":
      updateDiving(state);
      break;
    case "fishing":
      updateFishing(state, dt, creatureTypes);
      break;
    case "biting":
      updateBiting(state, dt);
      break;
    case "reeling":
      updateReeling(state, dt, creatureTypes);
      break;
    case "results":
      break;
  }
}

function updateCasting(state: GameState) {
  const t = Math.min(1, state.phaseTime / gameConfig.castAnimationDuration);

  const startX = state.rodX;
  const endX = state.sw * 0.5;
  const startY = state.rodY;
  const endY = 0;
  const peakY = startY - state.sh * 0.35;

  // Quadratic bezier: start -> peak (top of arc) -> end (water surface)
  const oneMinusT = 1 - t;
  state.hookX = oneMinusT * oneMinusT * startX + 2 * oneMinusT * t * ((startX + endX) / 2) + t * t * endX;
  state.hookY = oneMinusT * oneMinusT * startY + 2 * oneMinusT * t * peakY + t * t * endY;

  if (t >= 1) {
    state.phase = "diving";
    state.phaseTime = 0;
    state.hookX = endX;
    state.hookY = 0;
  }
}

function updateDiving(state: GameState) {
  const progress = Math.min(1, state.phaseTime / gameConfig.divingDuration);
  const eased = easeInOut(progress);
  state.cameraY = lerp(state.startingCameraY, state.fishingCameraY, eased);

  // Smoothly move hook from waterline (85% screen) to center (50% screen)
  const hookScreenY = lerp(state.sh * 0.85, state.sh * 0.5, eased);
  state.hookY = state.cameraY + hookScreenY;
  state.hookX = state.sw / 2;

  if (progress >= 1) {
    state.phase = "fishing";
    state.phaseTime = 0;
    state.spawnTimer = 0;
    state.hookDriftDirection = Math.random() < 0.5 ? 1 : -1;
    state.hookDriftTimer = 2 + Math.random() * 3;
  }
}

function updateFishing(
  state: GameState,
  dt: number,
  creatureTypes: CreatureType[]
) {
  updateSinker(state, dt);
  updateCreaturePositions(state, dt);
  manageCreatureSpawning(state, dt, creatureTypes);

  if (state.bitingCreatureId === null) {
    checkBiteProximity(state);
  }
}

function updateSinker(state: GameState, dt: number) {
  const { sh, sw } = state;
  const cfg = gameConfig;

  const targetVy = state.isPressed
    ? -cfg.sinkerRiseSpeed * sh
    : cfg.sinkerSinkSpeed * sh;

  const damping = 1 - Math.pow(1 - cfg.sinkerDamping, dt * 60);
  state.hookVy += (targetVy - state.hookVy) * damping;
  state.hookY += state.hookVy * dt;

  const minY =
    state.fishingCameraY + (cfg.creatureSpawnHeightMinPct / 100) * sh;
  const maxY =
    state.fishingCameraY + (cfg.creatureSpawnHeightMaxPct / 100) * sh;
  state.hookY = Math.max(minY, Math.min(maxY, state.hookY));

  state.hookDriftTimer -= dt;
  if (state.hookDriftTimer <= 0) {
    state.hookDriftDirection *= -1;
    state.hookDriftTimer = 2 + Math.random() * 3;
  }

  state.hookX += state.hookDriftDirection * cfg.sinkerHorizontalDriftSpeed * sw * dt;

  const centerX = sw / 2;
  const range = (cfg.sinkerHorizontalRangePct / 100) * sw;
  if (state.hookX > centerX + range) {
    state.hookX = centerX + range;
    state.hookDriftDirection = -1;
  } else if (state.hookX < centerX - range) {
    state.hookX = centerX - range;
    state.hookDriftDirection = 1;
  }
}

function updateCreaturePositions(state: GameState, dt: number) {
  for (let i = state.creatures.length - 1; i >= 0; i--) {
    const c = state.creatures[i];
    c.worldX += c.speed * c.direction * dt;
    if (c.biteCooldown > 0) c.biteCooldown -= dt;

    const offLeft = c.direction === -1 && c.worldX < -c.width;
    const offRight = c.direction === 1 && c.worldX > state.sw + c.width;
    if (offLeft || offRight) {
      state.creatures.splice(i, 1);
    }
  }
}

function manageCreatureSpawning(
  state: GameState,
  dt: number,
  creatureTypes: CreatureType[]
) {
  if (creatureTypes.length === 0) return;
  const cfg = gameConfig;

  while (state.creatures.length < cfg.creatureCountMin) {
    spawnFishingCreature(state, creatureTypes);
  }

  if (state.creatures.length < cfg.creatureCountMax) {
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnFishingCreature(state, creatureTypes);
      state.spawnTimer = 0.5 + Math.random() * 1.5;
    }
  }
}

function pickCreatureType(types: CreatureType[]): number {
  const totalWeight = types.reduce(
    (sum, t) => sum + (RARITY_WEIGHTS[t.rarity] ?? 1),
    0
  );
  let roll = Math.random() * totalWeight;
  for (let i = 0; i < types.length; i++) {
    roll -= RARITY_WEIGHTS[types[i].rarity] ?? 1;
    if (roll <= 0) return i;
  }
  return 0;
}

function spawnFishingCreature(
  state: GameState,
  creatureTypes: CreatureType[]
) {
  const cfg = gameConfig;
  const { sw, sh } = state;
  const typeIndex = pickCreatureType(creatureTypes);
  const ct = creatureTypes[typeIndex];

  const baseSize = (cfg.creatureBaseSizePct / 100) * sw;
  const clampedSize = Math.max(cfg.creatureSizeMin, Math.min(cfg.creatureSizeMax, ct.size));
  const creatureSize = baseSize * clampedSize;
  const direction: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
  const speed = randomInRange(cfg.creatureSwimSpeedMin, cfg.creatureSwimSpeedMax) * sw;

  const minY = state.fishingCameraY + (cfg.creatureSpawnHeightMinPct / 100) * sh;
  const maxY = state.fishingCameraY + (cfg.creatureSpawnHeightMaxPct / 100) * sh;
  const worldY = randomInRange(minY, maxY - creatureSize);
  const worldX = direction === 1 ? -creatureSize : sw + creatureSize;

  state.creatures.push({
    id: state.nextCreatureId++,
    typeIndex,
    worldX,
    worldY,
    speed,
    direction,
    width: creatureSize,
    height: creatureSize,
    biteProbability: randomInRange(
      cfg.biteProbabilityMinPct / 100,
      cfg.biteProbabilityMaxPct / 100
    ),
    reactionWindow: randomInRange(cfg.reactionWindowMin, cfg.reactionWindowMax),
    inProximity: false,
    biteCooldown: 0,
  });
}

function checkBiteProximity(state: GameState) {
  const biteDistPx = (gameConfig.biteDistancePct / 100) * state.sw;

  for (const creature of state.creatures) {
    if (creature.biteCooldown > 0) continue;

    const cx = creature.worldX + creature.width / 2;
    const cy = creature.worldY + creature.height / 2;
    const dx = cx - state.hookX;
    const dy = cy - state.hookY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < biteDistPx) {
      if (!creature.inProximity) {
        creature.inProximity = true;
        if (Math.random() < creature.biteProbability) {
          state.phase = "biting";
          state.phaseTime = 0;
          state.bitingCreatureId = creature.id;
          state.biteTimeRemaining = creature.reactionWindow;
          state.biteWindowTotal = creature.reactionWindow;
          state.biteButtonX = randomInRange(0.25, 0.75);
          state.biteButtonY = randomInRange(0.25, 0.75);
          return;
        }
      }
    } else {
      creature.inProximity = false;
    }
  }
}

function updateBiting(state: GameState, dt: number) {
  state.biteTimeRemaining -= dt;
  if (state.biteTimeRemaining <= 0) {
    const creature = state.creatures.find(
      (c) => c.id === state.bitingCreatureId
    );
    if (creature) {
      creature.inProximity = false;
      creature.biteCooldown = 3;
    }
    state.bitingCreatureId = null;
    state.phase = "fishing";
    state.phaseTime = 0;
  }
}

function spawnReelingCreatures(state: GameState) {
  const cfg = gameConfig;
  const { sw, sh } = state;
  const topY = state.fishingCameraY;
  const bottomY = topY + sh;
  const totalDepth = cfg.reelingDepth * sh;

  for (let i = 0; i < cfg.reelingCreatureCount; i++) {
    const worldY = randomInRange(topY - totalDepth, topY);
    const direction: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
    const speed =
      randomInRange(cfg.creatureSwimSpeedMin, cfg.creatureSwimSpeedMax) * sw;

    const typeIndex = pickCreatureType([] as CreatureType[]);
    const baseSize = (cfg.creatureBaseSizePct / 100) * sw;
    const creatureSize = baseSize;

    const worldX = randomInRange(0, sw - creatureSize);

    state.creatures.push({
      id: state.nextCreatureId++,
      typeIndex: i % 6,
      worldX,
      worldY,
      speed,
      direction,
      width: creatureSize,
      height: creatureSize,
      biteProbability: 0,
      reactionWindow: 0,
      inProximity: false,
      biteCooldown: 0,
    });
  }
}

export function spawnReelingCreaturesWithTypes(
  state: GameState,
  creatureTypes: CreatureType[]
) {
  state.creatures = [];
  const cfg = gameConfig;
  const { sw, sh } = state;
  const totalDepth = cfg.reelingDepth * sh;
  const surfaceY = 0;

  for (let i = 0; i < cfg.reelingCreatureCount; i++) {
    const typeIndex = pickCreatureType(creatureTypes);
    const ct = creatureTypes[typeIndex];
    const baseSize = (cfg.creatureBaseSizePct / 100) * sw;
    const clampedSize = Math.max(cfg.creatureSizeMin, Math.min(cfg.creatureSizeMax, ct.size));
    const creatureSize = baseSize * clampedSize;

    const worldY = randomInRange(surfaceY, state.hookY - creatureSize);
    const direction: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
    const speed =
      randomInRange(cfg.creatureSwimSpeedMin, cfg.creatureSwimSpeedMax) * sw;
    const worldX = randomInRange(creatureSize, sw - creatureSize);

    state.creatures.push({
      id: state.nextCreatureId++,
      typeIndex,
      worldX,
      worldY,
      speed,
      direction,
      width: creatureSize,
      height: creatureSize,
      biteProbability: 0,
      reactionWindow: 0,
      inProximity: false,
      biteCooldown: 0,
    });
  }
}

function updateReeling(
  state: GameState,
  dt: number,
  _creatureTypes: CreatureType[]
) {
  const cfg = gameConfig;
  const { sh } = state;

  const totalDuration = cfg.reelingDuration / state.reelingSpeedMultiplier;
  const progress = Math.min(1, state.phaseTime / totalDuration);
  const eased = easeInOut(progress);

  state.cameraY = lerp(state.fishingCameraY, state.startingCameraY, eased);
  state.hookX = state.reelingHookScreenX;
  state.hookY = state.cameraY + sh * 0.5;

  for (const c of state.creatures) {
    c.worldX += c.speed * c.direction * dt;
    if (c.worldX < -c.width) c.worldX = state.sw + c.width;
    if (c.worldX > state.sw + c.width) c.worldX = -c.width;
  }

  const hookCenterX = state.hookX;
  const hookCenterY = state.hookY;
  for (let i = state.creatures.length - 1; i >= 0; i--) {
    const c = state.creatures[i];
    const cx = c.worldX + c.width / 2;
    const cy = c.worldY + c.height / 2;
    const dx = cx - hookCenterX;
    const dy = cy - hookCenterY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < c.width / 2 + 10) {
      if (state.currentCatch.length < cfg.maxCatchCount) {
        state.currentCatch.push({ typeIndex: c.typeIndex });
        state.creatures.splice(i, 1);

        if (state.currentCatch.length >= cfg.maxCatchCount) {
          const remainingProgress = 1 - progress;
          const remainingTime = remainingProgress * totalDuration;
          if (remainingTime > cfg.maxCatchSpeedUpDuration) {
            state.reelingSpeedMultiplier =
              remainingTime / cfg.maxCatchSpeedUpDuration;
            state.phaseTime =
              state.phaseTime * state.reelingSpeedMultiplier;
          }
        }
      }
    }
  }

  if (progress >= 1) {
    state.phase = "results";
    state.phaseTime = 0;
    state.creatures = [];
    state.cameraY = state.startingCameraY;
  }
}
