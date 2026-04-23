import { useState, useLayoutEffect } from "react";
import FishingGame from "./components/FishingGame";
import DebugPanel from "./debug/DebugPanel";

export default function App() {
  const [showDebug, setShowDebug] = useState(false);

  useLayoutEffect(() => {
    const root = document.documentElement;
    let rafId = 0;
    const update = () => {
      const vv = window.visualViewport;
      const w = vv?.width ?? window.innerWidth;
      const h = vv?.height ?? window.innerHeight;
      const maxW =
        parseFloat(
          getComputedStyle(root).getPropertyValue("--app-max-width")
        ) || 400;
      const maxH =
        parseFloat(
          getComputedStyle(root).getPropertyValue("--app-max-height")
        ) || 800;
      root.style.setProperty("--app-height", `${Math.round(h)}px`);
      root.style.setProperty(
        "--game-width",
        `${Math.round(Math.min(w, maxW))}px`
      );
      root.style.setProperty(
        "--game-height",
        `${Math.min(Math.round(h), maxH)}px`
      );
    };
    const schedule = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    };
    update();
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("scroll", schedule);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("orientationchange", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("scroll", schedule);
    };
  }, []);

  return (
    <div className="app-shell relative mx-auto flex w-full flex-col overflow-hidden">
      <FishingGame />

      {/* Debug toggle */}
      <button
        className="absolute bottom-3 left-3 ui-button text-xs z-30 opacity-50"
        onClick={() => setShowDebug(!showDebug)}
      >
        {showDebug ? "×" : "🔧"}
      </button>

      {showDebug && <DebugPanel onClose={() => setShowDebug(false)} />}
    </div>
  );
}
