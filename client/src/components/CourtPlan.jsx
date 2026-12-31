import { motion } from "motion/react";

/** A sport's line markings, to scale. `draw` paints the lines one after another. */
export function CourtPlan({ sport, lineWidth = 0.007, draw = false, className }) {
  const [length, width] = sport.size;
  const margin = length * 0.045;
  return (
    <svg
      viewBox={`${-margin} ${-margin} ${length + margin * 2} ${width + margin * 2}`}
      className={className}
      fill="none"
      stroke="#fff"
      strokeWidth={length * lineWidth}
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {sport.lines.map((d, i) =>
        draw ? (
          <motion.path
            key={sport.type + d}
            d={d}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, delay: i * 0.05, ease: [0.3, 0, 0.1, 1] }}
          />
        ) : (
          <path key={d} d={d} />
        ),
      )}
    </svg>
  );
}
