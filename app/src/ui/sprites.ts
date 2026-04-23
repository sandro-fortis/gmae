/**
 * Theme-aware sprite path resolution.
 *
 * Usage: resolveSpritePath("/sprites/ui/icon.png")
 * Returns: "/sprites/themes/default/ui/icon.png" (or current theme)
 */

let currentTheme = "default";

export function setTheme(theme: string) {
  currentTheme = theme;
}

export function getTheme(): string {
  return currentTheme;
}

export function resolveSpritePath(path: string): string {
  // If already a full theme path, return as-is
  if (path.includes("/themes/")) return path;

  // Convert /sprites/category/file.png -> /sprites/themes/THEME/category/file.png
  if (path.startsWith("/sprites/")) {
    const rest = path.replace("/sprites/", "");
    return `/sprites/themes/${currentTheme}/${rest}`;
  }

  return path;
}
