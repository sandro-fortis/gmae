import type { InventoryEntry } from "../engine/types";
import CreatureShape from "./CreatureShape";

interface InventoryProps {
  entries: InventoryEntry[];
  onClose: () => void;
}

export default function Inventory({ entries, onClose }: InventoryProps) {
  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />
      <div className="fixed inset-x-4 top-16 bottom-16 ui-panel z-50 flex flex-col overflow-hidden shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold ink-strong">Inventory</h2>
          <button className="ui-button text-xs" onClick={onClose}>
            ×
          </button>
        </div>

        {entries.length === 0 ? (
          <p className="text-center ink-soft text-sm flex-1 flex items-center justify-center">
            No creatures collected yet. Go fishing!
          </p>
        ) : (
          <div className="flex-1 overflow-auto">
            <div className="grid grid-cols-3 gap-3">
              {entries.map((entry) => (
                <div
                  key={entry.typeId}
                  className="flex flex-col items-center gap-1 p-3 rounded-lg relative"
                  style={{ background: "rgba(0,0,0,0.05)" }}
                >
                  <CreatureShape
                    typeId={entry.typeId}
                    size={40}
                    color={entry.color}
                    silhouette={false}
                  />
                  <span className="text-xs ink-strong font-medium">
                    {entry.name}
                  </span>
                  <span
                    className="absolute top-1 right-1 text-xs font-bold px-1.5 py-0.5 rounded-full"
                    style={{
                      background: "rgba(79, 70, 229, 0.15)",
                      color: "#4f46e5",
                    }}
                  >
                    ×{entry.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-3 mt-3 border-t border-gray-200">
          <p className="text-xs ink-soft text-center">
            Total: {entries.reduce((s, e) => s + e.count, 0)} creatures
          </p>
        </div>
      </div>
    </>
  );
}
