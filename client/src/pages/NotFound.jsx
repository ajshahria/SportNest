import { Link } from "react-router";

export function NotFound() {
  return (
    <section className="shell grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
      <title>Page not found | SportNest</title>
      {/* A corner of a court, with the ball just over the line. */}
      <svg
        viewBox="0 0 400 300"
        className="w-full rounded md:order-2"
        role="img"
        aria-label="A ball that landed just outside a court line"
      >
        <rect width="400" height="300" fill="#2b7540" />
        <path d="M0 0H270V210H0Z" fill="#3a57a3" />
        <g fill="none" stroke="#fff" strokeWidth="7">
          <path d="M0 210H270V0M220 210V0M0 110H220" />
        </g>
        <ellipse cx="331" cy="247" rx="17" ry="6" fill="#000" opacity=".28" />
        <circle cx="325" cy="231" r="17" fill="#dfe95a" />
        <path
          d="M314 218c8 7 9 18 3 28M337 219c-7 6-9 16-3 26"
          fill="none"
          stroke="#fff"
          strokeWidth="2.5"
        />
      </svg>
      <div>
        <p className="font-semibold text-flag-text">Error 404</p>
        <h1 className="heading mt-2">That one landed out.</h1>
        <p className="mt-4 max-w-md text-lg text-muted">
          We couldn't find this page. The link may be old, or the address may have a typo.
        </p>
        <Link to="/" className="btn btn-primary mt-7">
          Back Home
        </Link>
      </div>
    </section>
  );
}
