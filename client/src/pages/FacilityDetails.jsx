import { MapPin } from "lucide-react";
import { Link, useParams } from "react-router";
import { BookingForm } from "../components/BookingForm.jsx";
import { FacilityImage } from "../components/FacilityImage.jsx";
import { LoadError, Message } from "../components/Message.jsx";
import { ReviewList } from "../components/ReviewList.jsx";
import { Spinner } from "../components/Spinner.jsx";
import { SportTag } from "../components/SportTag.jsx";
import { Rating, RatingIcon } from "../components/Stars.jsx";
import { formatHour, formatPrice } from "../lib/format.js";
import { useFacility } from "../lib/queries.js";

export default function FacilityDetails() {
  const { id } = useParams();
  const { data: facility, isPending, error, refetch } = useFacility(id);

  if (isPending) return <Spinner label="Loading facility" />;
  if (error) {
    return (
      <div className="shell py-14">
        {error.status === 404 ? <FacilityGone /> : <LoadError error={error} onRetry={refetch} />}
      </div>
    );
  }

  const facts = [
    ["Price per hour", formatPrice(facility.price_per_hour)],
    ["People, at most", facility.capacity],
    ["Bookings", facility.booking_count],
  ];

  return (
    <div className="shell py-10 md:py-14">
      <title>{`${facility.name} | SportNest`}</title>
      <SportTag type={facility.facility_type} />
      <h1 className="heading mt-3 wrap-anywhere">{facility.name}</h1>
      <p className="mt-2 flex items-center gap-2 text-lg text-muted">
        <MapPin size={19} className="shrink-0" aria-hidden="true" /> {facility.location}
      </p>
      <p className="mt-1 flex items-center gap-2 text-lg text-muted">
        <RatingIcon facility={facility} size={19} />
        <span>
          <Rating facility={facility} />
        </span>
      </p>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1.45fr_1fr]">
        <div className="min-w-0">
          <FacilityImage
            src={facility.image}
            type={facility.facility_type}
            alt={`Photo of ${facility.name}`}
            className="aspect-3/2 w-full rounded"
          />
          <dl className="mt-6 grid grid-cols-3 divide-x divide-line rounded border border-line bg-panel">
            {facts.map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse justify-end px-3 py-4 sm:px-5">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="subheading">{value}</dd>
              </div>
            ))}
          </dl>
          <h2 className="subheading mt-9">About this facility</h2>
          <p className="mt-2 max-w-prose leading-relaxed wrap-anywhere whitespace-pre-line text-muted">
            {facility.description}
          </p>
          <h2 className="subheading mt-8">Available time slots</h2>
          <p className="mt-2 max-w-prose text-muted">
            {facility.available_slots.map(formatHour).join(", ")}. Each slot lasts one hour.
          </p>
          <h2 className="subheading mt-8">Owner</h2>
          <a
            href={`mailto:${facility.owner_email}`}
            className="mt-2 inline-block text-muted underline wrap-anywhere hover:text-ink"
          >
            {facility.owner_email}
          </a>
        </div>
        <BookingForm facility={facility} />
      </div>
      {/* Below both columns, so on a phone the booking form comes before a long list. */}
      <ReviewList facilityId={facility._id} />
    </div>
  );
}

function FacilityGone() {
  return (
    <Message
      title="This facility isn't listed any more"
      action={
        <Link to="/facilities" className="btn btn-primary">
          See all facilities
        </Link>
      }
    >
      The owner may have removed it. There are other places to play.
    </Message>
  );
}
