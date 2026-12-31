import { Link } from "react-router";

export function Logo() {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5" aria-label="SportNest, home">
      <img src="/favicon.svg" alt="" className="size-8" />
      <span className="text-xl font-extrabold tracking-[-0.03em] [font-stretch:125%]">
        SportNest
      </span>
    </Link>
  );
}
