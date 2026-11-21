"use client";

import { useSyncExternalStore } from "react";
import { isLang, type Lang } from "@/lib/languages";

// The language the visitor is learning. Remembered in this browser; English until they choose.

const KEY = "lingora:course";
const listeners = new Set<() => void>();

function read(): Lang {
  try {
    const value = localStorage.getItem(KEY);
    return isLang(value) ? value : "en";
  } catch {
    return "en";
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCourse(): Lang {
  return useSyncExternalStore(subscribe, read, () => "en");
}

export function setCourse(lang: Lang) {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // Without storage the choice lasts until the page is reloaded.
  }
  listeners.forEach((l) => l());
}
