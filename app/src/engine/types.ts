export type GamePhase =
  | "starting"
  | "casting"
  | "diving"
  | "fishing"
  | "biting"
  | "reeling"
  | "results";

export interface CreatureType {
  id: string;
  name: string;
  rarity: "common" | "uncommon" | "rare";
  size: number;
  color: string;
}

export interface ActiveCreature {
  id: number;
  typeIndex: number;
  worldX: number;
  worldY: number;
  speed: number;
  direction: 1 | -1;
  width: number;
  height: number;
  biteProbability: number;
  reactionWindow: number;
  inProximity: boolean;
  biteCooldown: number;
}

export interface CaughtCreature {
  typeIndex: number;
}

export interface InventoryEntry {
  typeId: string;
  name: string;
  color: string;
  size: number;
  count: number;
}

export interface GameState {
  phase: GamePhase;
  phaseTime: number;

  cameraY: number;
  startingCameraY: number;
  fishingCameraY: number;

  hookX: number;
  hookY: number;
  hookVy: number;
  hookDriftDirection: number;
  hookDriftTimer: number;

  creatures: ActiveCreature[];
  nextCreatureId: number;
  spawnTimer: number;

  bitingCreatureId: number | null;
  biteTimeRemaining: number;
  biteWindowTotal: number;
  biteButtonX: number;
  biteButtonY: number;

  currentCatch: CaughtCreature[];

  reelingHookScreenX: number;
  reelingSpeedMultiplier: number;

  isPressed: boolean;
  pointerX: number;

  sw: number;
  sh: number;

  rodX: number;
  rodY: number;
}
