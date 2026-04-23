import { useState } from "react";
import DataEditorOverlay from "./DataEditorOverlay";

interface DebugPanelProps {
  onClose: () => void;
}

export default function DebugPanel({ onClose }: DebugPanelProps) {
  const [showDataEditor, setShowDataEditor] = useState(false);

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed bottom-4 right-4 ui-panel z-50 w-64 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold ink-strong">Debug Panel</h3>
          <button className="ui-button text-xs" onClick={onClose}>×</button>
        </div>

        <div className="space-y-2">
          <button
            className="ui-button w-full text-left text-sm"
            onClick={() => setShowDataEditor(true)}
          >
            📊 Data Editor
          </button>

          <button
            className="ui-button w-full text-left text-sm"
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
          >
            🗑️ Clear Save
          </button>

          <div className="pt-2 border-t border-gray-200">
            <p className="text-xs ink-soft">
              Build: v{import.meta.env.VITE_BUILD_VERSION || "0.1.0"}
            </p>
          </div>
        </div>
      </div>

      {showDataEditor && (
        <DataEditorOverlay onClose={() => setShowDataEditor(false)} />
      )}
    </>
  );
}
