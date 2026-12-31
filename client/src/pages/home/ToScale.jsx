import { motion } from "motion/react";
import { Link } from "react-router";
import { SPORTS } from "../../lib/sports.js";

/** Every sport's playing area at one shared scale: `--metre` is the width of one metre. */
export function ToScale() {
  return (
    <section className="shell pt-20 md:pt-28">
      <div className="max-w-2xl">
        <h2 className="heading">Six sports, one scale</h2>
        <p className="mt-3 text-lg text-muted">
          These plans share a scale, so you can see how much ground you'll cover before you commit
          to an hour of it.
        </p>
      </div>
      <ul className="mt-10 flex flex-wrap items-end gap-x-[calc(var(--metre)*2.2)] gap-y-9 [--metre:min(calc((100vw-2.5rem)/41),0.5rem)] md:[--metre:0.52rem] lg:[--metre:0.68rem] xl:[--metre:0.84rem]">
        {SPORTS.map((sport, i) => (
          <motion.li
            key={sport.type}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
            style={{ width: `max(8.5rem, calc(var(--metre) * ${sport.size[0]}))` }}
          >
            <Link to={`/facilities?type=${sport.type}`} className="group block">
              <svg
                viewBox={`0 0 ${sport.size[0]} ${sport.size[1]}`}
                className="rounded-[2px] transition-[filter] group-hover:brightness-115"
                style={{
                  width: `calc(var(--metre) * ${sport.size[0]})`,
                  backgroundColor: sport.surface,
                }}
                fill="none"
                stroke="#fff"
                strokeWidth="0.14"
                aria-hidden="true"
              >
                {sport.lines.map((d) => (
                  <path key={d} d={d} />
                ))}
              </svg>
              <h3 className="subheading mt-3 group-hover:underline">{sport.place}</h3>
              <p className="text-sm text-muted">{sport.fact}</p>
            </Link>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
