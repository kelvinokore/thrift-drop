"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [light, setLight] = useState(false);

  useEffect(() => {
    setLight(document.documentElement.classList.contains("light-theme"));
  }, []);

  function toggle() {
    const next = !light;
    setLight(next);
    document.documentElement.classList.toggle("light-theme", next);
    try {
      localStorage.setItem("td-theme", next ? "light" : "dark");
    } catch {
      // storage blocked: the choice just won't be remembered
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      className="rounded-full border border-night-3 px-3 py-1.5 text-sm font-bold hover:border-lime"
    >
      {light ? "☾" : "☀"}
      <span className="ml-1 hidden sm:inline">{light ? "Dark" : "Light"}</span>
    </button>
  );
}