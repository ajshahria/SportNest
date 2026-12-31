import { MapPin, Users } from "lucide-react";
import { Link } from "react-router";
import { formatPrice } from "../lib/format.js";
import { FacilityImage } from "./FacilityImage.jsx";
import { SportTag } from "./SportTag.jsx";
import { Rating, RatingIcon } from "./Stars.jsx";

export function FacilityCard({ facility }) {
  const { _id, name, facility_type, image, location, price_per_hour, capacity } = facility;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded border border-line bg-panel">
      <div className="overflow-hidden">
        <FacilityImage
          src={image}
          type={facility_type}
          loading="lazy"
          className="aspect-3/2 w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div>
          <SportTag type={facility_type} />
        </div>
        <h3 className="subheading mt-3 line-clamp-2">{name}</h3>
        <ul className="mt-2 grid gap-1 text-[0.95rem] text-muted">
          <li className="flex items-center gap-2">
            <MapPin size={16} className="shrink-0" aria-hidden="true" />
            <span className="truncate">{location}</span>
          </li>
          <li className="flex items-center gap-2">
            <Users size={16} className="shrink-0" aria-hidden="true" /> Up to {capacity} people
          </li>
          <li className="flex items-center gap-2">
            <RatingIcon facility={facility} size={16} />
            <span>
              <Rating facility={facility} />
            </span>
          </li>
        </ul>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          <p>
            <span className="subheading">{formatPrice(price_per_hour)}</span>
            <span className="text-muted"> / hour</span>
          </p>
          {/* The details page is private, so this leads logged-out visitors to login first. */}
          <Link to={`/facility/${_id}`} className="btn btn-primary" aria-label={`Book ${name} now`}>
            Book Now
          </Link>
        </div>
      </div>
    </article>
  );
}

export function FacilityGrid({ facilities }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {facilities.map((facility) => (
        <li key={facility._id}>
          <FacilityCard facility={facility} />
        </li>
      ))}
    </ul>
  );
}
