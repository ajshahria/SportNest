import { Clock, Mail, MapPin } from "lucide-react";
import { Link } from "react-router";
import { SPORTS } from "../lib/sports.js";
import { Logo } from "./Logo.jsx";

// Replace these with your own details before you publish the site.
const contact = {
  email: "hello@sportnest.example",
  address: "Dhanmondi, Dhaka 1205",
  hours: "Every day, 9 AM – 9 PM",
};
const socials = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/",
    path: "M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.5-1.8 1.9-1.8h1.5V3.8s-1.3-.2-2.6-.2c-2.7 0-4.4 1.6-4.4 4.6v2.3H6.8v3.3h3.1V22z",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/",
    path: "M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.3-3.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z",
  },
  {
    name: "X",
    href: "https://x.com/",
    path: "M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.39l7.17-8.19L2 3h6.33l4.37 5.78zm-1.08 16.2h1.7L7.42 4.7H5.6z",
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-panel">
      <div className="shell grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.3fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-muted">
            Sports facilities across Dhaka, booked by the hour.
          </p>
          <ul className="mt-6 flex gap-2">
            {socials.map(({ name, href, path }) => (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`SportNest on ${name}`}
                  className="grid size-11 place-items-center rounded border border-line text-muted transition-colors hover:border-ink hover:text-ink"
                >
                  <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
                    <path d={path} />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Sports">
          <h2 className="subheading">Find a facility</h2>
          <ul className="mt-3 text-muted">
            {SPORTS.map(({ type, place }) => (
              <li key={type}>
                <Link
                  to={`/facilities?type=${type}`}
                  className="inline-block py-1 hover:text-ink hover:underline"
                >
                  {place}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <address className="not-italic">
          <h2 className="subheading">Contact</h2>
          <ul className="mt-3 grid gap-2.5 text-muted">
            <li className="flex items-center gap-2.5">
              <Mail size={18} aria-hidden="true" />
              <a href={`mailto:${contact.email}`} className="hover:text-ink hover:underline">
                {contact.email}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin size={18} aria-hidden="true" /> {contact.address}
            </li>
            <li className="flex items-center gap-2.5">
              <Clock size={18} aria-hidden="true" /> {contact.hours}
            </li>
          </ul>
        </address>
      </div>
      <p className="border-t border-line py-5 text-center text-sm text-muted">
        © {new Date().getFullYear()} SportNest. All rights reserved.{" "}
        <Link to="/privacy" className="ml-2 inline-block py-1 underline hover:text-ink">
          Privacy policy
        </Link>
      </p>
    </footer>
  );
}
