import { useState, useEffect, useRef, useReducer, useCallback } from "react";
import { gameConfig } from "../../../scripts/gameConfig";
import { loadCsv } from "../data/loadData";
import {
  createGameState,
  resizeState,
  updateGame,
  startCasting,
  handlePointerDown,
  handlePointerUp,
  handlePointerMove,
  handleResultsDone,
  spawnReelingCreaturesWithTypes,
} from "../engine/fishingEngine";
import type {
  GameState,
  CreatureType,
  InventoryEntry,
  CaughtCreature,
} from "../engine/types";
import CreatureShape from "./CreatureShape";
import Inventory from "./Inventory";

const INVENTORY_KEY = "fishing_inventory";

function loadInventory(): InventoryEntry[] {
  try {
    const raw = localStorage.getItem(INVENTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveInventory(inv: InventoryEntry[]) {
  localStorage.setItem(INVENTORY_KEY, JSON.stringify(inv));
}

function addToInventory(
  inv: InventoryEntry[],
  caught: CaughtCreature[],
  types: CreatureType[]
): InventoryEntry[] {
  const next = [...inv];
  for (const c of caught) {
    const ct = types[c.typeIndex];
    if (!ct) continue;
    const existing = next.find((e) => e.typeId === ct.id);
    if (existing) {
      existing.count++;
    } else {
      next.push({
        typeId: ct.id,
        name: ct.name,
        color: ct.color,
        size: ct.size,
        count: 1,
      });
    }
  }
  return next;
}

export default function FishingGame() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<GameState | null>(null);
  const typesRef = useRef<CreatureType[]>([]);
  const [, forceRender] = useReducer((x: number) => x + 1, 0);
  const [inventory, setInventory] = useState<InventoryEntry[]>(loadInventory);
  const [showInventory, setShowInventory] = useState(false);
  const [typesLoaded, setTypesLoaded] = useState(false);

  useEffect(() => {
    loadCsv("creatures.csv", ["id", "name", "rarity", "size", "color"]).then(
      (rows) => {
        typesRef.current = rows.map((r) => ({
          id: r.id,
          name: r.name,
          rarity: r.rarity as "common" | "uncommon" | "rare",
          size: parseFloat(r.size) || 1,
          color: r.color,
        }));
        setTypesLoaded(true);
      }
    );
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !typesLoaded) return;
    const rect = el.getBoundingClientRect();
    gameRef.current = createGameState(rect.width, rect.height);

    let lastTime = performance.now();
    let rafId = 0;

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (gameRef.current) {
        updateGame(gameRef.current, dt, typesRef.current);
        forceRender();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    const onResize = () => {
      if (!gameRef.current || !el) return;
      const r = el.getBoundingClientRect();
      resizeState(gameRef.current, r.width, r.height);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, [typesLoaded]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (!gameRef.current) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;

    const state = gameRef.current;
    if (state.phase === "starting") {
      startCasting(state);
      return;
    }
    if (state.phase === "biting") {
      return;
    }
    handlePointerDown(state, x);
  }, []);

  const onPointerUp = useCallback(() => {
    if (gameRef.current) handlePointerUp(gameRef.current);
  }, []);

  const onPointerMoveHandler = useCallback((e: React.PointerEvent) => {
    if (!gameRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    handlePointerMove(gameRef.current, e.clientX - rect.left);
  }, []);

  const onResultsDone = useCallback(() => {
    if (!gameRef.current) return;
    const caught = handleResultsDone(gameRef.current);
    const newInv = addToInventory(inventory, caught, typesRef.current);
    setInventory(newInv);
    saveInventory(newInv);
  }, [inventory]);

  const state = gameRef.current;
  if (!state) {
    return (
      <div
        ref={containerRef}
        className="game-screen flex items-center justify-center"
      >
        <p className="ink-soft">Loading...</p>
      </div>
    );
  }

  const { sw, sh, cameraY, phase } = state;
  const types = typesRef.current;

  const hookScreenX = state.hookX;
  const hookScreenY = state.hookY - cameraY;
  const rodScreenX = state.rodX;
  const rodScreenY = state.rodY - cameraY;

  return (
    <div
      ref={containerRef}
      className="game-screen"
      style={{ touchAction: "none", cursor: "pointer", overflow: "hidden" }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerMove={onPointerMoveHandler}
    >
      {/* World container — translated by camera */}
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: sh * 6,
          top: 0,
          left: 0,
          transform: `translateY(${-cameraY}px)`,
          willChange: "transform",
        }}
      >
        {/* Sky */}
        <div
          style={{
            position: "absolute",
            left: 0,
            width: "100%",
            top: -sh * 4,
            height: sh * 4,
            background: "linear-gradient(180deg, #FFD700 0%, #FFF44F 100%)",
          }}
        />

        {/* Sun */}
        <div
          style={{
            position: "absolute",
            right: sw * 0.12,
            top: -sh * 0.7,
            width: sw * 0.18,
            height: sw * 0.18,
            borderRadius: "50%",
            background: "radial-gradient(circle, #FFA500 30%, #FFD700 100%)",
          }}
        />

        {/* Water surface line */}
        <div
          style={{
            position: "absolute",
            left: 0,
            width: "100%",
            top: -4,
            height: 8,
            background: "#1E90FF",
            zIndex: 2,
          }}
        />

        {/* Underwater */}
        <div
          style={{
            position: "absolute",
            left: 0,
            width: "100%",
            top: 0,
            height: sh * 5,
            background:
              "linear-gradient(180deg, #1E90FF 0%, #104E8B 30%, #0A2A4A 100%)",
          }}
        />

        {/* Boat + Fisherman */}
        {(() => {
          const boatW = sw * 0.22;
          const boatH = boatW * 0.28;
          const manW = boatW * 0.5;
          const manH = manW * 0.9;
          return (
            <div
              style={{
                position: "absolute",
                left: sw * 0.05,
                top: -boatH - boatH * 0.35,
                width: boatW,
                height: boatH + manH,
                zIndex: 3,
              }}
            >
              {/* Fisherman — sits on top of hull */}
              <svg
                width={manW}
                height={manH}
                viewBox="0 0 50 45"
                style={{
                  position: "absolute",
                  bottom: boatH - 4,
                  left: boatW * 0.15,
                }}
              >
                <ellipse cx="25" cy="32" rx="12" ry="13" fill="#2D2D2D" />
                <circle cx="25" cy="14" r="8" fill="#2D2D2D" />
                <path d="M14,14 L36,14 L32,6 Q25,0 18,6 Z" fill="#8B4513" />
                <rect x="12" y="13" width="26" height="3" rx="1" fill="#8B4513" />
              </svg>
              {/* Hull — bottom edge at y=0 (waterline) */}
              <svg
                width={boatW}
                height={boatH}
                viewBox="0 0 90 25"
                style={{ position: "absolute", bottom: 0 }}
              >
                <path d="M5,0 L85,0 L75,22 L15,22 Z" fill="#C4956A" />
              </svg>
            </div>
          );
        })()}

        {/* Fishing line */}
        {phase !== "starting" && (
          <svg
            style={{
              position: "absolute",
              top: -sh * 4,
              left: 0,
              width: sw,
              height: sh * 10,
              pointerEvents: "none",
              zIndex: 4,
            }}
          >
            <line
              x1={state.rodX}
              y1={state.rodY + sh * 4}
              x2={state.hookX}
              y2={state.hookY + sh * 4}
              stroke="rgba(0,0,0,0.4)"
              strokeWidth={1.5}
            />
          </svg>
        )}

        {/* Hook */}
        {phase !== "starting" && phase !== "results" && (
          <div
            style={{
              position: "absolute",
              left: state.hookX - 8,
              top: state.hookY - 8,
              width: 16,
              height: 16,
              zIndex: 5,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16">
              <path
                d="M8,0 L8,10 Q8,14 12,14"
                fill="none"
                stroke="#666"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="12" cy="14" r="2" fill="#888" />
            </svg>
          </div>
        )}

        {/* Creatures */}
        {state.creatures.map((creature) => {
          const ct = types[creature.typeIndex];
          if (!ct) return null;
          const isUnderwater =
            phase === "fishing" ||
            phase === "biting" ||
            phase === "reeling";
          return (
            <div
              key={creature.id}
              style={{
                position: "absolute",
                left: creature.worldX,
                top: creature.worldY,
                width: creature.width,
                height: creature.height,
                transform: creature.direction === -1 ? "scaleX(-1)" : "none",
                zIndex: 4,
                transition: "none",
              }}
            >
              <CreatureShape
                typeId={ct.id}
                size={creature.width}
                color={ct.color}
                silhouette={isUnderwater}
              />
            </div>
          );
        })}
      </div>

      {/* ─── UI Overlays (screen-relative) ─── */}

      {/* Starting phase prompt */}
      {phase === "starting" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
          <p
            className="text-lg font-semibold animate-pulse"
            style={{ color: "#1a1a2e", textShadow: "0 1px 3px rgba(255,255,255,0.5)" }}
          >
            Tap to Cast
          </p>
        </div>
      )}

      {/* Biting reaction prompt */}
      {phase === "biting" && (
        <div className="absolute inset-0 z-20 pointer-events-none">
          <div
            className="absolute pointer-events-auto"
            style={{
              left: `${state.biteButtonX * 100}%`,
              top: `${state.biteButtonY * 100}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <button
              className="px-8 py-4 rounded-xl text-white text-2xl font-bold animate-bounce"
              style={{ background: "rgba(239,68,68,0.9)", border: "none", cursor: "pointer" }}
              onPointerDown={(e) => {
                e.stopPropagation();
                if (!gameRef.current) return;
                const rect = containerRef.current?.getBoundingClientRect();
                if (!rect) return;
                handlePointerDown(gameRef.current, e.clientX - rect.left);
                spawnReelingCreaturesWithTypes(gameRef.current, typesRef.current);
              }}
            >
              TAP!
            </button>
            <div
              className="mt-2 w-full h-2 rounded-full overflow-hidden"
              style={{ background: "rgba(0,0,0,0.3)" }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  background: "#EF4444",
                  width: `${Math.max(0, (state.biteTimeRemaining / state.biteWindowTotal) * 100)}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Reeling catch counter */}
      {phase === "reeling" && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20">
          <div className="ui-panel px-4 py-2 text-center">
            <p className="text-xs ink-soft">Catch</p>
            <p className="text-xl font-bold ink-strong">
              {state.currentCatch.length}/{gameConfig.maxCatchCount}
            </p>
          </div>
        </div>
      )}

      {/* Results screen */}
      {phase === "results" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-30 bg-black/60">
          <div className="ui-panel mx-4 max-w-sm w-full p-6">
            <h2 className="text-lg font-bold ink-strong text-center mb-4">
              Your Catch!
            </h2>
            <div className="grid grid-cols-3 gap-3 mb-6">
              {state.currentCatch.map((c, i) => {
                const ct = types[c.typeIndex];
                if (!ct) return null;
                return (
                  <div
                    key={i}
                    className="flex flex-col items-center gap-1 p-2 rounded-lg"
                    style={{ background: "rgba(0,0,0,0.05)" }}
                  >
                    <CreatureShape
                      typeId={ct.id}
                      size={36}
                      color={ct.color}
                      silhouette={false}
                    />
                    <span className="text-xs ink-soft">{ct.name}</span>
                  </div>
                );
              })}
            </div>
            {state.currentCatch.length === 0 && (
              <p className="text-center ink-soft text-sm mb-4">
                No creatures caught this time!
              </p>
            )}
            <button className="ui-cta w-full" onClick={onResultsDone}>
              Great!
            </button>
          </div>
        </div>
      )}

      {/* Inventory button */}
      <button
        className="absolute top-3 right-3 ui-button text-xs z-20"
        onClick={(e) => {
          e.stopPropagation();
          setShowInventory(!showInventory);
        }}
      >
        🎒 {inventory.reduce((s, e) => s + e.count, 0)}
      </button>

      {/* Inventory overlay */}
      {showInventory && (
        <Inventory
          entries={inventory}
          onClose={() => setShowInventory(false)}
        />
      )}
    </div>
  );
}
