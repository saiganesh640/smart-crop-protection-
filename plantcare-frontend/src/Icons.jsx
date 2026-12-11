
import React from "react";

// this stores all the emojis used in the project
const ICONS = {
  leaf: "🌿",
  bolt: "⚡",
  shield: "🛡️",
  chart: "📊",
  upload: "📤",
  search: "🔍",
  check: "✅",
  layers: "📚",
  database: "🗄️",
  camera: "📷",
  arrow: "➡️",
  back: "⬅️",
  eye: "👁️",
  server: "🖥️",
  code: "💻",
  cpu: "⚙️",
};

// this displays the requested emoji
export default function Icon({ name, size = 20 }) {
  // this gets the emoji for the requested icon
  const emoji = ICONS[name];

  // this avoids displaying anything for an unknown icon
  if (!emoji) {
    return null;
  }

  return (
    <span
      role="img"
      aria-label={`${name} icon`}
      style={{
        fontSize: size,
        lineHeight: 1,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {emoji}
    </span>
  );
}

// this displays the plantcare ai logo
export function Logo({ light }) {
  return (
    <div className={`logo ${light ? "logo-light" : ""}`}>
      <span className="logo-mark">
        <img
          src="/logo-icon.png"
          alt="plantcare logo"
          width="18"
          height="18"
          style={{ objectFit: "contain" }}
        />
      </span>

      <span>PlantCare AI</span>
    </div>
  );
}
