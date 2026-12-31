import { sportByType } from "../lib/sports.js";
import { CourtPlan } from "./CourtPlan.jsx";

export function SportTag({ type }) {
  const sport = sportByType(type);
  return (
    <span
      className="inline-flex items-center gap-2 rounded-sm py-1 pr-2.5 pl-1.5 text-sm font-semibold text-white"
      style={{ backgroundColor: sport.surface }}
    >
      <CourtPlan sport={sport} lineWidth={0.04} className="h-4" />
      {type}
    </span>
  );
}
