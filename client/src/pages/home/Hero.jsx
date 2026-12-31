import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../components/AuthProvider.jsx";
import { CourtPlan } from "../../components/CourtPlan.jsx";
import { DemoButton } from "../../components/DemoButton.jsx";
import { formatPrice, plural } from "../../lib/format.js";
import { useSportStats } from "../../lib/queries.js";
import { DEMO_START } from "../../lib/redirect.js";
import { SPORTS } from "../../lib/sports.js";

export function Hero() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sport, setSport] = useState(SPORTS[0]);
  const { data: stats } = useSportStats();
  const stat = stats?.find(({ type }) => type === sport.type);

  return (
    <section
      className="overflow-hidden text-white transition-colors duration-700"
      style={{ backgroundColor: sport.surface }}
    >
      <div className="shell flex min-h-[min(calc(100svh-4rem),56rem)] flex-col pt-12 pb-6 md:pt-14">
        <div className="max-w-5xl">
          <h1 className="text-[clamp(2.4rem,1.2rem+4.6vw,5rem)] leading-[0.98] font-extrabold tracking-[-0.035em] text-balance [font-stretch:125%]">
            Your next game has a court waiting.
          </h1>
          <p className="mt-6 max-w-xl text-lg md:text-xl">
            Turfs, courts, pool lanes and cricket nets across Dhaka. See which hours are free and
            book one in under a minute.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              to="/facilities"
              className="btn min-h-13 bg-white px-7 text-base text-[#15211b] hover:bg-[#15211b] hover:text-white"
            >
              Explore Facilities
            </Link>
            {!user && (
              <DemoButton
                className="min-h-13 border border-white px-7 text-base hover:bg-white hover:text-[#15211b] focus-visible:outline-white"
                onStarted={() => navigate(DEMO_START)}
              />
            )}
            <p className="min-h-6 font-medium" aria-live="polite">
              {stat && (
                <Link
                  to={`/facilities?type=${sport.type}`}
                  className="underline decoration-white/50 underline-offset-4 hover:decoration-white"
                >
                  {plural(stat.count, `${sport.type.toLowerCase()} venue`)} from{" "}
                  {formatPrice(stat.from_price)} an hour
                </Link>
              )}
            </p>
          </div>
        </div>

        {/* The court lies flat in front of you, seen from the touchline. */}
        <div className="pointer-events-none mt-10 flex flex-1 items-end justify-center [perspective-origin:50%_-40%] [perspective:900px]">
          <div className="-mx-[20%] w-[140%] max-w-6xl shrink-0 origin-bottom [transform:rotateX(62deg)] mt-[-22%] md:mx-0 md:w-[94%] lg:w-[90%]">
            <CourtPlan key={sport.type} sport={sport} draw lineWidth={0.005} className="w-full" />
          </div>
        </div>

        <div
          role="group"
          aria-label="Choose a sport"
          className="mt-3 grid grid-cols-3 gap-px overflow-hidden rounded bg-white/35 lg:grid-cols-6"
        >
          {SPORTS.map((option) => (
            <button
              key={option.type}
              type="button"
              aria-pressed={option === sport}
              onClick={() => setSport(option)}
              className="flex min-h-13 items-center justify-center gap-2.5 bg-(--surface) px-2 text-sm font-semibold transition-colors duration-700 hover:bg-white hover:text-[#15211b] hover:duration-150 focus-visible:outline-offset-[-3px] focus-visible:outline-white aria-pressed:bg-white aria-pressed:text-[#15211b] sm:text-base"
              style={{ "--surface": sport.surface }}
            >
              <span
                className="hidden rounded-[2px] p-0.5 sm:block"
                style={{ backgroundColor: option.surface }}
              >
                <CourtPlan sport={option} lineWidth={0.04} className="h-4" />
              </span>
              {option.type}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
