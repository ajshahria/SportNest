import { Link } from "react-router";
import { useMyFacilities } from "../lib/queries.js";

/** Takes the place of the booking form when a demo account opens a real facility. */
export function DemoBookingNotice() {
  const { data } = useMyFacilities();
  const facility = data?.[0];
  return (
    <section className="grid gap-4 rounded border border-line bg-panel p-5 sm:p-6 lg:sticky lg:top-24">
      <h2 className="subheading">Book this facility</h2>
      <p className="text-muted">
        Demo accounts can't book real venues, so the hours here stay free for real players. Booking
        works the same way at your demo facility, and you can answer the request yourself.
      </p>
      <Link
        to={facility ? `/facility/${facility._id}` : "/add-facility"}
        className="btn btn-primary"
      >
        {facility ? "Book your demo facility" : "Add a demo facility"}
      </Link>
    </section>
  );
}
