import { useState } from "react";
import { sportByType } from "../lib/sports.js";
import { CourtPlan } from "./CourtPlan.jsx";

/** Owners can link any image, so a broken one falls back to the sport's court plan. */
export function FacilityImage({ src, type, alt = "", className = "", ...props }) {
  const [brokenSrc, setBrokenSrc] = useState(null);
  if (src && src !== brokenSrc) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setBrokenSrc(src)}
        className={`bg-line object-cover ${className}`}
        {...props}
      />
    );
  }
  const sport = sportByType(type);
  return (
    <div
      className={`grid place-items-center overflow-hidden ${className}`}
      style={{ backgroundColor: sport.surface }}
    >
      <CourtPlan sport={sport} lineWidth={0.012} className="w-4/5" />
    </div>
  );
}
