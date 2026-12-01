"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

export type Theme = "dark" | "light";

/** Misma clave y valores que el script síncrono de `layout.tsx`. */
const STORAGE_KEY = "theme";
const CHANGE_EVENT = "portfolio:theme";

const isTheme = (value: unknown): value is Theme => value === "dark" || value === "light";

/** La única fuente de verdad es el atributo `data-theme` de <html>. */
function readTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function readStoredTheme(): Theme | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isTheme(stored) ? stored : null;
  } catch {
    return null; // almacenamiento bloqueado: el tema vale solo para esta visita
  }
}

function subscribe(onChange: () => void) {
  // Otra pestaña cambió el tema: se refleja también en esta.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY && isTheme(event.newValue)) applyTheme(event.newValue);
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const OPTIONS = [
  { id: "dark", label: "Oscuro", icon: Moon },
  { id: "light", label: "Claro", icon: Sun },
] as const;

/**
 * Conmutador Oscuro / Claro.
 *
 * - Sin error de hidratación: `useSyncExternalStore` hidrata con el valor del servidor
 *   («dark») y, si la visita tenía guardado «light», vuelve a renderizar justo después.
 * - Sin parpadeo: el aspecto «seleccionado» no depende de ese estado de React sino de
 *   `data-theme` (variante `theme-light`), que ya es correcto antes de hidratar.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore<Theme>(subscribe, readTheme, () => "dark");

  // En desarrollo, Strict Mode remonta <html> con solo los atributos del JSX y borra el
  // que puso el script; se repone antes de pintar. En producción no hace nada.
  useLayoutEffect(() => {
    const stored = readStoredTheme();
    if (stored && stored !== readTheme()) applyTheme(stored);
  }, []);

  const choose = (next: Theme) => {
    applyTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* sin almacenamiento: el cambio ya está aplicado para esta visita */
    }
  };

  return (
    <div
      role="group"
      aria-label="Tema de color"
      className="flex items-center gap-0.5 rounded-full border border-white/10 bg-white/5 p-0.5"
    >
      {OPTIONS.map((option) => {
        const Icon = option.icon;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={theme === option.id}
            aria-label={`Tema ${option.label.toLowerCase()}`}
            onClick={() => choose(option.id)}
            className={`flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2 text-xs font-semibold transition-colors ${
              option.id === "dark"
                ? "bg-white text-slate-950 theme-light:bg-transparent theme-light:text-slate-300 theme-light:hover:text-white"
                : "text-slate-300 hover:text-white theme-light:bg-white theme-light:text-slate-950 theme-light:hover:text-slate-950"
            }`}
          >
            <Icon aria-hidden className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
