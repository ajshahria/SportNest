import { sportByType } from "../lib/sports.js";
import { CourtPlan } from "./CourtPlan.jsx";
import { DemoButton } from "./DemoButton.jsx";
import { GoogleButton } from "./GoogleButton.jsx";

/** Shared frame of the login and register pages. */
export function AuthShell({ title, intro, sport, redirect, children, footer }) {
  const court = sportByType(sport);
  return (
    <div className="shell grid items-stretch gap-10 py-10 lg:grid-cols-2 lg:gap-16 lg:py-16">
      <div className="mx-auto w-full max-w-md lg:py-6">
        <h1 className="heading">{title}</h1>
        <p className="mt-3 text-muted">{intro}</p>
        <div className="mt-8">{children}</div>
        <div className="my-6 flex items-center gap-4 text-sm text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
          or
        </div>
        <GoogleButton redirect={redirect} />
        <DemoButton className="btn-outline mt-3 w-full" />
        <p className="mt-2 text-sm text-muted">
          Just looking? The demo opens a private account with sample bookings to answer. No sign-up,
          and it's deleted after 24 hours.
        </p>
        <p className="mt-6 text-muted">{footer}</p>
      </div>
      <div
        className="relative hidden overflow-hidden rounded lg:block"
        style={{ backgroundColor: court.surface }}
      >
        {/* Turned upright so the court fills the tall panel. */}
        <CourtPlan
          sport={court}
          draw
          lineWidth={0.005}
          className="absolute top-1/2 left-1/2 w-[40rem] max-w-none -translate-1/2 rotate-90"
        />
      </div>
    </div>
  );
}
