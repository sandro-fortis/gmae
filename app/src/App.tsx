import { useState, useEffect, useLayoutEffect } from "react";
import { loadConfig } from "./data/loadData";
import DebugPanel from "./debug/DebugPanel";

export default function App() {
  const [config, setConfig] = useState<Map<string, string>>(new Map());
  const [showDebug, setShowDebug] = useState(false);

  useEffect(() => {
    loadConfig().then(setConfig).catch(console.error);
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    let rafId = 0;
    const update = () => {
      const vv = window.visualViewport;
      const w = vv?.width ?? window.innerWidth;
      const h = vv?.height ?? window.innerHeight;
      const maxW = parseFloat(getComputedStyle(root).getPropertyValue("--app-max-width")) || 400;
      const maxH = parseFloat(getComputedStyle(root).getPropertyValue("--app-max-height")) || 800;
      root.style.setProperty("--app-height", `${Math.round(h)}px`);
      root.style.setProperty("--game-width", `${Math.round(Math.min(w, maxW))}px`);
      root.style.setProperty("--game-height", `${Math.min(Math.round(h), maxH)}px`);
    };
    const schedule = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => { rafId = 0; update(); });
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
      <div className="game-screen flex flex-col items-center justify-center gap-6">
        {/* Replace with your logo: drop an image in data/sprites/themes/default/ui/logo.png */}
        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
          <span className="text-white text-4xl font-bold">?</span>
        </div>
        <h1 className="text-2xl font-bold ink-strong">
          {config.get("app_name") || "Loading..."}
        </h1>
        <p className="text-sm ink-soft">
          v{import.meta.env.VITE_BUILD_VERSION || "0.1.0"}
        </p>
        <button className="ui-cta mt-4">Start</button>

        {/* Debug toggle */}
        <button
          className="ui-button mt-8 text-xs"
          onClick={() => setShowDebug(!showDebug)}
        >
          {showDebug ? "Hide" : "Show"} Debug
        </button>
      </div>

      {showDebug && <DebugPanel onClose={() => setShowDebug(false)} />}
    </div>
  );
}
